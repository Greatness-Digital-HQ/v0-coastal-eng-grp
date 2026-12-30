import { randomBytes } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { SITE } from "@/app/seo"

/**
 * Transactional email: Mailgun in production, a local file outbox in
 * development (never on Vercel), or off. Same setup as our review tool.
 *
 *   MAIL_TRANSPORT   mailgun | file | off   (default: mailgun when MAILGUN_* are set, else file locally, off on Vercel)
 *   MAILGUN_API_KEY, MAILGUN_DOMAIN, MAILGUN_REGION (us | eu), MAILGUN_TEST_MODE=1
 *   MAIL_FROM        e.g. "Coastal Engineering Group <website@mg.example.com>"
 *   MAIL_FILE_DIR    where the file transport writes (default .mail)
 */
export interface MailMessage {
  to: string[]
  subject: string
  text: string
  html: string
  replyTo?: string
}

export type MailResult = { ok: true; id: string | null } | { ok: false; error: string; skipped?: boolean }

export type Transport = "mailgun" | "file" | "off"

export function mailTransport(): Transport {
  const onVercel = Boolean(process.env.VERCEL)
  const configured = process.env.MAIL_TRANSPORT as Transport | undefined
  if (configured === "file") return onVercel ? "off" : "file"
  if (configured === "mailgun" || configured === "off") return configured
  if (process.env.MAILGUN_API_KEY && process.env.MAILGUN_DOMAIN) return "mailgun"
  return onVercel ? "off" : "file"
}

export async function sendMail(msg: MailMessage): Promise<MailResult> {
  const transport = mailTransport()
  if (msg.to.length === 0) return { ok: false, error: "no recipients", skipped: true }
  if (transport === "off") return { ok: false, error: "email is not set up yet (MAILGUN_* missing)", skipped: true }
  if (transport === "file") return writeToFile(msg)
  return sendWithMailgun(msg)
}

async function sendWithMailgun(msg: MailMessage): Promise<MailResult> {
  const key = process.env.MAILGUN_API_KEY
  const domain = process.env.MAILGUN_DOMAIN
  const from = process.env.MAIL_FROM
  if (!key || !domain || !from) return { ok: false, error: "MAILGUN_API_KEY, MAILGUN_DOMAIN and MAIL_FROM must be set" }
  const base = process.env.MAILGUN_REGION === "eu" ? "https://api.eu.mailgun.net" : "https://api.mailgun.net"
  const form = new URLSearchParams({ from, to: msg.to.join(", "), subject: msg.subject, text: msg.text, html: msg.html })
  if (msg.replyTo) form.set("h:Reply-To", msg.replyTo)
  if (process.env.MAILGUN_TEST_MODE === "1") form.set("o:testmode", "yes")
  try {
    const res = await fetch(`${base}/v3/${encodeURIComponent(domain)}/messages`, {
      method: "POST",
      headers: { authorization: `Basic ${Buffer.from(`api:${key}`).toString("base64")}` },
      body: form,
      signal: AbortSignal.timeout(10_000),
    })
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string }
    if (!res.ok) return { ok: false, error: `Mailgun ${res.status}: ${body.message ?? res.statusText}`.slice(0, 500) }
    return { ok: true, id: body.id ?? null }
  } catch (e) {
    return { ok: false, error: `Mailgun request failed: ${(e as Error).message}`.slice(0, 500) }
  }
}

async function writeToFile(msg: MailMessage): Promise<MailResult> {
  const dir = process.env.MAIL_FILE_DIR || path.join(process.cwd(), ".mail")
  await mkdir(dir, { recursive: true })
  const name = `${new Date().toISOString().replace(/[:.]/g, "-")}-${randomBytes(3).toString("hex")}.json`
  await writeFile(path.join(dir, name), JSON.stringify({ from: process.env.MAIL_FROM ?? "(MAIL_FROM unset)", ...msg }, null, 2))
  return { ok: true, id: `file:${name}` }
}

/** Escapes text for the HTML half of an email. */
export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
}

const FONT = "font-family:Inter,'Helvetica Neue',Helvetica,Arial,sans-serif"

export type EmailButton = { href: string; label: string }

/**
 * The branded frame around every email the site sends: logo, navy heading
 * band, body, footer. Tables and inline styles only, because Outlook and Gmail
 * ignore most other CSS. `body` is HTML: escape anything a person typed.
 */
export function emailShell({ eyebrow, heading, sub, preheader, body, footer }: { eyebrow?: string; heading: string; sub?: string; preheader?: string; body: string; footer?: string }): string {
  const row = (html: string, style: string, bg = "#ffffff") => `<tr><td bgcolor="${bg}" style="${style};background-color:${bg};${FONT}">${html}</td></tr>`
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background-color:#e9eef4">
${preheader ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${esc(preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#e9eef4" style="background-color:#e9eef4"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border-collapse:collapse">
${row(`<a href="${SITE}" style="text-decoration:none"><img src="${SITE}/assets/logo-email.png" width="218" height="72" alt="Coastal Engineering Group" style="display:block;border:0;width:218px;height:auto;color:#13386a;font-size:18px;font-weight:700"></a>`, "padding:18px 28px 16px 24px")}
${row(
    `${eyebrow ? `<p style="margin:0 0 10px;font-size:12px;line-height:16px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#7fb2ea">${esc(eyebrow)}</p>` : ""}<h1 style="margin:0;font-size:27px;line-height:34px;font-weight:800;color:#ffffff">${esc(heading)}</h1>${sub ? `<p style="margin:8px 0 0;font-size:15px;line-height:22px;color:#c3d3e4">${esc(sub)}</p>` : ""}`,
    "padding:30px 32px 32px;border-top:4px solid #0a5cc0",
    "#0b1929",
  )}
${row(body, "padding:30px 32px 32px;font-size:15px;line-height:23px;color:#1f2a37")}
${row(footer ?? `<a href="${SITE}" style="color:#5a6473;text-decoration:none">Coastal Engineering Group</a>`, "padding:18px 32px 20px;border-top:1px solid #dbe2ea;font-size:12px;line-height:18px;color:#5a6473", "#f5f8fb")}
</table></td></tr></table></body></html>`
}

/** A label/value table; values may be links. Every value is escaped here. */
export function emailRows(rows: { label: string; value: string; href?: string }[]): string {
  if (!rows.length) return ""
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:0 0 24px">${rows
    .map(
      ({ label, value, href }) =>
        `<tr><td width="84" valign="top" style="padding:11px 12px 11px 0;border-bottom:1px solid #e3e9f0;${FONT};font-size:13px;line-height:22px;color:#5a6473">${esc(label)}</td><td valign="top" style="padding:11px 0;border-bottom:1px solid #e3e9f0;${FONT};font-size:15px;line-height:22px;font-weight:600;color:#0b1929;word-break:break-word">${href ? `<a href="${esc(href)}" style="color:#0a5cc0;text-decoration:none">${esc(value)}</a>` : esc(value).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}</table>`
}

export function emailButtons(buttons: EmailButton[]): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${buttons
    .map(({ href, label }, i) => {
      const [bg, fg] = i === 0 ? ["#0a5cc0", "#ffffff"] : ["#ffffff", "#13386a"]
      return `<td bgcolor="${bg}" style="background-color:${bg};border:1px solid ${i === 0 ? bg : "#b6c2d0"}"><a href="${esc(href)}" style="display:inline-block;padding:13px 22px;${FONT};font-size:15px;line-height:20px;font-weight:700;color:${fg};text-decoration:none">${esc(label)}</a></td>${i < buttons.length - 1 ? '<td width="12" style="font-size:0">&nbsp;</td>' : ""}`
    })
    .join("")}</tr></table>`
}

/** A simple branded email: heading, paragraphs, optional label/value rows and button. */
export function emailHtml(heading: string, paragraphs: string[], rows: [string, string][] = [], button?: EmailButton): string {
  const p = paragraphs.map((t) => `<p style="margin:0 0 16px">${esc(t).replace(/\n/g, "<br>")}</p>`).join("")
  return emailShell({ heading, body: `${p}${emailRows(rows.map(([label, value]) => ({ label, value })))}${button ? emailButtons([button]) : ""}` })
}
