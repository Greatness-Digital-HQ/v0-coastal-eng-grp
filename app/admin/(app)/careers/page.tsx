import type { Metadata } from "next"
import { asc } from "drizzle-orm"
import { ArrowDown, ArrowUp } from "lucide-react"
import { db, schema } from "@/db"
import type { JobOpening } from "@/db/schema"
import { requireUser } from "@/lib/auth"
import { DIVISION_LABELS } from "@/lib/taxonomy"
import { cn } from "@/lib/utils"
import { controlCls } from "../control"
import { Button } from "@/components/ui/button"
import { ConfirmAction } from "../confirm"
import { DeletedItems } from "../deleted-items"
import { SortableList } from "../sortable"
import { ViewLink } from "../view-link"
import { Empty, PageHeader, Panel, StatusPill } from "../ui"
import { addRole, deleteRole, moveRole, restoreRole, toggleRole, updateRole } from "./actions"

export const metadata: Metadata = { title: "Careers" }

const TYPES = ["Full-time", "Part-time", "Seasonal", "Contract", "Internship"]
const input = cn(controlCls, "h-9 w-full")

function RoleFields({ r }: { r?: JobOpening }) {
  return (
    <>
      <input name="title" required maxLength={120} defaultValue={r?.title} placeholder="Job title" aria-label="Job title" className={input} />
      <select name="division" defaultValue={r?.division ?? ""} aria-label="Division" className={input}>
        <option value="">Division…</option>
        {[...new Set([...DIVISION_LABELS, ...(r?.division ? [r.division] : [])])].map((d) => (
          <option key={d}>{d}</option>
        ))}
      </select>
      <input name="location" maxLength={80} defaultValue={r?.location} placeholder="Location" aria-label="Location" className={input} />
      <select name="type" defaultValue={r?.type ?? "Full-time"} aria-label="Type" className={input}>
        <option value="">Not listed</option>
        {[...new Set([...TYPES, ...(r?.type ? [r.type] : [])])].map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      <input name="url" type="url" maxLength={500} defaultValue={r?.url} placeholder="Link to this job's posting (https://…)" aria-label="Link to this job's posting" className={cn(input, "sm:col-span-full")} />
      <textarea name="description" rows={2} maxLength={600} defaultValue={r?.description} placeholder="Short description (optional)" aria-label="Short description" className={cn(controlCls, "w-full py-2 sm:col-span-full")} />
    </>
  )
}

export default async function CareersPage() {
  await requireUser()
  const roles = await db().select().from(schema.jobOpenings).orderBy(asc(schema.jobOpenings.sortOrder))

  return (
    <>
      <PageHeader
        title="Careers"
        description="The open positions on /careers. Each one links to its own job posting; without a link it opens the full job board."
        actions={<ViewLink href="/careers" label="View page" />}
      />
      <Panel title="Add an open role" className="mb-6">
        <form action={addRole} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr]">
          <RoleFields />
          <Button type="submit" className="justify-self-start">Add role</Button>
        </form>
      </Panel>

      {roles.length === 0 ? (
        <Empty>No open roles. The Careers page says there are no open positions right now.</Empty>
      ) : (
        <SortableList
          entity="job"
          className="space-y-3"
          itemClassName="rounded-xl border bg-white"
          items={roles.map((r, i) => ({
            id: r.id,
            content: (
              <div className="flex items-start gap-3 p-4 md:pl-1">
                <div className="flex flex-col pt-1">
                  {(["up", "down"] as const).map((dir) => (
                    <form key={dir} action={moveRole}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="dir" value={dir} />
                      <button
                        type="submit"
                        aria-label={`Move ${dir}`}
                        disabled={dir === "up" ? i === 0 : i === roles.length - 1}
                        className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:invisible"
                      >
                        {dir === "up" ? <ArrowUp className="size-4" /> : <ArrowDown className="size-4" />}
                      </button>
                    </form>
                  ))}
                </div>
                <form key={r.updatedAt.toISOString()} action={updateRole} className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr]">
                  <input type="hidden" name="id" value={r.id} />
                  <RoleFields r={r} />
                  <Button type="submit" variant="outline" className="justify-self-start">
                    Save
                  </Button>
                </form>
                <div className="flex shrink-0 flex-col items-end gap-2 pt-1 text-sm">
                  <StatusPill status={r.status} />
                  <form action={toggleRole}>
                    <input type="hidden" name="id" value={r.id} />
                    <button type="submit" className="text-sky-700 hover:underline">
                      {r.status === "published" ? "Hide" : "Show"}
                    </button>
                  </form>
                  <ConfirmAction
                    action={deleteRole}
                    fields={{ id: r.id }}
                    title="Delete this open role?"
                    description={`“${r.title}” will be removed from the Careers page. To take it down for a while instead, use Hide.`}
                    confirmLabel="Delete role"
                  >
                    Delete
                  </ConfirmAction>
                </div>
              </div>
            ),
          }))}
        />
      )}
      <DeletedItems entity="job" table={schema.jobOpenings} restore={restoreRole} titleKey="title" />
    </>
  )
}
