// Brings the database up to date: applies drizzle/ migrations, adds the owners
// named in OWNER_EMAILS (and gives any of them without a password the one in
// ADMIN_INITIAL_PASSWORD, if set), and on a brand-new database imports the content that
// used to be hard-coded in public/ceg (projects, 6 articles, open roles,
// Kevin's leadership card, contact details).
//
//   node scripts/migrate.mjs     (also run by vercel.json before next build)
//
// The import runs once per database (settings.seeded_at), so deleting every
// project in the dashboard never brings the prototype ones back.
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import vm from "node:vm"
import { fileURLToPath } from "node:url"
import { config } from "dotenv"
import pg from "pg"
import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
config({ path: path.join(ROOT, ".env.local"), quiet: true })

const url = process.env.DATABASE_URL
if (!url) {
  if (process.env.VERCEL) {
    console.error("migrate: DATABASE_URL is not set on this deployment")
    process.exit(1)
  }
  console.log("migrate: no DATABASE_URL, skipped (the site uses its built-in content)")
  process.exit(0)
}

const pool = new pg.Pool({ connectionString: url.replace(/sslmode=require\b/, "sslmode=verify-full"), max: 1 })

try {
  await migrate(drizzle(pool), { migrationsFolder: path.join(ROOT, "drizzle") })
  await addOwners()
  await seedOnce()
  await december2026()
  await noEmDashes()
  await sharperNavfacPhoto()
  await syncLibrary()
  console.log(`migrate: up to date (${new URL(url).host})`)
} finally {
  await pool.end()
}

async function addOwners() {
  const emails = (process.env.OWNER_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
  for (const email of emails) {
    await pool.query(
      `insert into users (email, role) values ($1, 'owner')
       on conflict (email) do update set role = 'owner', disabled_at = null`,
      [email],
    )
  }
  if (emails.length === 0) return
  await initialPassword(emails)
  await setupLinks(emails)
}

// A first password so an owner can sign in before email is set up. It never
// replaces a password someone has already set; change it on /admin/account
// and then remove the variable.
async function initialPassword(emails) {
  const initial = process.env.ADMIN_INITIAL_PASSWORD ?? ""
  if (!initial) return
  if (initial.length < 10) {
    console.warn("migrate: ADMIN_INITIAL_PASSWORD is shorter than 10 characters, ignored")
    return
  }
  const r = await pool.query(
    "update users set password_hash = $1, password_changed_at = now() where email = any($2) and password_hash is null",
    [hashPassword(initial), emails],
  )
  if (r.rowCount) console.log(`migrate: initial password set for ${r.rowCount} owner(s)`)
}

// For each owner who still has no password, prints a one-time link (valid 24
// hours) to choose one, so the first sign-in needs neither email nor a shared
// password. Only the token's hash is stored, as for emailed reset links, and
// the build log is visible to the Vercel team only.
async function setupLinks(emails) {
  const host = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL
  const origin = host ? `https://${host}` : "http://localhost:3000"
  const { rows } = await pool.query("select email from users where email = any($1) and password_hash is null and disabled_at is null", [emails])
  for (const { email } of rows) {
    const token = crypto.randomBytes(32).toString("base64url")
    const hash = crypto.createHash("sha256").update(token).digest("hex")
    await pool.query(
      "insert into login_tokens (token_hash, email, purpose, expires_at) values ($1, $2, 'reset', now() + interval '24 hours')",
      [hash, email],
    )
    console.log(`migrate: ${email} has no password yet. Set one within 24 hours: ${origin}/admin/login/reset?token=${token}`)
  }
}

/** Same format as lib/password.ts: scrypt$N$r$p$salt$hash. */
function hashPassword(password) {
  const salt = crypto.randomBytes(16)
  const key = crypto.scryptSync(password.normalize("NFKC"), salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 })
  return `scrypt$16384$8$1$${salt.toString("base64url")}$${key.toString("base64url")}`
}

/** Adds every photo the content uses to the photo library, so "From library" offers them too. */
async function syncLibrary() {
  await pool.query(`
    insert into media (url, kind, name, uploaded_by)
    select distinct on (url) url, kind, regexp_replace(url, '^.*/', ''), 'import' from (
      select image as url, 'project' as kind from projects where image <> ''
      union all select g->>'url', 'project' from projects, jsonb_array_elements(gallery) g
      union all select image, 'news' from news_articles where image <> ''
      union all select image, 'leader' from leaders where image <> ''
    ) u
    where url is not null and url <> ''
    on conflict (url) do nothing`)
}

/** Runs a public/ceg data file the way the browser would and returns its window globals. */
function loadSiteData(file) {
  const window = {}
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "public", "ceg", file), "utf8"), { window })
  return window
}

/** The LEADERSHIP_DATA object literal from leadership-app.jsx (the rest of that file is JSX). */
function loadLeadership() {
  const src = fs.readFileSync(path.join(ROOT, "public", "ceg", "leadership-app.jsx"), "utf8")
  const m = src.match(/const LEADERSHIP_DATA = (\{[\s\S]*?\n\});/)
  return m ? vm.runInNewContext(`(${m[1]})`) : { leaders: [] }
}

async function seedOnce() {
  const done = await pool.query("select 1 from settings where key = 'seeded_at'")
  if (done.rowCount) return

  const { CEG_DATA } = loadSiteData("data.jsx")
  const { CEG_NEWS } = loadSiteData("news-data.jsx")
  const marketKey = Object.fromEntries(CEG_DATA.MARKETS.map((m) => [m.name, m.key]))

  const client = await pool.connect()
  try {
    await client.query("begin")
    for (const [i, p] of CEG_DATA.PROJECTS.entries()) {
      await client.query(
        `insert into projects (slug, title, client, market, services, state, year, blurb, image, scope, scope_stats,
           challenge, approach, outcome, status, sort_order, needs_review, updated_by, image_alt)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'published',$15,true,'import',$16)
         on conflict (slug) do nothing`,
        [p.slug, p.title, p.client ?? "", marketKey[p.market] ?? p.market, p.services ?? [], p.state ?? "", p.year ?? "",
          p.blurb ?? "", p.image ?? "", p.scope ?? [], JSON.stringify(p.scopeStats ?? []), p.challenge ?? "", p.approach ?? "",
          p.outcome ?? "", (i + 1) * 10, p.imageAlt ?? ""],
      )
    }
    for (const a of CEG_NEWS) {
      await client.query(
        `insert into news_articles (slug, title, published_on, category, author, excerpt, body, image, tags, status, needs_review, updated_by)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'published',true,'import')
         on conflict (slug) do nothing`,
        [a.slug, a.title, a.dateISO, a.category, a.author ?? "", a.excerpt ?? "", a.body ?? [], a.image ?? "", a.tags ?? []],
      )
    }
    for (const [i, r] of CEG_DATA.CAREERS.openRoles.entries()) {
      await client.query(
        `insert into job_openings (title, division, location, type, url, description, status, sort_order, updated_by)
         values ($1,$2,$3,$4,$5,$6,'published',$7,'import')`,
        [r.title, r.division ?? "", r.location ?? "", r.type ?? "", r.url ?? "", r.description ?? "", (i + 1) * 10],
      )
    }
    for (const [i, l] of loadLeadership().leaders.entries()) {
      await client.query(
        `insert into leaders (name, title, bio, responsibility, image, status, sort_order, updated_by)
         values ($1,$2,$3,$4,$5,'published',$6,'import')`,
        [l.name, l.title ?? "", l.bio ?? "", l.responsibility ?? "", l.image ?? "", (i + 1) * 10],
      )
    }
    const c = CEG_DATA.CONTACT
    const contact = { phone: c.phone, email: c.email, locations: c.locations, linkedin: c.linkedin ?? "" }
    await client.query(
      `insert into settings (key, value, updated_by) values ('contact', $1, 'import') on conflict (key) do nothing`,
      [JSON.stringify(contact)],
    )
    await client.query(`insert into settings (key, value) values ('seeded_at', $1), ('content_2026_12', $1)`, [JSON.stringify(new Date().toISOString())])
    await client.query("commit")
    console.log(`migrate: imported ${CEG_DATA.PROJECTS.length} projects, ${CEG_NEWS.length} articles, ${CEG_DATA.CAREERS.openRoles.length} roles`)
  } catch (e) {
    await client.query("rollback")
    throw e
  } finally {
    client.release()
  }
}

// The December 2026 review round, applied once to the live database when the
// new pages go live: the real projects and job openings replace the prototype
// ones, three leaders are added, and the Florida location is renamed. Nothing
// is deleted: replaced rows become drafts, and only rows nobody has edited in
// the dashboard are touched. Production only, because preview deployments may
// share the live database.
// One time, on the first production deploy after Dec 29, 2026: the client asked
// for no em dashes. Articles take the hand-edited paragraph from news-data.jsx
// when they still match it; anything else gets a comma.
async function noEmDashes() {
  if (process.env.VERCEL_ENV !== "production") return
  const client = await pool.connect()
  try {
    await client.query("begin")
    const claim = await client.query(
      "insert into settings (key, value) values ('no_em_dashes_2026_12', $1) on conflict (key) do nothing",
      [JSON.stringify(new Date().toISOString())],
    )
    if (!claim.rowCount) return void (await client.query("rollback"))

    const letters = (t) => t.toLowerCase().replace(/[^a-z0-9]/g, "")
    const edited = new Map(loadSiteData("news-data.jsx").CEG_NEWS.flatMap((a) => a.body).map((p) => [letters(p), p]))
    const fix = (t) => (t.includes("\u2014") ? edited.get(letters(t)) ?? t.replace(/\s*\u2014\s*/g, ", ") : t)
    let changed = 0
    for (const [table, fields] of [
      ["news_articles", ["title", "excerpt", "body", "image_alt", "seo_title", "seo_description"]],
      ["projects", ["title", "blurb", "challenge", "approach", "outcome", "image_alt", "seo_title", "seo_description"]],
      ["job_openings", ["title", "description"]],
      ["leaders", ["title", "bio", "responsibility"]],
    ]) {
      const { rows } = await client.query(`select id, ${fields.join(", ")} from ${table}`)
      for (const row of rows) {
        const next = fields.map((f) => (Array.isArray(row[f]) ? row[f].map(fix) : row[f] && fix(row[f])))
        if (JSON.stringify(next) === JSON.stringify(fields.map((f) => row[f]))) continue
        await client.query(
          `update ${table} set ${fields.map((f, i) => `${f} = $${i + 2}`).join(", ")}, updated_at = now() where id = $1`,
          [row.id, ...next],
        )
        changed++
      }
    }
    await client.query("commit")
    console.log(`migrate: em dashes removed from ${changed} rows`)
  } catch (e) {
    await client.query("rollback")
    throw e
  } finally {
    client.release()
  }
}

// One time, on the first production deploy after Dec 30, 2026: the NAVFAC
// article's photo was only 195px wide and looked blurry. Skipped if someone has
// already changed it in the dashboard.
async function sharperNavfacPhoto() {
  if (process.env.VERCEL_ENV !== "production") return
  const { rowCount } = await pool.query(
    `with claim as (
       insert into settings (key, value) values ('navfac_photo_2026_12', $1) on conflict (key) do nothing returning key
     )
     update news_articles set image = '/assets/cta-diver-crane.webp', updated_at = now()
     where slug = 'navfac-macc-award-2025' and image = '/assets/diver-city.webp' and exists (select 1 from claim)`,
    [JSON.stringify(new Date().toISOString())],
  )
  if (rowCount) console.log("migrate: NAVFAC article photo replaced")
}

async function december2026() {
  if (process.env.VERCEL_ENV !== "production") return
  const client = await pool.connect()
  try {
    await client.query("begin")
    // Claiming the key first makes two deployments at once run it only once.
    const claim = await client.query(
      "insert into settings (key, value) values ('content_2026_12', $1) on conflict (key) do nothing",
      [JSON.stringify(new Date().toISOString())],
    )
    if (!claim.rowCount) return void (await client.query("rollback"))

    const { CEG_DATA } = loadSiteData("data.jsx")
    const marketKey = Object.fromEntries(CEG_DATA.MARKETS.map((m) => [m.name, m.key]))
    const by = "december-2026"

    for (const table of ["projects", "job_openings"]) {
      const r = await client.query(
        `update ${table} set status = 'draft', sort_order = sort_order + 1000, updated_at = now(), updated_by = $1 where updated_by = 'import' and status = 'published'`,
        [by],
      )
      console.log(`migrate: ${r.rowCount} prototype ${table} unpublished`)
    }
    for (const [i, p] of CEG_DATA.PROJECTS.entries()) {
      await client.query(
        `insert into projects (slug, title, client, market, services, state, year, blurb, image, image_alt, status, sort_order, needs_review, updated_by)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'published',$11,true,$12)
         on conflict (slug) do nothing`,
        [p.slug, p.title, p.client, marketKey[p.market] ?? p.market, p.services, p.state, p.year, p.blurb, p.image, p.imageAlt, (i + 1) * 10, by],
      )
    }
    for (const [i, r] of CEG_DATA.CAREERS.openRoles.entries()) {
      await client.query(
        `insert into job_openings (title, division, location, type, url, description, status, sort_order, updated_by)
         values ($1,$2,$3,$4,$5,$6,'published',$7,$8)`,
        [r.title, r.division, r.location, r.type, r.url, r.description, (i + 1) * 10, by],
      )
    }
    for (const [i, l] of loadLeadership().leaders.entries()) {
      await client.query(
        `insert into leaders (name, title, bio, responsibility, image, status, sort_order, updated_by)
         select $1,$2,$3,$4,$5,'published',$6,$7 where not exists (select 1 from leaders where lower(name) = lower($1::text))`,
        [l.name, l.title, l.bio, l.responsibility, l.image ?? "", (i + 1) * 10, by],
      )
    }
    await client.query(
      `update settings set value = replace(value::text, 'Florida Office & Yard', 'Northern Florida Facility')::jsonb where key = 'contact'`,
    )
    await client.query("commit")
    console.log(`migrate: December 2026 content applied (${CEG_DATA.PROJECTS.length} projects, ${CEG_DATA.CAREERS.openRoles.length} roles)`)
  } catch (e) {
    await client.query("rollback")
    throw e
  } finally {
    client.release()
  }
}
