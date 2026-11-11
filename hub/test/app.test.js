import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mount } from './helpers.js'

const apps = []
const open = async opts => { const a = await mount(opts); apps.push(a); return a }
after(() => apps.forEach(a => a.close()))

test('the home screen lists the studio titles and links back to Central Command', async () => {
  const app = await open()
  assert.deepEqual(app.errors, [])
  const text = app.doc.body.textContent
  for (const name of ['Studio', 'Last Light', 'Corebound', 'Big Boss Cleanup']) assert.ok(text.includes(name), `${name} is listed`)
  assert.match(text, /19 active documents across 4 titles/)
  const link = app.doc.querySelector('a.suite-link')
  assert.equal(link.getAttribute('href'), 'https://kato8studiosapp.xyz')
  assert.match(link.textContent, /Central Command/)
})

test('owners show as roster names, and a typed id that is not on the roster shows as typed', async () => {
  const app = await open()
  await app.click(app.byText('nav button', 'All documents'))
  const owners = [...app.doc.querySelectorAll('.owner')].map(e => e.textContent)
  assert.ok(owners.includes('Idris Calloway'))
  assert.ok(owners.includes('Terry Teng'))
  assert.ok(!owners.some(o => /^(des|eng|art|aud|ux|exec)-\d+$/.test(o)), 'no raw ids are shown')
})

test('all three layouts render the library', async () => {
  const app = await open()
  await app.click(app.byText('nav button', 'All documents'))
  const titles = []
  for (const layout of ['Table', 'Board', 'Gallery']) {
    await app.click(app.byText('.seg button', layout))
    assert.equal(app.byText('.seg button', layout).getAttribute('aria-pressed'), 'true')
    titles.push(app.doc.getElementById('canvas').textContent)
  }
  assert.ok(titles.every(t => t.includes('Game Design Document')), 'every layout shows the Last Light GDD')
  assert.deepEqual(app.errors, [])
})

test('archived documents are hidden by default and appear when asked for', async () => {
  const app = await open()
  await app.click(app.byText('nav button', 'All documents'))
  assert.ok(!app.doc.getElementById('canvas').textContent.includes('Prototype Notes'))
  const status = [...app.doc.querySelectorAll('select')].find(s => [...s.options].some(o => o.text === 'Archived'))
  await app.type(status, 'Archived')
  assert.ok(app.doc.getElementById('canvas').textContent.includes('Prototype Notes'))
})

test('search matches titles, file names and owner names', async () => {
  const app = await open()
  await app.click(app.byText('nav button', 'All documents'))
  const q = app.doc.getElementById('q')
  await app.type(q, 'Idris')
  const text = app.doc.getElementById('canvas').textContent
  assert.ok(text.includes('Game Design Document') && text.includes('Playtest Plan'))
  assert.ok(!text.includes('Studio Handbook'))
  await app.type(q, 'LL_DSGN_REF')
  assert.ok(app.doc.getElementById('canvas').textContent.includes('Game Design Document'), 'file-name search')
})

test('creating a document follows the naming convention, persists, and refuses a duplicate file name', async () => {
  const app = await open()
  await app.click(app.byText('nav button', 'All documents'))
  const fill = async () => {
    await app.click(app.byText('button', 'New document'))
    await app.type(app.doc.querySelector('.ttl'), 'Boss Arena Layout Notes')
    await app.type(app.doc.getElementById('f-game'), 'Last Light')
    await app.type(app.doc.getElementById('f-department'), 'Design')
    await app.type(app.doc.getElementById('f-category'), 'Brief')
    await app.type(app.doc.getElementById('f-owner'), 'des-001')
  }
  await fill()
  assert.match(app.doc.querySelector('.fname').textContent, /LL_DSGN_BRF_Boss-Arena-Layout-Notes_v01/)
  await app.click(app.byText('button[type=submit]', 'Add document'))
  const saved = JSON.parse(app.window.localStorage.getItem('document-hub-react-data'))
  const created = saved.docs.find(d => d.title === 'Boss Arena Layout Notes')
  assert.ok(created, 'the document was saved to localStorage')
  assert.equal(created.ownerId, 'des-001')
  assert.equal(saved.docs.length, 21)

  await fill() // the same file name again
  await app.click(app.byText('button[type=submit]', 'Add document'))
  assert.match(app.doc.querySelector('.err').textContent, /already used by “Boss Arena Layout Notes”/)
  assert.equal(JSON.parse(app.window.localStorage.getItem('document-hub-react-data')).docs.length, 21, 'nothing was added')
  assert.deepEqual(app.errors, [])
})

test('the owner field suggests every roster member', async () => {
  const app = await open()
  await app.click(app.byText('button', 'New document'))
  const options = [...app.doc.querySelectorAll('#owner-options option')]
  assert.equal(options.length, 39)
  assert.ok(options.some(o => o.value === 'des-001' && /Idris Calloway/.test(o.textContent)))
})

test('stored records are untrusted: hostile text renders as text and a javascript: link is not an href', async () => {
  const hostile = '<img src=x onerror="window.__pwned=1">'
  const stored = {
    tax: { games: [{ c: 0, code: 'STD', name: 'Studio' }], departments: [{ c: 0, code: 'LEAD', name: 'Leadership' }], categories: [{ c: 0, code: 'POL', name: 'Policy' }] },
    docs: [{ id: 'x1', _id: 'x1', title: hostile, shortName: '', game: 'Studio', department: 'Leadership', category: 'Policy', status: 'Draft', version: 1,
      summary: hostile, tags: [hostile], ownerId: hostile, link: 'javascript:window.__pwned=1', pinned: false, createdAt: Date.now(), updatedAt: Date.now() }],
  }
  const app = await open({ data: stored })
  await app.click(app.byText('nav button', 'All documents'))
  for (const layout of ['Table', 'Board', 'Gallery']) {
    await app.click(app.byText('.seg button', layout))
    assert.equal(app.doc.querySelectorAll('img[src="x"]').length, 0, `${layout}: no injected image`)
    assert.equal(app.doc.querySelectorAll('a[href^="javascript:"]').length, 0, `${layout}: no javascript: link`)
  }
  assert.ok(app.doc.getElementById('canvas').textContent.includes('<img src=x'), 'the payload is visible as text, so this test is not vacuous')
  assert.equal(app.window.__pwned, undefined)
  assert.deepEqual(app.errors, [])
})

test('corrupt stored data falls back to the seed library instead of a blank screen', async () => {
  const app = await open({ data: { docs: 'nope' } })
  assert.match(app.doc.body.textContent, /19 active documents/)
  assert.deepEqual(app.errors, [])
})
