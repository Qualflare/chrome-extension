# Privacy Policy — Qualflare for GitHub

**Last updated: 2026-12-25**

This extension is designed to collect as little as possible.

## What it stores

- The **GitHub repo → Qualflare project** links you create, and the **Qualflare API token or public
  project slug** you enter, are stored **on this computer, in this browser profile**
  (`chrome.storage.local`). They are not synced to your other browsers or computers. The token is
  sent only to the Qualflare API, as described below.
- Earlier versions used `chrome.storage.sync`, which Chrome copies to the other browsers signed in
  to the same profile. After the update the extension moves your links to this computer and removes
  the synced copy.

## What it sends, and where

- When you view a GitHub pull request for a linked repo, the extension makes read-only requests to
  **`https://api.qualflare.com`** (the Qualflare public API) to fetch that branch's test-run
  summary. Your API token (when using a private project) is sent to `api.qualflare.com` only, as the
  standard `Authorization` header — the same endpoint the Qualflare CLI uses.
- No data is sent to any other destination. There is **no analytics, tracking, telemetry, or
  advertising**, and nothing is sold or shared with third parties.

## Permissions

- `storage` — to save your repo links and token on this computer.
- `host_permissions: https://api.qualflare.com/*` — to fetch test data from the Qualflare API.
- Content script on `github.com/*/pull/*` — to read the current PR's repo/branch and render the panel.

## Removing your data

Remove individual repo links in the extension popup, or uninstall the extension to clear everything
it stored.

## Contact

Questions: support@qualflare.com
