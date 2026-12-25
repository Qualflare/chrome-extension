// The repo links, API tokens included, are kept on this computer (chrome.storage.local).
// Version 0.1.0 kept them in chrome.storage.sync, so they are moved over from there.

async function moveFromSync() {
  const { movedFromSync } = await chrome.storage.local.get('movedFromSync');
  // Once moved, leave synced storage alone: another computer on an older version may use it.
  if (movedFromSync) return;
  const { mappings: synced } = await chrome.storage.sync.get('mappings');
  if (!synced) return;
  const { mappings = {} } = await chrome.storage.local.get('mappings');
  // Save first and remove second, so a failure part way loses nothing.
  await chrome.storage.local.set({ mappings: { ...synced, ...mappings } });
  await chrome.storage.sync.remove('mappings');
  await chrome.storage.local.set({ movedFromSync: true });
}

export async function getMappings() {
  try {
    await moveFromSync();
  } catch {
    // Tried again on the next read.
  }
  const { mappings = {} } = await chrome.storage.local.get('mappings');
  return mappings;
}

export async function saveMappings(mappings) {
  await chrome.storage.local.set({ mappings });
}
