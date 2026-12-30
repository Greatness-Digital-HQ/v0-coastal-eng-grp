import { asc, desc, eq, ne } from "drizzle-orm"
import { db, schema } from "@/db"
import { deleteRole, addRole, moveRole, restoreRole, toggleRole, updateRole } from "@/app/admin/(app)/careers/actions"
import { deleteLeader, moveLeader, restoreLeader, saveLeader, type LeaderInput } from "@/app/admin/(app)/leadership/actions"
import { listLibrary } from "@/app/admin/(app)/media-actions"
import { deletePhoto } from "@/app/admin/(app)/media/actions"
import { photoUses } from "@/app/admin/(app)/media/uses"
import { deleteArticle, restoreArticle, saveArticle, type ArticleInput } from "@/app/admin/(app)/news/actions"
import { savePageText } from "@/app/admin/(app)/pages/text/actions"
import { EMPTY_PROJECT } from "@/app/admin/(app)/projects/defaults"
import { deleteProject, moveProject, restoreProject, saveProject, type ProjectInput } from "@/app/admin/(app)/projects/actions"
import { saveContact, type ContactInput } from "@/app/admin/(app)/settings/actions"
import { CONNECTOR_ACTOR } from "./actor"
import { SOCIAL_DEFAULTS, todayInNewYork } from "./content"
import { IMAGE_TYPES, MAX_UPLOAD_BYTES, storeImage, type ImageKind } from "./media"
import { withDefaults, type PageText } from "./page-text"
import { DIVISION_LABELS, MARKETS, NEWS_CATEGORIES, SERVICES, slugify } from "./taxonomy"

// The AI connector's tools (served by app/api/mcp/[key]). Every write goes
// through the dashboard's own server actions, run as CONNECTOR_ACTOR inside
// runAsConnector(), so it gets the same checks, the same one-step undo and
// the same History entries as an edit made by hand. Out of reach on purpose:
// users and passwords, inquiries (visitors' personal details), who inquiries
// are emailed to, and the site's code.

type Json = Record<string, unknown>
type ToolResult = { content: { type: "text"; text: string }[]; isError: boolean }

const reply = (t: string): ToolResult => ({ content: [{ type: "text", text: t }], isError: false })
const fail = (t: string): ToolResult => ({ content: [{ type: "text", text: t }], isError: true })
const json = (label: string, v: unknown) => reply(`${label}\n${JSON.stringify(v, null, 1)}`)

function fd(v: Record<string, string>): FormData {
  const f = new FormData()
  for (const [k, x] of Object.entries(v)) f.set(k, x)
  return f
}

/** Delete and restore actions end by redirecting the browser; here that just means they finished. */
async function finished(p: Promise<unknown>): Promise<void> {
  try {
    await p
  } catch (e) {
    const digest = (e as { digest?: unknown })?.digest
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) return
    throw e
  }
}

function pick<T extends object>(base: T, changes: unknown): T {
  const out = { ...base } as Record<string, unknown>
  if (changes && typeof changes === "object") {
    for (const [k, v] of Object.entries(changes as Json)) if (k in out && v !== undefined) out[k] = v
  }
  return out as T
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "")
const SITE_ADMIN = "the website dashboard"

// ─── Schemas shown to the AI ─────────────────────────────────────────────────

const S = { type: "string" } as const
const SA = { type: "array", items: { type: "string" } } as const
const STATUS = { type: "string", enum: ["draft", "published"], description: "published = live on the website; draft = hidden" } as const
const ID = { type: "string", description: "The item's id, from the matching list_ tool" } as const
const DIR = { type: "string", enum: ["up", "down"] } as const
const marketKeys = MARKETS.map((m) => m.key)
const serviceKeys = SERVICES.map((s) => s.key)

const PROJECT_FIELDS = {
  title: { ...S, maxLength: 140 },
  slug: { ...S, description: "Web address after /projects/: lowercase letters, numbers and dashes. Leave out on create to make one from the title." },
  client: { ...S, maxLength: 140 },
  market: { type: "string", enum: marketKeys, description: MARKETS.map((m) => `${m.key} = ${m.name}`).join("; ") },
  services: { type: "array", items: { type: "string", enum: serviceKeys }, maxItems: 5, description: "Headline service first. " + SERVICES.map((s) => `${s.key} = ${s.name}`).join("; ") },
  state: { ...S, description: "Two-letter state, e.g. NJ" },
  year: S,
  blurb: { ...S, maxLength: 400, description: "One or two sentence summary on the project card. Needed to publish." },
  image: { ...S, description: "Main photo URL. Use a URL from upload_photo or list_photos. Needed to publish." },
  imageAlt: { ...S, maxLength: 200, description: "Short description of the photo for screen readers" },
  gallery: { type: "array", maxItems: 24, items: { type: "object", properties: { url: S, alt: S }, required: ["url"] }, description: "More photos on the project page, in order. Replaces the whole gallery." },
  seoTitle: { ...S, maxLength: 70 },
  seoDescription: { ...S, maxLength: 170 },
  scope: { ...SA, description: "Scope bullet points (max 20)" },
  scopeStats: { type: "array", maxItems: 3, items: { type: "object", properties: { value: S, label: S } }, description: "Up to 3 headline numbers, e.g. {value: \"1,200 LF\", label: \"Bulkhead\"}" },
  challenge: { ...S, maxLength: 3000 },
  approach: { ...S, maxLength: 3000 },
  outcome: { ...S, maxLength: 3000 },
  status: STATUS,
  needsReview: { type: "boolean", description: "Flags it in the dashboard for a person to check" },
}

const NEWS_FIELDS = {
  title: { ...S, maxLength: 160 },
  slug: { ...S, description: "Web address after /news/. Leave out on create to make one from the title." },
  publishedOn: { ...S, description: "YYYY-MM-DD. A future date schedules it. Defaults to today on create." },
  category: { type: "string", enum: [...NEWS_CATEGORIES] },
  author: S,
  excerpt: { ...S, maxLength: 500, description: "Short summary. Needed to publish." },
  body: { ...SA, description: "The article, one string per paragraph. Needed to publish." },
  image: { ...S, description: "Cover photo URL (from upload_photo or list_photos). Needed to publish." },
  imageAlt: S,
  tags: SA,
  seoTitle: { ...S, maxLength: 70 },
  seoDescription: { ...S, maxLength: 170 },
  status: STATUS,
  needsReview: { type: "boolean" },
}

const JOB_FIELDS = {
  title: { ...S, maxLength: 120 },
  division: { type: "string", enum: [...DIVISION_LABELS] },
  location: S,
  type: { ...S, description: "e.g. Full-time" },
  description: { ...S, maxLength: 600, description: "One or two sentences" },
  url: { ...S, description: "The job's own posting (https://…). Blank opens the full job board." },
  status: STATUS,
}

const LEADER_FIELDS = {
  name: { ...S, maxLength: 100 },
  title: { ...S, maxLength: 120 },
  bio: { ...S, maxLength: 2000 },
  responsibility: { ...S, maxLength: 600 },
  image: { ...S, description: "Headshot URL (upload with kind \"leader\")" },
  status: STATUS,
}

const obj = (properties: object, required: string[] = []) => ({ type: "object", properties, required, additionalProperties: false })
const changes = (fields: object) => ({ type: "object", properties: fields, additionalProperties: false, description: "Only the fields to change" })

const RO = { readOnlyHint: true }
const DESTRUCTIVE = { destructiveHint: true }

export const TOOLS = [
  { name: "get_site_overview", description: "Start here. What is on the Coastal Engineering Group website, the choices for markets, services, news categories and divisions, and how editing works.", inputSchema: obj({}), annotations: RO },
  { name: "recent_changes", description: "The latest edits to the website (who changed what, when), newest first.", inputSchema: obj({ limit: { type: "integer", minimum: 1, maximum: 100 } }), annotations: RO },

  { name: "list_projects", description: "All projects (published and drafts) in display order. The first published one is the homepage feature.", inputSchema: obj({}), annotations: RO },
  { name: "get_project", description: "Every field of one project.", inputSchema: obj({ id: ID, slug: S }), annotations: RO },
  { name: "create_project", description: "Add a project. Saved as a draft unless status is published (publishing needs a photo, a summary, a market and a service).", inputSchema: obj(PROJECT_FIELDS, ["title", "market", "services"]) },
  { name: "update_project", description: "Change some fields of a project. Other fields stay as they are.", inputSchema: obj({ id: ID, changes: changes(PROJECT_FIELDS) }, ["id", "changes"]) },
  { name: "move_project", description: "Move a project one place up or down in the display order.", inputSchema: obj({ id: ID, direction: DIR }, ["id", "direction"]) },
  { name: "delete_project", description: "Delete a project. It can be brought back with restore_project.", inputSchema: obj({ id: ID }, ["id"]), annotations: DESTRUCTIVE },
  { name: "restore_project", description: "Undo the last change to a project, or bring back a deleted one.", inputSchema: obj({ id: ID }, ["id"]) },

  { name: "list_news", description: "All news articles, newest date first.", inputSchema: obj({}), annotations: RO },
  { name: "get_news", description: "Every field of one article.", inputSchema: obj({ id: ID, slug: S }), annotations: RO },
  { name: "create_news", description: "Write a news article. Saved as a draft unless status is published (publishing needs a summary, a cover photo and the body).", inputSchema: obj(NEWS_FIELDS, ["title", "category"]) },
  { name: "update_news", description: "Change some fields of an article.", inputSchema: obj({ id: ID, changes: changes(NEWS_FIELDS) }, ["id", "changes"]) },
  { name: "delete_news", description: "Delete an article. It can be brought back with restore_news.", inputSchema: obj({ id: ID }, ["id"]), annotations: DESTRUCTIVE },
  { name: "restore_news", description: "Undo the last change to an article, or bring back a deleted one.", inputSchema: obj({ id: ID }, ["id"]) },

  { name: "list_jobs", description: "Open positions on the Careers page, in display order.", inputSchema: obj({}), annotations: RO },
  { name: "create_job", description: "Post an open position. Published right away unless status is draft.", inputSchema: obj(JOB_FIELDS, ["title"]) },
  { name: "update_job", description: "Change some fields of a position, or publish/hide it with status.", inputSchema: obj({ id: ID, changes: changes(JOB_FIELDS) }, ["id", "changes"]) },
  { name: "move_job", description: "Move a position one place up or down.", inputSchema: obj({ id: ID, direction: DIR }, ["id", "direction"]) },
  { name: "delete_job", description: "Remove a position. It can be brought back with restore_job.", inputSchema: obj({ id: ID }, ["id"]), annotations: DESTRUCTIVE },
  { name: "restore_job", description: "Bring back a deleted position.", inputSchema: obj({ id: ID }, ["id"]) },

  { name: "list_leaders", description: "Leadership profiles in display order.", inputSchema: obj({}), annotations: RO },
  { name: "get_leader", description: "Every field of one leadership profile.", inputSchema: obj({ id: ID }, ["id"]), annotations: RO },
  { name: "create_leader", description: "Add a leadership profile. Draft unless status is published (publishing needs a title and a bio).", inputSchema: obj(LEADER_FIELDS, ["name"]) },
  { name: "update_leader", description: "Change some fields of a leadership profile.", inputSchema: obj({ id: ID, changes: changes(LEADER_FIELDS) }, ["id", "changes"]) },
  { name: "move_leader", description: "Move a profile one place up or down.", inputSchema: obj({ id: ID, direction: DIR }, ["id", "direction"]) },
  { name: "delete_leader", description: "Delete a leadership profile. It can be brought back with restore_leader.", inputSchema: obj({ id: ID }, ["id"]), annotations: DESTRUCTIVE },
  { name: "restore_leader", description: "Undo the last change to a profile, or bring back a deleted one.", inputSchema: obj({ id: ID }, ["id"]) },

  { name: "get_page_text", description: "The editable page text: homepage headline, intro and button, the stats bar, certifications, client names, the Careers page pitch and office hours.", inputSchema: obj({}), annotations: RO },
  {
    name: "update_page_text",
    description:
      "Change the page text. Send only what changes, in the same shape get_page_text returns: home and careers merge field by field; stats, certs, clients and home.introParagraphs replace the whole list.",
    inputSchema: obj({ changes: { type: "object", description: "Partial page text, e.g. {\"home\": {\"heroLede\": \"…\"}}" } }, ["changes"]),
  },
  { name: "get_contact", description: "The phone, email, social links and office addresses shown in every page's header and footer and on Contact.", inputSchema: obj({}), annotations: RO },
  {
    name: "update_contact",
    description: "Change the contact details. Send only what changes; locations replaces the whole list (max 4, each {name, line1, line2}).",
    inputSchema: obj({ phone: S, email: S, linkedin: S, facebook: S, instagram: S, locations: { type: "array", items: { type: "object", properties: { name: S, line1: S, line2: S } } } }),
  },

  { name: "list_photos", description: "The photo library, newest first, with where each photo is used.", inputSchema: obj({ kind: { type: "string", enum: ["project", "news", "leader"] } }), annotations: RO },
  {
    name: "upload_photo",
    description:
      "Add a photo to the library and get its URL, to put in a project, article or profile's image field. Give either a public https URL of a JPEG, PNG or WebP, or the file as base64 (up to about 3 MB). It is resized and optimized.",
    inputSchema: obj(
      {
        kind: { type: "string", enum: ["project", "news", "leader"], description: "What the photo is for" },
        url: { ...S, description: "Public https address of the image" },
        data_base64: { ...S, description: "The image file, base64-encoded" },
        filename: { ...S, description: "A name for the library, e.g. lake-mohawk-bridge.jpg" },
      },
      ["kind"],
    ),
  },
  { name: "delete_photo", description: "Delete a photo from the library. Refused while any project, article or profile still uses it.", inputSchema: obj({ url: S }, ["url"]), annotations: DESTRUCTIVE },
]

export const INSTRUCTIONS = `Edits the Coastal Engineering Group website: projects, news, open positions, leadership profiles, page text, contact details and photos. Changes go live on the website as soon as they are saved, except drafts. Before you publish, delete, or change live text, show the user exactly what will change and get their OK. Use only facts the user gave you. Never write em dashes; use a comma, colon or full stop instead. Every change is logged in ${SITE_ADMIN}'s History under "${CONNECTOR_ACTOR}", and the restore_ tools undo the last change to an item.`

// ─── Lookups ─────────────────────────────────────────────────────────────────

async function findProject(a: Json) {
  const id = str(a.id)
  const slug = str(a.slug)
  if (!id && !slug) return null
  const [row] = await db().select().from(schema.projects).where(id ? eq(schema.projects.id, id) : eq(schema.projects.slug, slug))
  return row ?? null
}

async function findArticle(a: Json) {
  const id = str(a.id)
  const slug = str(a.slug)
  if (!id && !slug) return null
  const [row] = await db().select().from(schema.newsArticles).where(id ? eq(schema.newsArticles.id, id) : eq(schema.newsArticles.slug, slug))
  return row ?? null
}

async function uniqueSlug(table: typeof schema.projects | typeof schema.newsArticles, title: string, fallback: string): Promise<string> {
  const base = slugify(title) || fallback
  for (let i = 0; i < 50; i++) {
    const slug = i === 0 ? base : `${base.slice(0, 74)}-${i + 1}`
    const hit = await db().select({ id: table.id }).from(table).where(eq(table.slug, slug)).limit(1)
    if (!hit.length) return slug
  }
  return `${base.slice(0, 70)}-${Date.now().toString(36)}`
}

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)

function projectInput(row: typeof schema.projects.$inferSelect): ProjectInput {
  return pick(EMPTY_PROJECT, row)
}

const EMPTY_ARTICLE: ArticleInput = {
  title: "",
  slug: "",
  publishedOn: "",
  category: "News",
  author: "",
  excerpt: "",
  image: "",
  imageAlt: "",
  seoTitle: "",
  seoDescription: "",
  body: [],
  tags: [],
  status: "draft",
  needsReview: false,
}

const EMPTY_LEADER: LeaderInput = { name: "", title: "", bio: "", responsibility: "", image: "", status: "draft" }

const EMPTY_JOB = { title: "", division: "", location: "", type: "Full-time", description: "", url: "" }

function jobForm(id: string | null, j: typeof EMPTY_JOB): FormData {
  return fd({ ...(id ? { id } : {}), title: j.title, division: j.division, location: j.location, type: j.type, description: j.description, url: j.url })
}

// ─── Photos ──────────────────────────────────────────────────────────────────

function privateHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "")
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".internal") || h.endsWith(".local")) return true
  if (/^(10|127|0)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true
  return h === "::1" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80")
}

async function photoBytes(a: Json): Promise<{ bytes: Buffer; name: string } | string> {
  const filename = str(a.filename)
  if (str(a.data_base64)) {
    const b64 = str(a.data_base64).replace(/^data:[^,]*,/, "")
    const bytes = Buffer.from(b64, "base64")
    if (!bytes.length) return "The base64 data was empty."
    if (bytes.length > MAX_UPLOAD_BYTES) return "That photo is too large (25 MB at most)."
    return { bytes, name: filename || "photo" }
  }
  let url: URL
  try {
    url = new URL(str(a.url))
  } catch {
    return "Give a public https URL of the image, or the file as data_base64."
  }
  if (url.protocol !== "https:" || privateHost(url.hostname)) return "The photo URL must be a public https address."
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000), headers: { Accept: IMAGE_TYPES.join(",") } })
  if (!res.ok) return `That address answered ${res.status}, so the photo could not be downloaded.`
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim()
  if (!IMAGE_TYPES.includes(type)) return `That address is not a JPEG, PNG or WebP image (it is ${type || "unknown"}).`
  if (Number(res.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES) return "That photo is too large (25 MB at most)."
  const bytes = Buffer.from(await res.arrayBuffer())
  if (bytes.length > MAX_UPLOAD_BYTES) return "That photo is too large (25 MB at most)."
  return { bytes, name: filename || decodeURIComponent(url.pathname.split("/").pop() || "photo") }
}

// ─── Dispatcher ──────────────────────────────────────────────────────────────

/** Runs one tool. Call inside runAsConnector(). */
export async function callTool(name: string, raw: unknown): Promise<ToolResult> {
  const a = (raw && typeof raw === "object" ? raw : {}) as Json
  const d = db()

  switch (name) {
    case "get_site_overview": {
      const [projects, news, jobs, leaders] = await Promise.all([
        d.select({ status: schema.projects.status }).from(schema.projects),
        d.select({ status: schema.newsArticles.status }).from(schema.newsArticles),
        d.select({ status: schema.jobOpenings.status }).from(schema.jobOpenings),
        d.select({ status: schema.leaders.status }).from(schema.leaders),
      ])
      const tally = (rows: { status: string }[]) => ({ published: rows.filter((r) => r.status === "published").length, drafts: rows.filter((r) => r.status !== "published").length })
      return json(INSTRUCTIONS, {
        counts: { projects: tally(projects), news: tally(news), jobs: tally(jobs), leaders: tally(leaders) },
        markets: MARKETS,
        services: SERVICES.map((s) => ({ key: s.key, name: s.name })),
        newsCategories: NEWS_CATEGORIES,
        jobDivisions: DIVISION_LABELS,
        notEditableHere: "Users and passwords, inquiries from the contact forms, who inquiries are emailed to, and the site's design and code. Those stay in the dashboard or with the web team.",
      })
    }

    case "recent_changes": {
      const limit = Math.min(100, Math.max(1, Number(a.limit) || 20))
      const rows = await d
        .select({ when: schema.auditLog.createdAt, who: schema.auditLog.actor, action: schema.auditLog.action, what: schema.auditLog.entity, summary: schema.auditLog.summary })
        .from(schema.auditLog)
        .where(ne(schema.auditLog.action, "sign_in"))
        .orderBy(desc(schema.auditLog.createdAt))
        .limit(limit)
      return json("Latest changes:", rows)
    }

    // Projects
    case "list_projects": {
      const rows = await d
        .select({ id: schema.projects.id, slug: schema.projects.slug, title: schema.projects.title, status: schema.projects.status, market: schema.projects.market, services: schema.projects.services, client: schema.projects.client, state: schema.projects.state, year: schema.projects.year, needsReview: schema.projects.needsReview, hasPhoto: schema.projects.image })
        .from(schema.projects)
        .orderBy(asc(schema.projects.sortOrder), asc(schema.projects.createdAt))
      return json(`${rows.length} projects, in display order:`, rows.map((r) => ({ ...r, hasPhoto: Boolean(r.hasPhoto) })))
    }
    case "get_project": {
      const row = await findProject(a)
      return row ? json("Project:", row) : fail("No project with that id or slug. Use list_projects.")
    }
    case "create_project": {
      const input = pick(EMPTY_PROJECT, a)
      if (!input.slug) input.slug = await uniqueSlug(schema.projects, input.title, "project")
      const r = await saveProject(null, input)
      return r.ok ? reply(`Saved "${input.title}" (id ${r.id}) as ${input.status === "published" ? "published, live on the website now" : "a draft, not public yet"}.`) : fail(`Not saved: ${r.error}`)
    }
    case "update_project": {
      const row = await findProject(a)
      if (!row) return fail("No project with that id. Use list_projects.")
      const input = pick(projectInput(row), a.changes)
      const r = await saveProject(row.id, input)
      return r.ok ? reply(`Updated "${input.title}". It is ${input.status === "published" ? "live" : "a draft"}.`) : fail(`Not saved: ${r.error}`)
    }
    case "move_project": {
      const row = await findProject(a)
      if (!row) return fail("No project with that id.")
      await moveProject(fd({ id: row.id, dir: a.direction === "up" ? "up" : "down" }))
      return reply(`Moved "${row.title}" ${a.direction === "up" ? "up" : "down"}.`)
    }
    case "delete_project": {
      const row = await findProject(a)
      if (!row) return fail("No project with that id.")
      await finished(deleteProject(fd({ id: row.id })))
      return reply(`Deleted "${row.title}". restore_project with id ${row.id} brings it back.`)
    }
    case "restore_project": {
      const id = str(a.id)
      if (!isUuid(id)) return fail("Give the project's id.")
      await finished(restoreProject(fd({ id })))
      const [row] = await d.select({ title: schema.projects.title }).from(schema.projects).where(eq(schema.projects.id, id))
      return row ? reply(`Restored "${row.title}" to its previous version.`) : fail("There was nothing to restore for that id.")
    }

    // News
    case "list_news": {
      const rows = await d
        .select({ id: schema.newsArticles.id, slug: schema.newsArticles.slug, title: schema.newsArticles.title, publishedOn: schema.newsArticles.publishedOn, category: schema.newsArticles.category, status: schema.newsArticles.status, needsReview: schema.newsArticles.needsReview })
        .from(schema.newsArticles)
        .orderBy(desc(schema.newsArticles.publishedOn))
      return json(`${rows.length} articles, newest first:`, rows)
    }
    case "get_news": {
      const row = await findArticle(a)
      return row ? json("Article:", row) : fail("No article with that id or slug. Use list_news.")
    }
    case "create_news": {
      const input = pick(EMPTY_ARTICLE, a)
      if (!input.slug) input.slug = await uniqueSlug(schema.newsArticles, input.title, "article")
      if (!input.publishedOn) input.publishedOn = todayInNewYork()
      const r = await saveArticle(null, input)
      return r.ok ? reply(`Saved "${input.title}" (id ${r.id}) as ${input.status === "published" ? "published" : "a draft"}.`) : fail(`Not saved: ${r.error}`)
    }
    case "update_news": {
      const row = await findArticle(a)
      if (!row) return fail("No article with that id. Use list_news.")
      const input = pick(pick(EMPTY_ARTICLE, row), a.changes)
      const r = await saveArticle(row.id, input)
      return r.ok ? reply(`Updated "${input.title}". It is ${input.status === "published" ? "published" : "a draft"}.`) : fail(`Not saved: ${r.error}`)
    }
    case "delete_news": {
      const row = await findArticle(a)
      if (!row) return fail("No article with that id.")
      await finished(deleteArticle(fd({ id: row.id })))
      return reply(`Deleted "${row.title}". restore_news with id ${row.id} brings it back.`)
    }
    case "restore_news": {
      const id = str(a.id)
      if (!isUuid(id)) return fail("Give the article's id.")
      await finished(restoreArticle(fd({ id })))
      const [row] = await d.select({ title: schema.newsArticles.title }).from(schema.newsArticles).where(eq(schema.newsArticles.id, id))
      return row ? reply(`Restored "${row.title}".`) : fail("There was nothing to restore for that id.")
    }

    // Careers
    case "list_jobs": {
      const rows = await d.select().from(schema.jobOpenings).orderBy(asc(schema.jobOpenings.sortOrder))
      return json(`${rows.length} positions, in display order:`, rows.map(({ id, title, division, location, type, description, url, status }) => ({ id, title, division, location, type, description, url, status })))
    }
    case "create_job": {
      const j = pick(EMPTY_JOB, a)
      if (!str(j.title)) return fail("Give the position a title.")
      const started = new Date()
      await addRole(jobForm(null, j))
      const [row] = await d.select().from(schema.jobOpenings).where(eq(schema.jobOpenings.title, j.title.trim().slice(0, 120))).orderBy(desc(schema.jobOpenings.createdAt)).limit(1)
      if (!row || row.createdAt < new Date(started.getTime() - 5000)) return fail("Not saved. Check the fields and try again.")
      if (a.status === "draft") await toggleRole(fd({ id: row.id }))
      return reply(`Posted "${row.title}" (id ${row.id})${a.status === "draft" ? " as hidden" : ", live on the Careers page"}.${j.url && !row.url ? " The link was dropped because it did not start with https://." : ""}`)
    }
    case "update_job": {
      const [row] = await d.select().from(schema.jobOpenings).where(eq(schema.jobOpenings.id, str(a.id)))
      if (!row) return fail("No position with that id. Use list_jobs.")
      const c = (a.changes ?? {}) as Json
      const j = pick(pick(EMPTY_JOB, row), c)
      if (!str(j.title)) return fail("The title can't be empty.")
      await updateRole(jobForm(row.id, j))
      if ((c.status === "published" || c.status === "draft") && c.status !== row.status) await toggleRole(fd({ id: row.id }))
      return reply(`Updated "${j.title}".`)
    }
    case "move_job": {
      await moveRole(fd({ id: str(a.id), dir: a.direction === "up" ? "up" : "down" }))
      return reply("Moved.")
    }
    case "delete_job": {
      const [row] = await d.select().from(schema.jobOpenings).where(eq(schema.jobOpenings.id, str(a.id)))
      if (!row) return fail("No position with that id.")
      await deleteRole(fd({ id: row.id }))
      return reply(`Removed "${row.title}". restore_job with id ${row.id} brings it back.`)
    }
    case "restore_job": {
      const id = str(a.id)
      if (!isUuid(id)) return fail("Give the position's id.")
      await restoreRole(fd({ id }))
      const [row] = await d.select({ title: schema.jobOpenings.title }).from(schema.jobOpenings).where(eq(schema.jobOpenings.id, id))
      return row ? reply(`"${row.title}" is back.`) : fail("There was nothing to restore for that id.")
    }

    // Leadership
    case "list_leaders": {
      const rows = await d.select({ id: schema.leaders.id, name: schema.leaders.name, title: schema.leaders.title, status: schema.leaders.status, hasPhoto: schema.leaders.image }).from(schema.leaders).orderBy(asc(schema.leaders.sortOrder))
      return json(`${rows.length} profiles, in display order:`, rows.map((r) => ({ ...r, hasPhoto: Boolean(r.hasPhoto) })))
    }
    case "get_leader": {
      const [row] = await d.select().from(schema.leaders).where(eq(schema.leaders.id, str(a.id)))
      return row ? json("Profile:", row) : fail("No profile with that id. Use list_leaders.")
    }
    case "create_leader": {
      const input = pick(EMPTY_LEADER, a)
      const r = await saveLeader(null, input)
      return r.ok ? reply(`Saved ${input.name} (id ${r.id}) as ${input.status === "published" ? "published" : "a draft"}.`) : fail(`Not saved: ${r.error}`)
    }
    case "update_leader": {
      const [row] = await d.select().from(schema.leaders).where(eq(schema.leaders.id, str(a.id)))
      if (!row) return fail("No profile with that id.")
      const input = pick(pick(EMPTY_LEADER, row), a.changes)
      const r = await saveLeader(row.id, input)
      return r.ok ? reply(`Updated ${input.name}.`) : fail(`Not saved: ${r.error}`)
    }
    case "move_leader": {
      await moveLeader(fd({ id: str(a.id), dir: a.direction === "up" ? "up" : "down" }))
      return reply("Moved.")
    }
    case "delete_leader": {
      const [row] = await d.select().from(schema.leaders).where(eq(schema.leaders.id, str(a.id)))
      if (!row) return fail("No profile with that id.")
      await finished(deleteLeader(fd({ id: row.id })))
      return reply(`Deleted ${row.name}. restore_leader with id ${row.id} brings it back.`)
    }
    case "restore_leader": {
      const id = str(a.id)
      if (!isUuid(id)) return fail("Give the profile's id.")
      await finished(restoreLeader(fd({ id })))
      const [row] = await d.select({ name: schema.leaders.name }).from(schema.leaders).where(eq(schema.leaders.id, id))
      return row ? reply(`Restored ${row.name}.`) : fail("There was nothing to restore for that id.")
    }

    // Page text and contact
    case "get_page_text": {
      const [row] = await d.select().from(schema.settings).where(eq(schema.settings.key, "page_text"))
      return json("Page text:", withDefaults(row?.value))
    }
    case "update_page_text": {
      const c = (a.changes ?? {}) as Partial<PageText>
      const [row] = await d.select().from(schema.settings).where(eq(schema.settings.key, "page_text"))
      const cur = withDefaults(row?.value)
      const next: PageText = {
        home: { ...cur.home, ...(c.home ?? {}) },
        stats: c.stats ?? cur.stats,
        certs: c.certs ?? cur.certs,
        clients: c.clients ?? cur.clients,
        careers: { ...cur.careers, ...(c.careers ?? {}) },
        hours: c.hours ?? cur.hours,
      }
      const r = await savePageText(next)
      return r.ok ? reply("Page text saved. It is live on the website now.") : fail(`Not saved: ${r.error}`)
    }
    case "get_contact": {
      const [row] = await d.select().from(schema.settings).where(eq(schema.settings.key, "contact"))
      return row ? json("Contact details:", { ...SOCIAL_DEFAULTS, ...(row.value as object) }) : reply("No contact details have been saved yet; the site shows its built-in ones. update_contact needs phone, email and at least one location the first time.")
    }
    case "update_contact": {
      const [row] = await d.select().from(schema.settings).where(eq(schema.settings.key, "contact"))
      const saved = (row?.value as ContactInput | undefined) ?? { phone: "", email: "", linkedin: "", locations: [] }
      const cur: ContactInput = { ...SOCIAL_DEFAULTS, ...saved }
      const r = await saveContact(pick(cur, a))
      return r.ok ? reply("Contact details saved. They are live on every page now.") : fail(`Not saved: ${r.error}`)
    }

    // Photos
    case "list_photos": {
      const kind = ["project", "news", "leader"].includes(str(a.kind)) ? (str(a.kind) as ImageKind) : undefined
      const [photos, uses] = await Promise.all([listLibrary(kind), photoUses()])
      return json(`${photos.length} photos, newest first:`, photos.map((p) => ({ ...p, usedBy: (uses.get(p.url) ?? []).map((u) => u.label) })))
    }
    case "upload_photo": {
      const kind = str(a.kind) as ImageKind
      if (!["project", "news", "leader"].includes(kind)) return fail('Set kind to "project", "news" or "leader".')
      const got = await photoBytes(a)
      if (typeof got === "string") return fail(got)
      try {
        const url = await storeImage(got.bytes, got.name, kind, CONNECTOR_ACTOR)
        return reply(`Photo added to the library: ${url}\nPut this URL in the image field of the project, article or profile (update_project, update_news or update_leader).`)
      } catch (e) {
        return fail(`That photo could not be processed: ${(e as Error).message}`)
      }
    }
    case "delete_photo": {
      const url = str(a.url)
      const [m] = await d.select().from(schema.media).where(eq(schema.media.url, url))
      if (!m) return fail("That URL is not in the photo library.")
      const used = (await photoUses()).get(url) ?? []
      if (used.length) return fail(`Not deleted: it is still used by ${used.map((u) => u.label).join(", ")}.`)
      await deletePhoto(fd({ id: m.id }))
      return reply("Photo deleted.")
    }
  }
  return fail(`Unknown tool: ${name}`)
}
