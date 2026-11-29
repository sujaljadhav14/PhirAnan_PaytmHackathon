// Takes REAL screenshots of the running app for the deck (no mock-ups).
// Needs: `npm run dev` running on http://localhost:3000, the sample lane seeded, and
// seed-links.local.txt (from `npm run db:seed`, or /dev → Seed sample lane).
// Run:   node presentation/capture_screens.mjs
// It creates one test customer (phone 9000000401, flagged by name "Demo") to show the
// customer screens, and deletes it again at the end through DATABASE_URL_SESSION.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'
import postgres from 'postgres'
import 'dotenv/config'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..')
const OUT = path.join(HERE, 'screens')
const BASE = process.env.CAPTURE_BASE || 'http://localhost:3000'
const BROWSER =
  process.env.CAPTURE_BROWSER ||
  ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p))
const TEST_PHONE = '9000000401'
const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const DESKTOP = { width: 1366, height: 768, deviceScaleFactor: 1.5 }

const links = fs.readFileSync(path.join(ROOT, 'seed-links.local.txt'), 'utf8')
const sharma = /^\s+(\w{6})\s+Sharma Tea Stall\s+dashboard: \S+#(\S+)/m.exec(links)
if (!sharma) throw new Error('Sharma Tea Stall not found in seed-links.local.txt: seed the sample lane first')
const [, CODE, MERCHANT_TOKEN] = sharma

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
fs.mkdirSync(OUT, { recursive: true })

const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
async function page(viewport) {
  const p = await browser.newPage()
  await p.setViewport(viewport)
  return p
}
async function shot(p, name) {
  await p.screenshot({ path: path.join(OUT, name) })
  console.log('saved', name)
}
async function clickText(p, text) {
  await p.evaluate((t) => {
    const el = [...document.querySelectorAll('button, a, [role=checkbox]')].find((e) => e.textContent.trim().startsWith(t) || e.getAttribute('aria-label')?.startsWith(t))
    if (!el) throw new Error('not found: ' + t)
    el.click()
  }, text)
}

try {
  // Customer: join page, then stamped
  const c = await page(PHONE)
  await c.goto(`${BASE}/j/${CODE}`, { waitUntil: 'networkidle0' })
  await c.waitForSelector('#phone-input')
  await shot(c, 'c1_join.png')
  await c.type('#phone-input', TEST_PHONE)
  await c.type('#name-input', 'Demo')
  await clickText(c, 'हिन्दी')
  await clickText(c, 'Send me offers')
  await sleep(300)
  await clickText(c, 'Get my stamp')
  await c.waitForFunction(() => document.body.innerText.includes('You are now a regular'), { timeout: 30000 })
  await sleep(800)
  await shot(c, 'c2_stamped.png')

  // Customer: lane passport (real MapLibre map if WebGL works, else the drawn map)
  await c.goto(`${BASE}/lane`, { waitUntil: 'networkidle0' })
  await c.waitForFunction(() => document.body.innerText.includes("WEEK'S QUEST") || document.body.innerText.includes('QUEST'), { timeout: 30000 })
  await sleep(9000)
  await shot(c, 'c3_lane.png')

  // Merchant: open the sample shop on this browser
  const m = await page(PHONE)
  await m.goto(`${BASE}/merchant/enter#${MERCHANT_TOKEN}`, { waitUntil: 'networkidle0' })
  await m.waitForFunction(() => location.pathname === '/merchant' && document.body.innerText.includes('Stamps today'), { timeout: 30000 })
  await sleep(1500)
  await shot(m, 'm1_today.png')

  // Merchant: a fresh plan (server default mode: single AI step when an LLM key is set)
  await m.goto(`${BASE}/merchant/plan`, { waitUntil: 'networkidle0' })
  await m.waitForFunction(() => /Make (today's|a new) plan/.test(document.body.innerText), { timeout: 30000 })
  await clickText(m, 'Make')
  await m.waitForFunction(() => document.body.innerText.includes('Made by:') && document.body.innerText.includes('Send on WhatsApp'), { timeout: 90000 })
  await sleep(1500)
  await shot(m, 'm2_plan.png')
  await m.setViewport({ ...PHONE, height: 1600 })
  await sleep(500)
  await shot(m, 'm2_plan_long.png')

  await m.setViewport(PHONE)
  await m.goto(`${BASE}/merchant/scoreboard`, { waitUntil: 'networkidle0' })
  await m.waitForFunction(() => document.body.innerText.includes('Scoreboard') && /\d/.test(document.body.innerText), { timeout: 30000 })
  await sleep(800)
  await shot(m, 'm3_scoreboard.png')

  // Desktop: dashboard and projector view
  await m.setViewport(DESKTOP)
  await m.goto(`${BASE}/merchant`, { waitUntil: 'networkidle0' })
  await m.waitForFunction(() => document.body.innerText.includes('Stamps today'), { timeout: 30000 })
  await sleep(1500)
  await shot(m, 'd1_dashboard.png')
  await m.goto(`${BASE}/merchant/qr`, { waitUntil: 'networkidle0' })
  await m.waitForFunction(() => document.body.innerText.includes('today'), { timeout: 30000 })
  await sleep(2000)
  await shot(m, 'd2_projector.png')

  // Landing (desktop)
  const l = await page(DESKTOP)
  await l.goto(`${BASE}/`, { waitUntil: 'networkidle0' })
  await sleep(800)
  await shot(l, 'd0_landing.png')
} finally {
  await browser.close()
  // Remove the test customer (and its stamps and consent, by cascade).
  if (process.env.DATABASE_URL_SESSION) {
    const sql = postgres(process.env.DATABASE_URL_SESSION, { prepare: false, max: 1, onnotice: () => {} })
    const r = await sql`delete from customers where phone = ${'91' + TEST_PHONE} and is_sample = false returning id`
    console.log('removed test customer:', r.length)
    await sql.end()
  }
}
