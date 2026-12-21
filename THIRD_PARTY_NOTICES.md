# Dependency notices

Shoot is licensed under MIT. Third party packages and fonts keep their own licences. Installed package distributions include their full licence text.

## Direct production dependencies

| Package | Installed version | Declared licence |
| --- | --- | --- |
| @fontsource-variable/geist | 5.3.1 | OFL-1.1 |
| @fontsource-variable/geist-mono | 5.3.1 | OFL-1.1 |
| @fontsource-variable/ibm-plex-sans | 5.3.1 | OFL-1.1 |
| @fontsource/ibm-plex-mono | 5.3.2 | OFL-1.1 |
| @radix-ui/react-checkbox | 1.4.1 | MIT |
| @radix-ui/react-dialog | 1.3.1 | MIT |
| @radix-ui/react-dropdown-menu | 2.2.1 | MIT |
| @radix-ui/react-popover | 1.3.1 | MIT |
| @radix-ui/react-select | 2.4.1 | MIT |
| @radix-ui/react-switch | 1.4.1 | MIT |
| @radix-ui/react-tabs | 1.2.1 | MIT |
| @supabase/supabase-js | 2.118.0 | MIT |
| lucide-react | 1.57.0 | ISC |
| motion | 13.5.1 | MIT |
| react | 19.3.1 | MIT |
| react-dom | 19.3.1 | MIT |

The [Geist](https://vercel.com/font) and [IBM Plex](https://github.com/IBM/plex) families come from Fontsource. Each package includes its SIL Open Font License. Preserve the corresponding licences with your deployed assets.

Review transitive dependency licences for your own distribution and any components you add. This file records the direct packages installed for this revision.

## V3 distribution

The V3 starter omits the reference font binaries, the editorial kit and the archived dashboard images. V3 serves the open source font packages above from the same origin. Builds include each licence as `dist/<font-name>-LICENSE.txt`. Schibsted Grotesk is a development dependency for the original test fixtures only.

## Supplied reference fonts in the original checkout

The Reference visual style includes the original xVf variable font and Geist Mono files supplied in the local x.ai homepage reproduction. They are separate from Shoot's MIT source licence. The snapshot supplied no accompanying font licence files or redistribution grant.

| Font | Local source in the supplied reference | Included file |
| --- | --- | --- |
| xVf, 200 to 800 | `public/_next/static/media/XVF_Variable-s.p.2_a5y-slrzff6.woff2` | `public/fonts/reference/xvf.woff2` |
| Geist Mono, 100 to 900 | `public/_next/static/media/GeistMono_Variable.p.42jdkyb02hb3d.woff2` | `public/fonts/reference/geist-mono.woff2` |

The font files are preserved as supplied. Their font face declarations come from the reference's `1rkgcve5t6039.css`. Reference palette primitives come from `37_9616zzf83o.css`. No licence ownership or permission is inferred from the local copy.
