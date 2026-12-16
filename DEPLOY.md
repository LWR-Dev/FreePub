# Putting FreePub on your own GitHub page

1. Make a GitHub repository (for example `freepub`) and upload everything in this folder:
   `index.html`, `lib/`, `fonts/` (the free fonts only) and, if you want, `config.json`.
2. In the repository go to Settings, Pages, and pick "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a minute the app is live at `https://<your-org>.github.io/freepub/`.

## College defaults for everyone (optional)
Copy `config.example.json` to `config.json` and put in the college colours, fonts,
the GitHub repository for saved work and where problem reports go.
Never put a token in `config.json`. Anyone can read files on a GitHub page.

## Microsoft fonts
Don't upload Microsoft font files (Calibri, Arial and so on) to the GitHub page.
A GitHub Pages site can be read by anyone, so the font files would be public.
Each computer adds them instead, in Settings, Fonts, "Add fonts from this computer".
That takes one click in Chrome or Edge on Windows. The fonts stay on that computer and are
built into every PDF it saves.

## Saving finished work to GitHub
Use a separate private repository (for example `publications`). Make a fine-grained token
for that repository only, with Contents and Issues set to "Read and write", and paste it into
Settings, GitHub on each computer that should save there.

## College kit fonts

The locked branding can carry fonts. They sit in a `brandfonts` folder next to `branding.json`, each file locked with the same passphrase. Staff only download a font the first time they use it. To add fonts: unlock the branding, add the fonts in Settings > Your fonts, then in Settings > College brand make a new pack and tick "Also lock in my added fonts". Unzip the result next to index.html and keep the older brandfonts files.

## App icon and installing
- `icons/` holds the site icon, app icons and the link preview picture (`social.jpg`).
- `manifest.webmanifest` lets staff install FreePub as an app (Settings > General > Install FreePub as an app). Once installed, .pub and PDF files can be opened from File Explorer with "Open with → FreePub".
- The link preview picture address in `index.html` points at https://lwr-dev.github.io/FreePub/. Change it if the site moves.
