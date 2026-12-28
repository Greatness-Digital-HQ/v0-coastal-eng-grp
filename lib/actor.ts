import { AsyncLocalStorage } from "node:async_hooks"

// Lets the AI connector (app/api/mcp) run the dashboard's own save actions,
// so every edit it makes goes through the same checks, undo history and
// audit log as an edit made by hand. Inside runAsConnector(), requireUser()
// returns a stand-in editor named CONNECTOR_ACTOR, and owner-only actions
// refuse.

export const CONNECTOR_ACTOR = "AI assistant (connector)"

const store = new AsyncLocalStorage<{ actor: string }>()

export function runAsConnector<T>(fn: () => Promise<T>): Promise<T> {
  return store.run({ actor: CONNECTOR_ACTOR }, fn)
}

export function inConnector(): boolean {
  return store.getStore() !== undefined
}
