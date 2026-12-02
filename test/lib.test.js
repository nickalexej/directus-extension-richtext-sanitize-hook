import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseConfig, sanitizePayload, stripChatGptAttributes } from '../src/lib.js';

test('stripChatGptAttributes removes ChatGPT data attributes from tags', () => {
	const input =
		'<p data-start="0" data-end="42" class="x">Hallo</p><ul data-is-last-node data-pm-slice=\'1 1 []\'><li data-section-id=abc>Eins</li></ul>';
	assert.equal(stripChatGptAttributes(input), '<p class="x">Hallo</p><ul><li>Eins</li></ul>');
});

test('stripChatGptAttributes keeps plain text and other data attributes', () => {
	const input = '<p data-id="7">Attribut data-start="1" im Text</p>';
	assert.equal(stripChatGptAttributes(input), input);
});

test('stripChatGptAttributes ignores non-strings', () => {
	assert.equal(stripChatGptAttributes(null), null);
	assert.equal(stripChatGptAttributes(5), 5);
});

test('parseConfig reads string, merges repeated collections', () => {
	const { collections, errors } = parseConfig('news:inhalt, marken:kurzbeschreibung|beschreibung,news:teaser');
	assert.deepEqual(errors, []);
	assert.deepEqual(collections.get('news'), ['inhalt', 'teaser']);
	assert.deepEqual(collections.get('marken'), ['kurzbeschreibung', 'beschreibung']);
});

test('parseConfig accepts arrays (Directus may cast comma values)', () => {
	const { collections } = parseConfig(['news:inhalt', 'events:beschreibung']);
	assert.deepEqual([...collections.keys()], ['news', 'events']);
});

test('parseConfig handles empty values and reports invalid entries', () => {
	assert.equal(parseConfig(undefined).collections.size, 0);
	assert.equal(parseConfig('').collections.size, 0);
	const { collections, errors } = parseConfig('news,news:,a:b:c,ok:feld,bad name:x');
	assert.deepEqual([...collections.keys()], ['ok']);
	assert.equal(errors.length, 4);
});

test('sanitizePayload only touches configured string fields', () => {
	const payload = { inhalt: '<p data-start="1">x</p>', titel: '<b data-start="1">t</b>', zahl: 3 };
	sanitizePayload(payload, ['inhalt', 'zahl']);
	assert.deepEqual(payload, { inhalt: '<p>x</p>', titel: '<b data-start="1">t</b>', zahl: 3 });
});
