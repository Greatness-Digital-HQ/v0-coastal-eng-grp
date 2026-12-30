import fs from "node:fs"
import path from "node:path"
import vm from "node:vm"
import { SITE } from "@/app/seo"
import type { SiteContent } from "@/lib/content"
// Written by scripts/build-ceg.mjs before every build.
import manifest from "@/app/ceg-manifest.json"

// Draws a public/ceg page to HTML on the server, by running the same compiled
// scripts the browser runs against a minimal stand-in for `window`. Before
// this, pages were sent empty and drawn only by JavaScript.
//
// The scripts are our own build output, never user input. next.config.mjs
// lists the files read here in outputFileTracingIncludes so they are deployed
// with the server code.

const ROOT = process.cwd()
const COMPILED = manifest as Record<string, string>
const compiled = new Map<string, vm.Script>()

function script(file: string): vm.Script {
  let s = compiled.get(file)
  if (!s) {
    s = new vm.Script(fs.readFileSync(path.join(/* turbopackIgnore: true */ ROOT, file), "utf8"), { filename: file })
    compiled.set(file, s)
  }
  return s
}

type Options = { app: string; extraData?: string[]; serviceKey?: string; slug?: string; content: SiteContent | null }

/** The page's HTML, or undefined if it can't be drawn here; the browser then draws it alone, as before. */
export function renderCeg({ app, extraData = [], serviceKey, slug, content }: Options): string | undefined {
  // `next dev` compiles in the browser, so the compiled files may be out of date.
  if (process.env.NODE_ENV !== "production") return undefined
  try {
    let element: unknown
    const w: Record<string, unknown> = {
      console: { log() {}, warn() {}, error() {} },
      navigator: {},
      location: { origin: SITE, hash: "", pathname: "/", search: "" },
      document: {
        getElementById: (id: string) => (id === "ceg-content" ? (content && { textContent: JSON.stringify(content) }) : {}),
      },
      __CEG_SERVICE: serviceKey,
      __CEG_SLUG: slug,
      __CEG_NEWS_SLUG: slug,
    }
    w.window = w
    w.self = w
    const context = vm.createContext(w)
    const run = (file: string) => script(file).runInContext(context)

    run("public/vendor/react.js")
    run("lib/vendor/react-dom-server.js")
    // Each page script ends with ReactDOM.createRoot(...).render(<App />).
    w.ReactDOM = { createRoot: () => ({ render: (el: unknown) => { element = el } }) }
    for (const name of ["data", ...extraData, "themes", "components", "drydock-body", app]) {
      if (!COMPILED[name]) throw new Error(`no compiled build of ${name}`)
      run(`public${COMPILED[name]}`)
    }
    const server = w.ReactDOMServer as { renderToStaticMarkup(el: unknown): string }
    return server.renderToStaticMarkup(element)
  } catch (e) {
    console.error(`[ceg-render] ${app} was sent without its text:`, (e as Error).message)
    return undefined
  }
}
