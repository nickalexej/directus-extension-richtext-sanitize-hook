/**
 * Pure helpers without Directus dependencies, so they can be unit tested with node:test.
 */

export const CONFIG_ENV_KEY = 'RICHTEXT_SANITIZE_FIELDS';

const IDENTIFIER = /^[A-Za-z0-9_-]+$/;

const CHATGPT_ATTRIBUTE =
	/\s+data-(?:start|end|section-id|is-last-node|is-only-node|pm-slice)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?(?=[\s/>])/gi;

/**
 * Strips ChatGPT copy/paste attributes (data-start, data-end, data-section-id, ...)
 * from HTML. Only opening tags are touched, never plain text.
 */
export function stripChatGptAttributes(html) {
	if (typeof html !== 'string' || !html.includes('data-')) return html;
	return html.replace(/<[a-z][^<>]*>/gi, (tag) => tag.replace(CHATGPT_ATTRIBUTE, ''));
}

function toEntries(raw) {
	if (Array.isArray(raw)) return raw.map((entry) => String(entry).trim()).filter(Boolean);
	if (typeof raw !== 'string') return [];
	return raw
		.split(',')
		.map((entry) => entry.trim())
		.filter(Boolean);
}

/**
 * Parses `collection:field[|field...]` entries, e.g.
 * "news:inhalt,marken:kurzbeschreibung|beschreibung".
 * Repeating a collection merges its fields.
 *
 * @returns {{ collections: Map<string, string[]>, errors: string[] }}
 */
export function parseConfig(raw) {
	const collections = new Map();
	const errors = [];

	for (const entry of toEntries(raw)) {
		const parts = entry.split(':').map((part) => part.trim());
		const [collection, fieldList] = parts;
		const fields = (fieldList ?? '')
			.split('|')
			.map((field) => field.trim())
			.filter(Boolean);

		if (
			parts.length !== 2 ||
			!IDENTIFIER.test(collection) ||
			fields.length === 0 ||
			!fields.every((f) => IDENTIFIER.test(f))
		) {
			errors.push(`Invalid entry "${entry}" (expected collection:field[|field...])`);
			continue;
		}

		const merged = new Set([...(collections.get(collection) ?? []), ...fields]);
		collections.set(collection, [...merged]);
	}

	return { collections, errors };
}

export function sanitizePayload(payload, fields) {
	if (!fields || !payload || typeof payload !== 'object') return payload;

	for (const field of fields) {
		if (typeof payload[field] === 'string') {
			payload[field] = stripChatGptAttributes(payload[field]);
		}
	}

	return payload;
}
