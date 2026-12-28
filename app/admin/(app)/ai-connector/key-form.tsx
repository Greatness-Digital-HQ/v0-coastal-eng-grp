"use client"

import { useActionState, useState } from "react"
import { Check, Copy, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { PasswordInput } from "@/components/ui/password-input"
import { saveConnectorKey, type KeyState } from "./actions"

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"

function generate(length = 40): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("")
}

export function KeyForm({ base, hasKey }: { base: string; hasKey: boolean }) {
  const [state, action, pending] = useActionState<KeyState, FormData>(saveConnectorKey, {})
  const [key, setKey] = useState("")
  const [copied, setCopied] = useState(false)
  const address = state.ok && state.key ? `${base}${state.key}` : ""

  async function copy() {
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-4">
      <form action={action} className="max-w-lg space-y-2">
        <Label htmlFor="key">{hasKey ? "New connector password" : "Connector password"}</Label>
        <div className="flex gap-2">
          <div className="flex-1">
            <PasswordInput id="key" name="key" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="new-password" minLength={24} maxLength={128} required />
          </div>
          <Button type="button" variant="outline" className="bg-white" onClick={() => setKey(generate())}>
            <RefreshCw /> Generate
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">At least 24 characters: letters, numbers, dashes or underscores. Generate makes a strong one for you.</p>
        {state.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : hasKey ? "Change password" : "Turn on the connector"}
        </Button>
      </form>

      {address && (
        <div className="max-w-2xl rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <p className="font-medium text-emerald-900">Saved. This is the connector address. Copy it now: for safety it isn't shown again.</p>
          <div className="mt-2 flex gap-2">
            <code className="min-w-0 flex-1 truncate rounded border bg-white px-2 py-1.5 text-xs">{address}</code>
            <Button type="button" size="sm" variant="outline" className="bg-white" onClick={copy}>
              {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <p className="mt-2 text-xs text-emerald-900">Any connector that used an older password stops working until it is given this address.</p>
        </div>
      )}
    </div>
  )
}
