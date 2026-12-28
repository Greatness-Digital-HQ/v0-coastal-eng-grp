import { hasDatabase } from "@/db"
import { runAsConnector } from "@/lib/actor"
import { connectorKeyOk } from "@/lib/connector-key"
import { callTool, INSTRUCTIONS, TOOLS } from "@/lib/connector-tools"

// The AI connector: an MCP server that Coastal's team adds to ChatGPT or
// Claude as a custom connector, so their assistant can read and edit the
// website's content (lib/connector-tools.ts lists what it can do).
//
// The address is /api/mcp/<password>. An owner sets the password in the
// dashboard (AI assistant page); MCP_PROJECT_KEY in Vercel also works. With
// neither set, or a wrong one, the route answers 404. Changing the password
// cuts off every connector that uses the old one.

export const dynamic = "force-dynamic"
export const maxDuration = 60

const PROTOCOL = "2025-06-18"
const SERVER = { name: "coastal-engineering-website", version: "2.0.0" }

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> }

async function handle(msg: Rpc): Promise<object | null> {
  const id = msg.id ?? null
  const ok = (result: object) => ({ jsonrpc: "2.0", id, result })
  const err = (code: number, message: string) => ({ jsonrpc: "2.0", id, error: { code, message } })
  if (msg.id === undefined) return null // a notification needs no answer
  switch (msg.method) {
    case "initialize": {
      const asked = typeof msg.params?.protocolVersion === "string" ? msg.params.protocolVersion : PROTOCOL
      return ok({ protocolVersion: asked, capabilities: { tools: {} }, serverInfo: SERVER, instructions: INSTRUCTIONS })
    }
    case "ping":
      return ok({})
    case "tools/list":
      return ok({ tools: TOOLS })
    case "tools/call": {
      const name = String(msg.params?.name ?? "")
      try {
        return ok(await runAsConnector(() => callTool(name, msg.params?.arguments)))
      } catch (e) {
        console.error("[mcp]", name, (e as Error).message)
        return ok({ content: [{ type: "text", text: `That didn't save: ${(e as Error).message}. Nothing else was changed.` }], isError: true })
      }
    }
    default:
      return err(-32601, "Method not found")
  }
}

async function allowed(params: Promise<{ key: string }>): Promise<boolean> {
  return hasDatabase() && (await connectorKeyOk((await params).key))
}

export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }) {
  if (!(await allowed(params))) return new Response("Not found", { status: 404 })
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 })
  }
  const batch = Array.isArray(body)
  const results: object[] = []
  // One at a time, so a batch of edits lands in order.
  for (const m of batch ? (body as unknown[]) : [body]) {
    const r = await handle(m as Rpc)
    if (r) results.push(r)
  }
  if (!results.length) return new Response(null, { status: 202 })
  return Response.json(batch ? results : results[0], { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } })
}

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  if (!(await allowed(params))) return new Response("Not found", { status: 404 })
  return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } })
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  if (!(await allowed(params))) return new Response("Not found", { status: 404 })
  return new Response(null, { status: 405 })
}
