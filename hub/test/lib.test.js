import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { STUDIO, TEAM } from '@kato8/core'
import { codeFor, fileName, ownerName, ownerOptions, safeHref, seedDocs, slug, timeAgo } from '../src/lib.js'

const docs = JSON.parse(readFileSync(new URL('../data/docs.json', import.meta.url), 'utf8'))
const tax = JSON.parse(readFileSync(new URL('../data/taxonomy.json', import.meta.url), 'utf8'))

test('slug builds a Title-Case, ASCII, 48-character-or-less file fragment', () => {
  assert.equal(slug('boss arena layout notes'), 'Boss-Arena-Layout-Notes')
  assert.equal(slug('Café & Résumé: v2!'), 'Cafe-And-Resume-V2')
  assert.equal(slug('   '), 'Untitled')
  assert.equal(slug(null), 'Untitled')
  assert.ok(slug('word '.repeat(40)).length <= 48)
  assert.ok(!slug('word '.repeat(40)).endsWith('-'))
})

test('fileName is GAME_DEPT_TYPE_Name_vNN, with the version clamped to at least 01', () => {
  const doc = { game: 'Last Light', department: 'Design', category: 'Reference', title: 'Game Design Document', shortName: 'GDD', version: 5 }
  assert.equal(fileName(doc, tax), 'LL_DSGN_REF_GDD_v05')
  assert.equal(fileName({ ...doc, version: 0 }, tax), 'LL_DSGN_REF_GDD_v01')
  assert.equal(fileName({ ...doc, version: 'x' }, tax), 'LL_DSGN_REF_GDD_v01')
  assert.equal(fileName({ ...doc, shortName: '' }, tax), 'LL_DSGN_REF_Game-Design-Document_v05')
  assert.equal(codeFor(tax, 'games', 'No Such Game'), 'XX')
})

test('timeAgo reads naturally', () => {
  const now = Date.now()
  assert.equal(timeAgo(null), '—')
  assert.equal(timeAgo(now - 5e3), 'just now')
  assert.equal(timeAgo(now - 5 * 60e3), '5m ago')
  assert.equal(timeAgo(now - 3 * 3600e3), '3h ago')
  assert.equal(timeAgo(now - 2 * 864e5), '2d ago')
})

test('safeHref allows only http and https', () => {
  assert.equal(safeHref('https://example.com/a'), 'https://example.com/a')
  assert.equal(safeHref(' http://example.com '), 'http://example.com')
  for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,<script>', 'vbscript:x', '//evil.example', '', null, undefined]) {
    assert.equal(safeHref(bad), undefined, String(bad))
  }
})

test('owners resolve to roster names; unknown ids are shown as typed; the list covers the roster', () => {
  assert.equal(ownerName('ceo'), 'Terry Teng')
  assert.equal(ownerName('des-001'), 'Idris Calloway')
  assert.equal(ownerName('someone-new'), 'someone-new')
  assert.equal(ownerName(null), '')
  assert.equal(ownerOptions().length, TEAM.length)
})

test('seedDocs turns ages into timestamps relative to now', () => {
  const now = Date.UTC(2026, 10, 11)
  const [first] = seedDocs([{ id: 'a', title: 'T', createdDaysAgo: 10, updatedDaysAgo: 2 }], now)
  assert.equal(first.createdAt, now - 10 * 864e5)
  assert.equal(first.updatedAt, now - 2 * 864e5)
  assert.equal(first._id, 'a')
  assert.ok(!('createdDaysAgo' in first) && !('updatedDaysAgo' in first))
})

test('the seed library is internally consistent and uses the suite roster and projects', () => {
  const names = key => new Set(tax[key].map(e => e.name))
  assert.deepEqual(tax.games.map(g => g.name), ['Studio', ...STUDIO.projects], 'titles come from the studio definition')
  for (const key of ['games', 'departments', 'categories']) {
    assert.equal(new Set(tax[key].map(e => e.code)).size, tax[key].length, `${key} codes are unique`)
  }
  const ids = new Set(), files = new Set(), roster = new Set(TEAM.map(m => m.id))
  for (const d of docs) {
    assert.ok(!ids.has(d.id), `${d.id} is unique`); ids.add(d.id)
    assert.ok(names('games').has(d.game), `${d.id} game`)
    assert.ok(names('departments').has(d.department), `${d.id} department`)
    assert.ok(names('categories').has(d.category), `${d.id} category`)
    assert.ok(['Draft', 'In review', 'Approved', 'Archived'].includes(d.status), `${d.id} status`)
    assert.ok(roster.has(d.ownerId), `${d.id} owner ${d.ownerId} is on the roster`)
    assert.equal(d.link, '', 'seed documents carry no links')
    const f = fileName(d, tax)
    assert.ok(!files.has(f), `${f} is unique`); files.add(f)
    assert.ok(d.updatedDaysAgo <= d.createdDaysAgo, `${d.id} was not updated before it was created`)
  }
  assert.equal(docs.filter(d => d.status === 'Archived').length, 1)
  assert.ok(docs.some(d => d.pinned))
})
