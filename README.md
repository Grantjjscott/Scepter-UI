# Scepter UI

Shared browser components and themes for Scepter Atlas and Scepter Nutrition. The package includes forms, selection and creator controls, overlays, cards, carousels, tables, graphs, and the typography and color tokens they use.

The Atlas Character Creator is the reference for the [Scepter product design language](docs/design-language.md).

## Explore the toolbox

Run `npm ci` and `npm start`, then open [the toolbox](http://127.0.0.1:8820/toolbox.html). The page also works from any HTTP server rooted at `public/`. Search for a component, switch states, reset the specimen, and open Usage for a code example. The toolbar supports light and dark themes, personalized accents, and standard or minimal controls.

Use the [Motion specimen](http://127.0.0.1:8820/toolbox.html?component=motion) to compare forward and back view changes, open a modal, and replay the motion at a slower speed.

## Use in an app

Install `@scepter/ui` from an exact [Scepter UI Git revision](https://github.com/Grantjjscott/Scepter-UI) and commit the resulting lockfile. Resolve `@scepter/ui/scepter.css` to locate the package’s browser directory. Serve that directory at `/scepter-ui/` and use its relative module and font URLs as shipped. A bundler can also resolve subpaths such as `@scepter/ui/inputs.mjs`.

Load `scepter.css`, `theme.css`, and the stylesheet for each component used in the page. Put `sw-theme` on the themed container. Load `theme.js` in the head and put `data-theme-toggle` on a button. Set `data-theme-storage` on the script to use an app-specific preference key. Add `minimal.css` and `atlas-minimal` for the minimal variant. The accent picker takes its own storage key and applies the palette to the supplied container.

See the [component guide](docs/components.md), [graph guide](docs/graphs.md), and [review workflow](AGENTS.md).

## Scepter Wellness logo

Open [Brand in the toolbox](http://127.0.0.1:8820/toolbox.html?component=logo) to switch between the full logo and the emblem. Use version 1.1.1 or newer for the approved hollow torch in both SVGs.

| Package path | Artwork in Scepter Assets |
| --- | --- |
| `@scepter/ui/assets/scepter-wellness.svg` | `Scepter/Icons/SVG/Asset 2.svg` |
| `@scepter/ui/assets/scepter-emblem.svg` | `Scepter/Icons/SVG/Asset 4.svg` |

Use an image on a light surface, including in dark mode. Set one dimension to preserve the aspect ratio. Use `alt=""` when nearby text already names the brand.

```html
<img src="/scepter-ui/assets/scepter-wellness.svg" alt="Scepter Wellness" height="56">
```

The supplied files match [Scepter Assets at 691f356](https://github.com/Grantjjscott/Scepter-Assets/tree/691f356a8dcfac3265f0b7f0cba5f9692b158025/Scepter/Icons/SVG) byte for byte. Keep original artwork in Scepter Assets and refresh the package copies from that source.

## Provenance

The initial components, themes, and synthetic specimens were extracted from Atlas commit `4a1e5e223939375500d4c3b39c45a2bdc0d53818`. The Atlas foundation styles trace back to KingsmakerMeshSystem commit `d7d779ddba1606831edc4d68599ded3ddf6305fa`. The package includes the Inter and Oswald font notices alongside their WOFF2 files in `public/assets/`. The toolbox mannequin is the illustrative Atlas preview asset from the same extraction.
