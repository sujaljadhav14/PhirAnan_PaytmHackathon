// Builds presentation/index.html from deck_template.html with the real app screenshots
// embedded, so the deck is one file that opens offline on any laptop.
// Screenshots come from presentation/capture_screens.mjs (real app output).
// Usage: node presentation/build_deck.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = path.join(HERE, 'screens')

// placeholder -> screenshot file
const IMAGES = {
  '{{IMG_STAMPED}}': 'c2_stamped.png',
  '{{IMG_PLAN}}': 'm2_plan.png',
  '{{IMG_PROJECTOR}}': 'd2_projector.png',
}

let html = fs.readFileSync(path.join(HERE, 'deck_template.html'), 'utf8')
for (const [key, file] of Object.entries(IMAGES)) {
  const data = fs.readFileSync(path.join(SHOTS, file)).toString('base64')
  html = html.split(key).join(`data:image/png;base64,${data}`)
}
// drop the "this is the template" warning from the built deck
const start = html.indexOf('<!-- TEMPLATE-WARNING')
if (start !== -1) {
  const end = html.indexOf('</script>', start) + '</script>\n'.length
  html = html.slice(0, start) + html.slice(end)
}
const out = path.join(HERE, 'index.html')
fs.writeFileSync(out, html, 'utf8')
console.log(`wrote ${out} (${Math.round(fs.statSync(out).size / 1024)} KB)`)
