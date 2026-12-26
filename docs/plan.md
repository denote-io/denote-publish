# Plan for the first version of Publish

Nothing below is implemented yet. The plan targets plugin API 1, so it uses only
what the [plugin SDK](https://github.com/denote-io/denote-plugin-sdk) offers
today: commands without arguments, a plain-text sidebar view, note events that
carry a path without content, reads and writes of existing notes while a command
runs, HTTPS requests to declared hosts, and declared executables.

"Current note" means the note opened or edited last, tracked as in
[denote-templates](https://github.com/denote-io/denote-templates/blob/main/src/currentNote.ts).
Command titles read `Publish: <action>`, and results go to the sidebar view.
Whatever turns out to be impossible is dropped and listed in the README with the
host capability it needs. Tests use invented data.

## Specification

Static site on GitHub Pages, custom domain optional. Dependency allowed:
`marked` (same safety rules as import-export).

GitHub REST API through `network` (host `api.github.com`), headers
`Authorization: Bearer <token>`, `Accept: application/vnd.github+json`,
`X-GitHub-Api-Version: 2022-11-28`. Check `network_request` in
[`src-tauri/src/plugins/sandbox.rs`](https://github.com/denote-io/denote/blob/main/src-tauri/src/plugins/sandbox.rs) for headers a plugin may
not set and whether response headers are returned.
- read: `GET /repos/{o}/{r}/contents/{path}?ref={branch}` gives `sha`, 404 is new
- write: `PUT` same path `{ message, content (base64 of UTF-8), branch, sha? }`
- delete: `DELETE` same path `{ message, sha, branch }`
- Pages: `GET /repos/{o}/{r}/pages` (404 means off), `POST` to enable with
  `{ source: { branch, path } }`, `PUT` with `{ cname }` for the custom domain.
Write base64 and UTF-8 encoding in the plugin; do not assume `btoa` or
`TextEncoder` exist in the worker.

Commands: publish the current note (frontmatter `title`, `slug`, `date`,
`description`; refuses `draft: true` or `publish: false`; page at
`<folder>/<slug>.html`; then rewrites `index.html` with all published notes,
newest first, `.nojekyll`, and `CNAME` when a custom domain is set);
unpublish the current note; rebuild the site index; set up GitHub Pages
(enable for the branch and folder when off, set or clear the custom domain,
report the status); show the site status (address, build status, custom
domain, HTTPS, published notes); copy the page address of the current note.

Registry of published notes in storage (path to slug, title, date,
description, publishedAt). Links between published notes become page links,
links to unpublished notes become plain text, local images are not uploaded
(text-only reads): replace them by their alt text and list them in the result.
Page: semantic HTML5, embedded CSS (light and dark), meta description,
canonical address, link back to the index, no scripts. Errors for 401/403,
404, 409/422 (retry once with a fresh sha), and rate limits say what to change.
Never show or log the token.

Settings: `repository` (owner/name), `branch` (default `gh-pages`, must
exist), `folder` (select `/` or `/docs`), `siteTitle`, `customDomain`
(optional), `token` (sensitive; fine-grained token with Contents and Pages
read and write on that repository), `language` (default `en`).
Permissions: commands, sidebar, note-events, workspace-read, network
(`api.github.com`), clipboard-write.
Not yet possible: publishing a folder or the vault at once (no listing),
images and attachments, publishing on save, preview inside Denote.
