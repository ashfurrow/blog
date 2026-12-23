// Themed SVGs in blog posts. An SVG loaded through <img> can't see the page's theme, so the diagrams (drawn in black ink
// on a transparent background) were unreadable in dark mode. Instead each one is drawn with <use>, which (unlike <img>)
// lets the page's CSS reach the file: the ink is `currentColor`, and site.css sets `color` on the <svg> that uses it.
//
// The SVG files stay as they were exported. For each one the build writes a copy beside it, `name.themed.svg`, with the
// ink swapped for currentColor and the drawing wrapped in <g id="root"> (what <use> points at), and replaces the <img>.
import fs from "node:fs/promises"
import path from "node:path"
import posthtml from "posthtml"

// The ink the diagrams were exported with: near-black (the exporter's rounding varies), or plain black (minifiers shorten
// it to #000).
const INK = /rgb\(9(?:\.\d+)?%, 8(?:\.\d+)?%, 5(?:\.\d+)?%\)|#000(?:000)?(?![0-9a-f])/gi

// The SVG's file name in an image's src: a plain path, or in the dev server the on-demand URL ("/.11ty/image/?src=...").
const svgName = (src) => decodeURIComponent(src ?? "").match(/([^/]+\.svg)(?:[&?#]|$)/)?.[1]

const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;")

/** The SVG with its ink as currentColor and its drawing wrapped in <g id="root">. */
// A <use>d element inherits from the <use>, not from the <svg> it was drawn in, so any font-* set on the root <svg>
// would be lost (the labels would fall back to the blog's body font). Carry them over to the group, and the fill too. With
// no fill set, shapes default to black, and minifiers drop a black fill for that reason, so default to the ink instead.
const rootAttrs = (svg) => {
  const attrs = svg.match(/<svg[^>]*>/)?.[0].match(/\s(?:font-[a-z-]+|fill)="[^"]*"/g) ?? []
  return (attrs.some((attr) => attr.trim().startsWith("fill=")) ? attrs : [...attrs, ' fill="currentColor"']).join("")
}

const themed = (svg) => {
  const inked = svg.replace(INK, "currentColor")
  return inked.replace(/(<svg[^>]*>)/, `$1<g id="root"${rootAttrs(inked)}>`).replace(/<\/svg>\s*$/, "</g></svg>")
}

/**
 * @param {import("@11ty/eleventy").UserConfig} eleventyConfig
 */
export default function (eleventyConfig) {
  // Registered after the photo transform, which may already have wrapped the image in its lightbox link.
  eleventyConfig.addTransform("themed-svg", async function (content) {
    const { inputPath, outputPath, url } = this.page
    if (!outputPath?.endsWith(".html") || !inputPath?.includes("/blog/") || !/\.svg/.test(content)) return content
    const { html } = await posthtml([
      async (tree) => {
        const images = []
        tree.walk((node) => {
          if (node.tag === "img" && svgName(node.attrs?.src)) images.push(node)
          return node
        })
        const replacements = new Map()
        for (const node of images) {
          const name = svgName(node.attrs.src)
          const svg = await fs.readFile(path.join(path.dirname(inputPath), name), "utf8").catch(() => null)
          const viewBox = svg?.match(/<svg[^>]*\sviewBox="([^"]+)"/)?.[1]
          if (!viewBox) continue
          const copy = name.replace(/\.svg$/, ".themed.svg")
          await fs.mkdir(path.dirname(outputPath), { recursive: true })
          await fs.writeFile(path.join(path.dirname(outputPath), copy), themed(svg))
          // The <img> carries the size the blog's image transform worked out; the <svg> takes it over.
          const { width, height, alt = "" } = node.attrs
          const size = width && height ? ` width="${width}" height="${height}"` : ""
          replacements.set(
            node,
            `<svg class="themed-svg" viewBox="${viewBox}"${size} role="img" aria-label="${escapeAttr(alt)}"><use href="${url}${copy}#root"/></svg>`
          )
        }
        tree.walk((node) => (replacements.has(node) ? { tag: false, content: [replacements.get(node)] } : node))
      }
    ]).process(content)
    return html
  })
}
