import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { requireUser } from "@/lib/auth"
import { connectorKeyInfo } from "@/lib/connector-key"
import { requestOrigin } from "@/lib/server-utils"
import { formatDate, PageHeader, Panel, Pill } from "../ui"
import { turnOffConnector } from "./actions"
import { KeyForm } from "./key-form"

export const metadata: Metadata = { title: "AI assistant" }

const CAN = [
  "Add, edit, publish, hide, reorder and delete projects, news articles, open positions and leadership profiles",
  "Upload photos and swap the photo on any project, article or profile",
  "Change the page text: homepage headline and intro, stats, certifications, clients, the Careers pitch and office hours",
  "Change the phone, email, LinkedIn and office addresses",
  "Read what changed recently, and undo the last change to an item",
]

const CANT = "It can't see or change users and passwords, contact-form inquiries, who inquiries are emailed to, or the website's design and code."

export default async function AiConnectorPage() {
  const me = await requireUser()
  const info = await connectorKeyInfo()
  const base = `${await requestOrigin()}/api/mcp/`
  const owner = me.role === "owner"

  return (
    <>
      <PageHeader
        title="AI assistant"
        description="Connect ChatGPT or Claude to this dashboard, then ask it in plain words to update the website, for example “Add our Lake Mohawk bridge repair as a project using these notes and this photo.”"
      />
      <div className="space-y-6">
        <Panel title="What it can do">
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            {CAN.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            {CANT} Every change it makes shows in Recent changes and History as “AI assistant (connector)”, the same as an edit made here, and it can be undone the same way. Changes go live as soon as they are saved, so
            the assistant is told to show you each change and wait for your OK before publishing or deleting.
          </p>
        </Panel>

        <Panel
          title="Connector password"
          actions={info ? <Pill tone="green">On</Pill> : <Pill tone="gray">Off</Pill>}
        >
          {info ? (
            <p className="mb-4 text-sm text-muted-foreground">
              Set by {info.setBy} on {formatDate(new Date(info.setAt), true)}, ending in “…{info.last4}”. The connector address is {base}
              <em>your password</em>.
            </p>
          ) : (
            <p className="mb-4 text-sm text-muted-foreground">The connector is off. An owner sets a password to turn it on.</p>
          )}
          {owner ? (
            <div className="space-y-4">
              <KeyForm base={base} hasKey={Boolean(info)} />
              {info && (
                <form action={turnOffConnector}>
                  <Button type="submit" variant="outline" className="bg-white text-destructive">
                    Turn off the connector
                  </Button>
                </form>
              )}
            </div>
          ) : (
            <p className="text-sm">Ask a dashboard owner for the connector address.</p>
          )}
        </Panel>

        <Panel title="Connect it">
          <div className="grid gap-6 text-sm md:grid-cols-2">
            <div>
              <h3 className="font-semibold">Claude</h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                <li>Open Settings, then Connectors.</li>
                <li>Choose Add custom connector.</li>
                <li>Name it “Coastal website” and paste the connector address.</li>
                <li>Leave the sign-in fields empty and choose Add.</li>
                <li>In a new chat, turn the connector on from the tools menu.</li>
              </ol>
            </div>
            <div>
              <h3 className="font-semibold">ChatGPT</h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                <li>Open Settings, then Apps &amp; Connectors, then Advanced, and turn on Developer mode.</li>
                <li>Back in Apps &amp; Connectors, choose Create.</li>
                <li>Name it “Coastal website” and paste the connector address.</li>
                <li>Set authentication to No authentication and create it.</li>
                <li>In a new chat, pick it from the tools menu.</li>
              </ol>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            To check it works, ask: “List the projects on the Coastal website.” Treat the address like a password: anyone who has it can edit the website. If it gets out, set a new password here.
          </p>
        </Panel>
      </div>
    </>
  )
}
