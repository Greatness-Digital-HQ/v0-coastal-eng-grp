import { randomInt } from "node:crypto"
import { and, eq, isNull } from "drizzle-orm"
import { db, schema } from "@/db"
import type { Inquiry } from "@/db/schema"
import { emailButtons, emailRows, emailShell, esc, sendMail } from "./mail"

// The 7 "What can we help with?" answers on the Contact page (bid-app.jsx).
// The Site info page routes each one to its own people.
export const INQUIRY_TYPES = [
  "Project opportunity",
  "Prime contractor / teaming inquiry",
  "Engineering or inspection need",
  "Emergency marine or underwater response",
  "Vendor / subcontractor inquiry",
  "Employment",
  "Media / general question",
] as const

// The capability cards on step 1 of the Contact page form (bid-app.jsx PROJECT_TYPES).
const PROJECT_TYPE_LABELS: Record<string, string> = {
  diving: "Commercial Diving",
  engineering: "Marine Engineering",
  construction: "Marine Construction",
  dredging: "Dredging",
  inspections: "Underwater Inspections",
  "marine-services": "Marine Services",
  federal: "Federal Contract",
}

export type Routing = { default: string[]; byType: Record<string, string[]> }

export async function getRouting(): Promise<Routing> {
  const [row] = await db().select().from(schema.settings).where(eq(schema.settings.key, "routing"))
  const v = (row?.value ?? {}) as Partial<Routing>
  return { default: v.default ?? [], byType: v.byType ?? {} }
}

/** Who gets emailed: the type's own list, else the default list, else the dashboard owners. */
export async function recipientsFor(inquiryType: string): Promise<string[]> {
  const routing = await getRouting()
  const own = routing.byType[inquiryType] ?? []
  if (own.length) return own
  if (routing.default.length) return routing.default
  const owners = await db()
    .select({ email: schema.users.email })
    .from(schema.users)
    .where(and(eq(schema.users.role, "owner"), isNull(schema.users.disabledAt)))
  return owners.map((o) => o.email)
}

const REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // no 0/O or 1/I
export function newRef(): string {
  return Array.from({ length: 6 }, () => REF_CHARS[randomInt(REF_CHARS.length)]).join("")
}

export function inquiryRows(q: Inquiry): [string, string][] {
  const rows: [string, string][] = [
    ["Inquiry", q.inquiryType || "General (short form)"],
    ["Name", q.name],
    ["Title", q.title],
    ["Organization", q.org],
    ["Email", q.email],
    ["Phone", q.phone],
    ["Services", q.projectTypes.map((k) => PROJECT_TYPE_LABELS[k] ?? k).join(", ")],
    ["Market", q.market],
    ["State", q.state],
    ["Timeline", q.timeline],
    ["Found us via", q.referral],
    ["Details", q.description],
    ["Sent from", q.pageUrl],
  ]
  return rows.filter(([, v]) => v)
}

/** The team's notification: who wrote, how to reach them, and what they said. */
export function inquiryEmail(q: Inquiry, origin: string): { subject: string; text: string; html: string } {
  const who = q.org ? `${q.name} (${q.org})` : q.name
  const first = q.name.split(/\s+/)[0]
  const link = `${origin}/admin/inquiries/${q.id}`
  const subject = `New website message from ${who}`.replace(/\s+/g, " ")
  const received = q.createdAt.toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "long", timeStyle: "short" })
  const tel = q.phone.replace(/[^\d+]/g, "")
  const mailto = `mailto:${encodeURIComponent(q.email).replace("%40", "@")}?subject=${encodeURIComponent("Your message to Coastal Engineering Group")}`
  const all = inquiryRows(q)
  // The name is the heading and the message has its own box.
  const rows = all
    .filter(([label]) => !["Inquiry", "Name", "Details", "Sent from"].includes(label) || (label === "Inquiry" && q.inquiryType))
    .map(([label, value]) => ({ label, value, href: label === "Email" ? mailto : label === "Phone" && tel ? `tel:${tel}` : undefined }))
  rows.push({ label: "Received", value: `${received} ET`, href: undefined })

  const message = q.description
    ? `<p style="margin:0 0 10px;font-size:12px;line-height:16px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#13386a">Message</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px"><tr><td bgcolor="#f1f5fa" style="background-color:#f1f5fa;border-left:4px solid #0a5cc0;padding:18px 20px;font-family:Inter,'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:16px;line-height:25px;color:#0b1929;word-break:break-word">${esc(q.description).replace(/\r?\n/g, "<br>")}</td></tr></table>`
    : ""
  const buttons = [{ href: mailto, label: `Reply to ${first.slice(0, 24)}` }]
  if (tel) buttons.push({ href: `tel:${tel}`, label: `Call ${first.slice(0, 24)}` })

  return {
    subject,
    text: `${all.map(([k, v]) => `${k}: ${v}`).join("\n")}\nReceived: ${received} ET\nReference: ${q.ref}\n\nReply to this email to answer ${q.name} directly.\nOpen in the dashboard: ${link}`,
    html: emailShell({
      eyebrow: "New website message",
      heading: q.name,
      sub: q.org || undefined,
      preheader: q.description.slice(0, 140) || `New message from ${who}`,
      body: `${message}${emailRows(rows)}${emailButtons(buttons)}`,
      footer: `Replying to this email also goes straight to ${esc(q.name)}.<br>Reference ${esc(q.ref)}${q.pageUrl ? ` &middot; Sent from ${esc(q.pageUrl)}` : ""} &middot; <a href="${esc(link)}" style="color:#0a5cc0">Open in the dashboard</a>`,
    }),
  }
}

/**
 * Emails the routed team and records the outcome on the inquiry. The visitor
 * isn't emailed; they see their details on /contact/thank-you instead.
 */
export async function notifyInquiry(q: Inquiry, origin: string): Promise<void> {
  const to = await recipientsFor(q.inquiryType)
  const team = await sendMail({ to, replyTo: q.email, ...inquiryEmail(q, origin) })
  await db()
    .update(schema.inquiries)
    .set({ notifiedTo: team.ok ? to : [], emailError: team.ok ? null : team.error })
    .where(eq(schema.inquiries.id, q.id))
}
