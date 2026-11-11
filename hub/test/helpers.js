// Mounts the real app in jsdom. The app is bundled with esbuild (already a Vite dependency) into one script,
// then run in a jsdom window with a localStorage the test controls. No browser, no dev server.
import { build } from 'esbuild'
import { JSDOM, VirtualConsole } from 'jsdom'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
let bundle

async function getBundle() {
  bundle ??= (await build({
    entryPoints: [`${root}src/main.jsx`],
    bundle: true, write: false, format: 'iife', platform: 'browser', logLevel: 'silent',
    jsx: 'automatic', loader: { '.css': 'empty', '.jsx': 'jsx' },
    define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' },
  })).outputFiles[0].text
  return bundle
}

const tick = (ms = 30) => new Promise(r => setTimeout(r, ms))

export async function mount({ data, prefs } = {}) {
  const errors = []
  const virtualConsole = new VirtualConsole()
  virtualConsole.on('jsdomError', e => errors.push(e.stack || e.message))
  virtualConsole.on('error', (...a) => errors.push(a.join(' ')))
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole })
  const { window } = dom
  window.Element.prototype.scrollTo = function () {} // not implemented in jsdom
  if (data) window.localStorage.setItem('document-hub-react-data', JSON.stringify(data))
  if (prefs) window.localStorage.setItem('document-hub-react-prefs', JSON.stringify(prefs))
  window.eval(await getBundle())
  await tick()
  const doc = window.document
  const click = async el => { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); await tick() }
  const byText = (selector, text) => [...doc.querySelectorAll(selector)].find(e => e.textContent.includes(text))
  const type = async (el, value) => {
    const proto = Object.getPrototypeOf(el)
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value)
    el.dispatchEvent(new window.Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
    await tick()
  }
  return { dom, window, doc, errors, click, byText, type, tick, close: () => window.close() }
}
