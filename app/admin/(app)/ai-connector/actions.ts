"use server"

import { revalidatePath } from "next/cache"
import { requireOwner } from "@/lib/auth"
import { clearConnectorKey, KEY_RE, setConnectorKey } from "@/lib/connector-key"
import { audit } from "@/lib/server-utils"

export type KeyState = { ok?: boolean; error?: string; key?: string }

export async function saveConnectorKey(_prev: KeyState, form: FormData): Promise<KeyState> {
  const me = await requireOwner()
  const key = String(form.get("key") ?? "").trim()
  if (!KEY_RE.test(key)) return { error: "Use 24 to 128 characters: letters, numbers, dashes or underscores, with no spaces." }
  await setConnectorKey(key, me.email)
  await audit(me.email, "update", "settings", "ai_connector", "changed the AI connector password")
  revalidatePath("/admin/ai-connector")
  return { ok: true, key }
}

export async function turnOffConnector(): Promise<void> {
  const me = await requireOwner()
  await clearConnectorKey()
  await audit(me.email, "update", "settings", "ai_connector", "turned off the AI connector password")
  revalidatePath("/admin/ai-connector")
}
