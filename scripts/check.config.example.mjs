// Copy to scripts/check.config.mjs in a project to override defaults from scripts/lib/defaults.mjs.
// Every exception needs a comment saying why. Keys you set REPLACE the default value (no deep merge),
// so copy the default list and extend it.
import defaults from './lib/defaults.mjs';

export default {
  // featuresWithoutContracts: ['marketing', 'health', 'webhooks'], // webhooks: provider payloads, no shared schema
  // shadcnComponents: [...defaults.shadcnComponents, 'date-picker'], // new in the shadcn registry, added via the CLI
};
