// Inline SVGs in blog posts. An SVG loaded through <img> can't see the page's theme, so the diagrams (drawn in near-black
// ink on a transparent background) were unreadable in dark mode. Inlined, the ink is `currentColor`, which site.css
// sets to the theme's text colour.
import fs from "node:fs/promises"
import path from "node:path"
import posthtml from "posthtml"

// The ink the diagrams were exported with (near-black, whatever the exporter's rounding).
const INK = /rgb\(9(?:\.\d+)?%, 8(?:\.\d+)?%, 5(?:\.\d+)?%\)/g

// The SVG's file name in an image's src: a plain path, or in the dev server the on-demand URL ("/.11ty/image/?src=...").
const svgName = (src) => decodeURIComponent(src ?? "").match(/([^/]+\.svg)(?:[&?#]|$)/)?.[1]

const escapeAttr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;")

/** The SVG's markup, ready to sit in a page: themed ink, ids unique to this file, no XML prolog. */
function inline(svg, prefix, alt) {
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
  let out = svg.replace(/<\?xml[^>]*\?>\s*/, "").replace(INK, "currentColor")
  for (const id of ids) {
    out = out
      .replaceAll(`id="${id}"`, `id="${prefix}${id}"`)
      .replaceAll(`url(#${id})`, `url(#${prefix}${id})`)
      .replaceAll(`href="#${id}"`, `href="#${prefix}${id}"`)
  }
  return out.replace("<svg ", `<svg class="inline-svg" role="img" aria-label="${escapeAttr(alt)}" `)
}

/**
 * @param {import("@11ty/eleventy").UserConfig} eleventyConfig
 */
export default function (eleventyConfig) {
  // Registered after the photo transform, which may already have wrapped the image in its lightbox link.
  eleventyConfig.addTransform("inline-svg", async function (content) {
    const { inputPath, outputPath } = this.page
    if (!outputPath?.endsWith(".html") || !inputPath?.includes("/blog/") || !/\.svg/.test(content)) return content
    const { html } = await posthtml([
      async (tree) => {
        const images = []
        tree.walk((node) => {
          if (node.tag === "img" && svgName(node.attrs?.src)) images.push(node)
          return node
        })
        const svgs = new Map()
        for (const [n, node] of images.entries()) {
          const file = path.join(path.dirname(inputPath), svgName(node.attrs.src))
          const svg = await fs.readFile(file, "utf8").catch(() => null)
          if (svg) svgs.set(node, inline(svg, `svg${n}-`, node.attrs.alt ?? ""))
        }
        tree.walk((node) => (svgs.has(node) ? { tag: false, content: [svgs.get(node)] } : node))
      }
    ]).process(content)
    return html
  })
}
