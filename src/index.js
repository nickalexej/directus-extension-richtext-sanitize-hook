// defineHook() from @directus/extensions-sdk is an identity helper; exporting the plain
// function keeps the SDK (and zod) out of the bundle.
import { CONFIG_ENV_KEY, parseConfig, sanitizePayload } from './lib.js';

/**
 * Since Directus 12.2 (Tiptap editor) rich text fields containing ChatGPT copy/paste
 * markup open read-only in the Data Studio. This hook strips that markup on save.
 */
export default ({ filter }, { env, logger }) => {
	const { collections, errors } = parseConfig(env[CONFIG_ENV_KEY]);

	for (const error of errors) {
		logger.warn(`[richtext-sanitize] ${error}`);
	}

	if (collections.size === 0) {
		logger.warn(`[richtext-sanitize] ${CONFIG_ENV_KEY} is empty – hook is inactive`);
		return;
	}

	logger.info(`[richtext-sanitize] active for: ${[...collections.keys()].join(', ')}`);

	const handler = (payload, meta) => {
		const fields = collections.get(meta.collection);
		if (!fields) return payload;

		if (Array.isArray(payload)) {
			return payload.map((entry) => sanitizePayload(entry, fields));
		}
		return sanitizePayload(payload, fields);
	};

	filter('items.create', handler);
	filter('items.update', handler);
};
