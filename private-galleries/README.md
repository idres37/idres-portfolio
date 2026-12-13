# Private client galleries

Files in this folder are **git-ignored** (except this README and `example.json`).
They never go to GitHub or into the public site.

1. Upload the client's files to external storage (Cloudflare R2, Bunny Storage, Google Drive with direct links, …).
   Use long, unguessable folder names (e.g. `galleries/ahmed-wedding-7f3k9q/`).
2. Copy `example.json` to `<gallery-id>.json` and fill it in. Put a **plain** `password` in it.
3. Run `npm run gallery:upload -- private-galleries/<gallery-id>.json`.
   The script hashes the password (scrypt) and uploads only the hash to Netlify Blobs.
4. Send the client the link `https://YOUR-DOMAIN/ar/client/<gallery-id>/` and, **separately**, the password.
5. To remove a gallery: `npm run gallery:upload -- private-galleries/<gallery-id>.json --delete`.

See the "Private galleries" section of CONTENT_GUIDE.md for details.
