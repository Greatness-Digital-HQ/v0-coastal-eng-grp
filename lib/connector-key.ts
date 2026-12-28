import { timingSafeEqual } from "node:crypto"
import { eq } from "drizzle-orm"
import { db, schema } from "@/db"
import { sha256 } from "./server-utils"

// The AI connector's password. An owner sets it in the dashboard (AI
// assistant page); only its SHA-256 is stored, in the settings row
// `ai_connector`, which the public site never reads. The connector's address
// is /api/mcp/<password>. The MCP_PROJECT_KEY environment variable, if set,
// also still works.

export const KEY_RE = /^[A-Za-z0-9_-]{24,128}$/
const SETTING = "ai_connector"

export type ConnectorKeyInfo = { setAt: string; setBy: string; last4: string } | null

type Stored = { hash: string; setAt: string; setBy: string; last4: string }

async function stored(): Promise<Stored | null> {
  const [row] = await db().select().from(schema.settings).where(eq(schema.settings.key, SETTING))
  const v = row?.value as Partial<Stored> | undefined
  return v?.hash ? (v as Stored) : null
}

export async function connectorKeyInfo(): Promise<ConnectorKeyInfo> {
  const s = await stored()
  return s ? { setAt: s.setAt, setBy: s.setBy, last4: s.last4 } : null
}

export async function setConnectorKey(key: string, by: string): Promise<void> {
  const value: Stored = { hash: sha256(key), setAt: new Date().toISOString(), setBy: by, last4: key.slice(-4) }
  await db()
    .insert(schema.settings)
    .values({ key: SETTING, value, updatedBy: by })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date(), updatedBy: by } })
}

export async function clearConnectorKey(): Promise<void> {
  await db().delete(schema.settings).where(eq(schema.settings.key, SETTING))
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/** True when `given` is the dashboard-set password or MCP_PROJECT_KEY. */
export async function connectorKeyOk(given: string): Promise<boolean> {
  if (!KEY_RE.test(given)) return false
  const env = process.env.MCP_PROJECT_KEY ?? ""
  if (env.length >= 24 && same(given, env)) return true
  const s = await stored().catch(() => null)
  return Boolean(s && same(sha256(given), s.hash))
}
