# Putting FreePub on your own GitHub page

1. Make a GitHub repository (for example `freepub`) and upload these and nothing else:
   `index.html`, `sw.js`, `manifest.webmanifest`, `app/`, `lib/`, `fonts/` (the free fonts only), `icons/` and, if you want, `config.json`.
   Leave out `tests/`. If GitHub has put a file called `CNAME` there, keep it: it holds the web address. The `freepub-site` zip holds exactly the right files. Your own branding goes beside them, see "Brand kit fonts".
2. In the repository go to Settings, Pages, and pick "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a minute the app is live at `https://<your-org>.github.io/freepub/`.

## Your own web address (optional)
In Settings, Pages, type the address under "Custom domain", and add a CNAME record for it in your DNS that points at `<your-org>.github.io`.
GitHub writes the address into a file called `CNAME` in the repository. Keep that file.
Work is saved in the browser for each web address. So before the address changes, use Settings > Backups > "Back up everything" on each computer,
and bring the backup back at the new address. The branding passphrase is typed again there.

## Defaults for everyone (optional)
Copy `config.example.json` to `config.json` and put in your colours, fonts,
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
Settings, GitHub on each computer that should save there. On a shared computer tick "Forget the token when FreePub is closed".
The browser keeps the token for the whole address (`https://<your-org>.github.io`), so any other page you publish under the same
GitHub name could read it. Publish only pages you trust there, or give FreePub its own organisation or web address.

## What everyone can see
A GitHub Pages site is public, and so is the repository behind it unless you pay for private Pages.
Anyone can download every file in it. So never upload: Microsoft or other bought fonts, `config.json` with a token,
saved publications, answers, or lists of people. The branding files are locked with the passphrase, but anyone
can download the locked files and try passphrases for as long as they like. So use a long one: "Pick five words for me" makes one that cannot be guessed.
A pack made before version 1.624 with a short passphrase should be made again (below). Deleting old files is not enough, as the repository keeps old copies:
delete the repository and make it again.

## Brand kit fonts
The locked branding is `branding.json` and the `brandfonts1`, `brandfonts2`... folders next to `index.html`. Staff type the passphrase once in Settings > Your brand,
and only download a font the first time they use it.
To change the passphrase or add fonts: unlock the branding (or choose the old branding zip with "Open branding file"), add any new fonts in Settings > Your fonts,
then make a new pack in Settings > Your brand. Every font gets a new lock. Unzip `brand kit.zip`, upload `branding.json` and each folder, and take the older
branding folders off. Computers that used the old passphrase are asked for the new one.

## App icon and installing
- `icons/` holds the site icon, app icons and the link preview picture (`social.jpg`).
- `manifest.webmanifest` lets staff install FreePub as an app (Settings > General > Install FreePub as an app). Once installed, .pub and PDF files can be opened from File Explorer with "Open with → FreePub".
- The link preview picture address in `index.html` points at https://freepub.lwr.fyi/. Change it if the site moves.

## Working without internet
`sw.js` must sit next to `index.html`. After the first visit each computer keeps a copy of FreePub, so it opens with no internet. With internet it always asks the site for the newest version first. When you upload a new version, anyone with FreePub open sees "FreePub ... is ready. Update now".

## Backups
Work is kept in the browser on each computer, not on the GitHub page. Ask staff to use Settings > Backups > "Back up everything" now and then and keep the file on a network drive.

## Inside the app
`index.html` is only the frame. The program is in `app/`: `style.css` and 20 numbered parts that load in order (each says at the top what it holds). Upload `index.html` and all of `app/` together: FreePub says so if a part is missing or from another version.
`tests/` holds the checks. They are not needed on the site. To run them: `node tests/run.mjs` (needs Node and Playwright).
