import { timingSafeEqual } from "node:crypto"
import { desc, eq, max } from "drizzle-orm"
import { z } from "zod"
import { db, hasDatabase, schema } from "@/db"
import { audit } from "@/lib/server-utils"
import { MARKETS, SERVICES, slugify } from "@/lib/taxonomy"

// AI project uploads: an MCP server that Coastal's team adds to ChatGPT or
// Claude as a custom connector, so the assistant can turn project notes into a
// project on the site. It only ever creates DRAFTS marked "needs review": a
// person adds the photo and publishes in the dashboard (/admin/projects).
//
// The address is /api/mcp/<MCP_PROJECT_KEY>. With MCP_PROJECT_KEY unset (or
// shorter than 24 characters) the route answers 404, so this is off by default.
// Changing the key in Vercel cuts off every connector that uses the old one.

export const dynamic = "force-dynamic"

const PROTOCOL = "2025-06-18"
const SERVER = { name: "coastal-engineering-projects", version: "1.0.0" }

function keyOk(given: string): boolean {
  const want = process.env.MCP_PROJECT_KEY ?? ""
  if (want.length < 24) return false
  const a = Buffer.from(given)
  const b = Buffer.from(want)
  return a.length === b.length && timingSafeEqual(a, b)
}

const marketKeys = MARKETS.map((m) => m.key) as [string, ...string[]]
const serviceKeys = SERVICES.map((s) => s.key) as [string, ...string[]]

const DraftInput = z.object({
  title: z.string().trim().min(1).max(140),
  client: z.string().trim().max(140).optional().default(""),
  market: z.enum(marketKeys),
  services: z.array(z.enum(serviceKeys)).min(1).max(5),
  state: z.string().trim().max(40).optional().default(""),
  year: z.string().trim().max(20).optional().default(""),
  blurb: z.string().trim().min(1).max(400),
  scope: z.array(z.string().trim().max(160)).max(20).optional().default([]),
  challenge: z.string().trim().max(3000).optional().default(""),
  approach: z.string().trim().max(3000).optional().default(""),
  outcome: z.string().trim().max(3000).optional().default(""),
})

const TOOLS = [
  {
    name: "list_projects",
    description: "List the projects on the Coastal Engineering Group website (published and drafts), newest first, so you can avoid duplicates.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: "create_project_draft",
    description:
      "Create a project on the Coastal Engineering Group website as a DRAFT. It is not public: a staff member adds the photo and publishes it in the website dashboard. Use only facts the user gave you. Before calling, show the user the title, client, market, services, state, year and summary and get their OK.",
    inputSchema: {
      type: "object",
      required: ["title", "market", "services", "blurb"],
      additionalProperties: false,
      properties: {
        title: { type: "string", maxLength: 140, description: "Project name, e.g. \"Lake Mohawk Bridge Repair\"" },
        client: { type: "string", maxLength: 140, description: "Owner or prime contractor, e.g. \"NJDOT\"" },
        market: { type: "string", enum: marketKeys, description: MARKETS.map((m) => `${m.key} = ${m.name}`).join("; ") },
        services: { type: "array", items: { type: "string", enum: serviceKeys }, minItems: 1, maxItems: 5, description: "Headline service first. " + SERVICES.map((s) => `${s.key} = ${s.name}`).join("; ") },
        state: { type: "string", maxLength: 40, description: "Two-letter state, e.g. \"NJ\"" },
        year: { type: "string", maxLength: 20 },
        blurb: { type: "string", maxLength: 400, description: "One or two sentence summary shown on the project card" },
        scope: { type: "array", items: { type: "string", maxLength: 160 }, maxItems: 20, description: "Scope bullet points" },
        challenge: { type: "string", maxLength: 3000 },
        approach: { type: "string", maxLength: 3000 },
        outcome: { type: "string", maxLength: 3000 },
      },
    },
  },
]

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> }

const text = (t: string, isError = false) => ({ content: [{ type: "text", text: t }], isError })

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || "project"
  for (let i = 0; i < 50; i++) {
    const slug = i === 0 ? base : `${base}-${i + 1}`.slice(0, 80)
    const hit = await db().select({ id: schema.projects.id }).from(schema.projects).where(eq(schema.projects.slug, slug)).limit(1)
    if (!hit.length) return slug
  }
  return `${base.slice(0, 70)}-${Date.now().toString(36)}`
}

async function callTool(name: string, args: unknown) {
  if (name === "list_projects") {
    const rows = await db()
      .select({ slug: schema.projects.slug, title: schema.projects.title, status: schema.projects.status, market: schema.projects.market, services: schema.projects.services })
      .from(schema.projects)
      .orderBy(desc(schema.projects.createdAt))
      .limit(200)
    return text(JSON.stringify(rows))
  }
  if (name === "create_project_draft") {
    const parsed = DraftInput.safeParse(args ?? {})
    if (!parsed.success) return text(`Not saved: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`, true)
    const p = parsed.data
    const slug = await uniqueSlug(p.title)
    const [{ top }] = await db().select({ top: max(schema.projects.sortOrder) }).from(schema.projects)
    const [saved] = await db()
      .insert(schema.projects)
      .values({ ...p, slug, status: "draft", needsReview: true, sortOrder: (top ?? 0) + 10, updatedBy: "AI assistant (MCP)" })
      .returning({ id: schema.projects.id })
    await audit("AI assistant (MCP)", "create", "project", saved.id, p.title)
    return text(`Saved "${p.title}" as a draft. It is not on the website yet: open the dashboard, go to Projects, add a photo, check the details and publish it.`)
  }
  return text(`Unknown tool: ${name}`, true)
}

async function handle(msg: Rpc): Promise<object | null> {
  const id = msg.id ?? null
  const ok = (result: object) => ({ jsonrpc: "2.0", id, result })
  const err = (code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } })
  if (msg.id === undefined) return null // a notification needs no answer
  switch (msg.method) {
    case "initialize": {
      const asked = typeof msg.params?.protocolVersion === "string" ? msg.params.protocolVersion : PROTOCOL
      return ok({ protocolVersion: asked, capabilities: { tools: {} }, serverInfo: SERVER, instructions: "Turns project notes into DRAFT projects on the Coastal Engineering Group website. Drafts are never public until staff publish them in the dashboard." })
    }
    case "ping":
      return ok({})
    case "tools/list":
      return ok({ tools: TOOLS })
    case "tools/call": {
      const name = String(msg.params?.name ?? "")
      try {
        return ok(await callTool(name, msg.params?.arguments))
      } catch (e) {
        console.error("[mcp]", (e as Error).message)
        return ok(text("Something went wrong saving to the website. Try again, or add the project in the dashboard.", true))
      }
    }
    default:
      return err(-32601, "Method not found")
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }) {
  if (!keyOk((await params).key) || !hasDatabase()) return new Response("Not found", { status: 404 })
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 })
  }
  const batch = Array.isArray(body)
  const results = (await Promise.all((batch ? body : [body]).map((m) => handle(m as Rpc)))).filter(Boolean)
  if (!results.length) return new Response(null, { status: 202 })
  return Response.json(batch ? results : results[0], { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } })
}

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  if (!keyOk((await params).key)) return new Response("Not found", { status: 404 })
  return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  if (!keyOk((await params).key)) return new Response("Not found", { status: 404 })
  return new Response(null, { status: 405 })
}
