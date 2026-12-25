// Fails when the access manifest.json asks for differs from scripts/manifest-access.json.
// A change in access has to be made in both files, so it shows up in review.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export function accessOf(manifest) {
  return {
    permissions: manifest.permissions ?? [],
    optional_permissions: manifest.optional_permissions ?? [],
    host_permissions: manifest.host_permissions ?? [],
    optional_host_permissions: manifest.optional_host_permissions ?? [],
    content_script_matches: (manifest.content_scripts ?? []).flatMap((s) => s.matches ?? []),
  };
}

export function differences(actual, expected) {
  return Object.keys(actual).flatMap((key) => {
    const want = expected[key] ?? [];
    return [
      ...actual[key].filter((v) => !want.includes(v)).map((v) => `${key}: added "${v}"`),
      ...want.filter((v) => !actual[key].includes(v)).map((v) => `${key}: removed "${v}"`),
    ];
  });
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  const found = differences(accessOf(read('../manifest.json')), read('./manifest-access.json'));
  if (found.length) {
    console.error(found.join('\n'));
    console.error('If this change is intended, update scripts/manifest-access.json in the same pull request.');
    process.exit(1);
  }
  console.log('manifest access matches scripts/manifest-access.json');
}
