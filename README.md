# FreePub

A web app for designing and filling forms, in the style of Microsoft Publisher.
It runs fully in the browser. There is no server and no build step.

- Open old Publisher (.pub) files, edit them, and save as fillable PDFs.
- Everything is saved on the computer that is using it (browser storage).

## Publish on GitHub Pages
See `DEPLOY.md`. In short: upload everything in this folder to the root of a repository,
then turn on Settings > Pages > Deploy from a branch > `main` / `(root)`.

## Do not upload
- Microsoft font files (each computer adds them in Settings > Fonts).
- Any GitHub token, or a `config.json` that contains one.

## Third-party parts
See the `LICENSE-*` files in `lib/` and `fonts/LICENSE.txt`. The Publisher reader is
libmspub (MPL 2.0) built to WebAssembly. Its build source and patch are in `tools/` and `lib/`.
