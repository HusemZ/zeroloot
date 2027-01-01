import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANGUAGES, MESSAGES, pickLanguage, translator } from '../extension/lib/i18n.js';

test('every language has the same keys and placeholders', () => {
  const shape = (messages) => Object.entries(messages)
    .map(([key, text]) => `${key}:${(text.match(/\{\d\}/g) ?? []).sort()}`).sort();
  for (const code of Object.keys(LANGUAGES)) assert.deepEqual(shape(MESSAGES[code]), shape(MESSAGES.en));
});

test('browser language is used when supported, otherwise English', () => {
  assert.equal(pickLanguage('tr-TR'), 'tr');
  assert.equal(pickLanguage('en-GB'), 'en');
  assert.equal(pickLanguage('pt-BR'), 'pt');
  assert.equal(pickLanguage('sv'), 'en');
});

test('every reason a store reports has a text', () => {
  for (const file of ['steam', 'epic', 'gog']) {
    const source = readFileSync(new URL(`../extension/lib/${file}.js`, import.meta.url), 'utf8');
    for (const [, expression] of source.matchAll(/reason: ([^,}\n]+)/g)) {
      for (const [, key] of expression.matchAll(/'(\w+)'/g)) assert.ok(MESSAGES.en[key], key);
    }
  }
  assert.equal(translator('tr')('steamUnconfirmed', 500), 'Steam eklemeyi onaylamadı (HTTP 500)');
});
