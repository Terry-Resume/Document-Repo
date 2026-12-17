import { test } from 'node:test'
import assert from 'node:assert/strict'
import { read } from '../studio/index.js'
import { codeFor, fileName, ownerName, ownerOptions, safeHref, slug, timeAgo } from '../src/lib.js'

const tax = {
  games: [{ name: 'Ember Coast', code: 'EC' }],
  departments: [{ name: 'Design', code: 'DSGN' }],
  categories: [{ name: 'Reference', code: 'REF' }],
}

test('slug builds a Title-Case, ASCII, 48-character-or-less file fragment', () => {
  assert.equal(slug('boss arena layout notes'), 'Boss-Arena-Layout-Notes')
  assert.equal(slug('Café & Résumé: v2!'), 'Cafe-And-Resume-V2')
  assert.equal(slug('   '), 'Untitled')
  assert.equal(slug(null), 'Untitled')
  assert.ok(slug('word '.repeat(40)).length <= 48)
  assert.ok(!slug('word '.repeat(40)).endsWith('-'))
})

test('fileName is GAME_DEPT_TYPE_Name_vNN, with the version clamped to at least 01', () => {
  const doc = { game: 'Ember Coast', department: 'Design', category: 'Reference', title: 'Game Design Document', shortName: 'GDD', version: 5 }
  assert.equal(fileName(doc, tax), 'EC_DSGN_REF_GDD_v05')
  assert.equal(fileName({ ...doc, version: 0 }, tax), 'EC_DSGN_REF_GDD_v01')
  assert.equal(fileName({ ...doc, version: 'x' }, tax), 'EC_DSGN_REF_GDD_v01')
  assert.equal(fileName({ ...doc, shortName: '' }, tax), 'EC_DSGN_REF_Game-Design-Document_v05')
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
  assert.equal(ownerName('ceo'), 'Maren Sato')
  assert.equal(ownerName('des-001'), 'Idris Calloway')
  assert.equal(ownerName('someone-new'), 'someone-new')
  assert.equal(ownerName(null), '')
  assert.equal(ownerOptions().length, read('people').filter(p => p.status !== 'former').length)
})
