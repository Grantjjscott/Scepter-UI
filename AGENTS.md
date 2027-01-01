# Scepter UI

Scepter UI owns reusable web controls, typography, themes, and the browser toolbox for Scepter Atlas and Scepter Nutrition. Consumers own product navigation, layout, domain state, data access, and feature-specific UI compositions.

Atlas Character Creator (`/create`) is the design reference across the Scepter ecosystem. Use the [design guide](docs/design-language.md) when building a full screen or updating shared controls. Use the minimal treatment as the starting point for product screens and keep the other supported treatments available in the toolbox. Review the composition in an actual product route as well as in the toolbox.

## Shared Scepter motion

- Use the motion styles from the pinned `@scepter/ui` package. Standard timing is 100 ms for control feedback, 220 ms for overlays, and 300 ms for view changes. Set `data-motion="view"` on an entering view and use `data-motion-direction="forward"` or `"back"` for ordered navigation.
- Use shared overlay entrances and shorter travel on phones. Keep clicks, focus, dismissal, sliders, gestures, and 3D rendering responsive. Respect `prefers-reduced-motion` so the same actions work immediately.
- Check the Motion specimen and the affected app flows on desktop and phone. Verify keyboard and touch input, Escape dismissal, focus return, and reduced motion.

## Source and review workflow

Use Scepter Assets `Scepter/Icons/SVG/Asset 2.svg` for the full Scepter Wellness logo and `Asset 4.svg` for its standalone emblem. Preserve the open center of the torch handle in both.

- Follow the [Scepter Assets working conventions](https://github.com/Grantjjscott/Scepter-Assets) for source ownership, provenance, review, and release. Use its [brand guidelines](https://github.com/Grantjjscott/Scepter-Assets/blob/main/guidelines-and-processes/scepter-brand-guidelines.md) for official artwork, colors, and typography. Record the upstream revision and applicable notices for imported assets. Leave brand originals in their owning repository.
- Fetch the integration ref and inspect the worktree before branching. Use a task branch and stage focused changes. Keep shared component source in `public/` and use synthetic examples in `public/explorer/`. Keep app data, account state, private artwork, and generated review outputs outside the package.
- Add or update a toolbox specimen for reusable interaction changes. Review light and dark modes, the standard and minimal variants, and applicable accent colors at desktop and phone widths. Check native semantics, keyboard and touch input, and focus return after dismissal. Record the checked consumer paths and any gaps in the review.
- Run `npm ci`, `npm run check`, and `npm pack --dry-run`. GitHub Actions runs the same checks. Use `npm start` and open `/toolbox.html` for interactive review. Verify the exact package revision in both apps before promoting it.
- Version interface changes with semantic versioning. Record the source SHA, package version, exact consumer pins, and verification for each release. Keep working previews distinct from approved consumer releases. Push review branches within the authorized scope and obtain approval before production promotion or deployment.
