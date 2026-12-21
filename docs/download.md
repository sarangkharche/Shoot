# Start from a Shoot V3 download

Choose a typeface and colour in the preview and download the ZIP. Extract it into a fresh folder so you keep any previous work. Every archive contains a folder called `shoot-v3`.

Use Node 24. Open a terminal in the folder that contains `package.json` and run these commands.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The default is http://localhost:3000. You can use the demo without a GitHub account, a Supabase project or any keys.

If port 3000 is busy, run `npm run dev -- --port 3001`. If you see a message about a missing `package.json`, check whether your extraction tool created another folder inside the first one.

## Make the first change

Open [the style preset](../src/theme/studio-preset.json). Change the value of `accent` to one of `neutral`, `violet`, `blue`, `green`, `amber`, `orange`, `coral` or `rose`.

```json
{"accent":"blue","pairing":"plex"}
```

The preset controls the initial colour and pairing. Choose `geist` for Geist Sans and Geist Mono or `plex` for IBM Plex Sans and IBM Plex Mono. A saved choice in the browser takes precedence. Use a fresh browser profile to check the initial value without losing your demo data.

For the next change, edit [the brand settings](../src/brand/config.ts) or follow [the extension guide](extending.md). If you need accounts, first read [the database setup checks](backend-verification.md).

## Check the download

Open the [public manifest](https://shoot.tools/v3/downloads/shoot-v3.json). Standalone previews serve it at `/downloads/shoot-v3.json`. Look up the filename under `pairings` for your typeface and colour. For example, `pairings.plex.blue` describes `shoot-v3-plex-blue.zip`. The default green Geist archive is `shoot-v3.zip`. Compare the listed `sha256` with the result of the command for your platform. Substitute the name of your ZIP.

| Platform | Command |
| --- | --- |
| macOS | `shasum -a 256 shoot-v3.zip` |
| Linux | `sha256sum shoot-v3.zip` |
| Windows PowerShell | `Get-FileHash .\shoot-v3.zip -Algorithm SHA256` |

If the values differ, download a fresh copy and check again before using it. A matching checksum confirms that the file matches the manifest. It cannot verify who published the manifest.

## Keep your source private

The downloaded project omits the release marker. Running `npm run dev` or `npm run build` in that copy creates no source downloads. Deploy only the contents of `dist/`. Keep project credentials out of client code and public assets.

The Shoot release checkout contains an empty `.shoot-v3-release` file. In that checkout, `npm run package:v3` prepares the 16 archives and their manifest in `public/downloads/`. The development and build commands also run that step. Leave the marker out of your own app. A stale starter archive in a project without the marker stops those commands. Move the old ZIP outside `public/` before retrying.

Maintainers should review the [package rules](../scripts/package-v3.mjs) and the extracted source before publishing a release. Matching source files can include local changes. The script excludes the Git history, local environment files, saved screenshots, reference font binaries and separate editorial kit. It includes the blank environment example when present. The [package tests](../tests/package-v3.test.mjs) cover extraction, metadata, selected colours and accidental packaging.

## Publish from GitHub

Vercel builds the shared website from `main` with `npm run build -- --mode site`. The build creates the ZIPs and their manifest in `dist/v3/downloads/`. A pull request gets a preview so you can check the downloads before merging.

In the release repository, keep `release/gitignore.txt` identical to `.gitignore` and `release/vercel.txt` identical to `vercel.json`. The packager uses these copies because a hosting service can omit or rewrite the root files. GitHub Actions compares the extracted files with the originals and checks all 16 archives against the website build. The starter contains the two root files. It omits the release directory and marker.
