# Shortener

Short links at https://moorego.netlify.app, on Netlify Functions and Blobs.

| Short link | Opens |
|---|---|
| `/h` | Hushfield for Android, straight to the download |
| `/hush` | Hushfield release page |
| `/c` | The Catalog for Android, straight to the download |
| `/cat` | The Catalog web page |

Open the site, choose a passphrase once, then add and delete your own links there. Or use the command line: `./shorten URL [NAME]`, `./shorten list`, `./shorten delete NAME`.

Only the passphrase's hash is stored. If you lose it, delete the `owner` store under Data & Storage > Blobs in Netlify and choose a new one. Tests: `npm install && npm test`.
