# Scepter product design language

Use Atlas Character Creator (`/create`) as the design reference for Scepter product interfaces. Review `#body` for the workspace and precise inputs, `#skin` for selection and disclosure, and Appearance for themes and accents. The [Creator composition](https://github.com/Grantjjscott/Scepter-atlas/blob/4a1e5e223939375500d4c3b39c45a2bdc0d53818/apps/web/src/studio/views/create.mjs) and [responsive styles](https://github.com/Grantjjscott/Scepter-atlas/blob/4a1e5e223939375500d4c3b39c45a2bdc0d53818/apps/web/src/studio/views/create.css) record the reviewed implementation. Use the Scepter UI toolbox to inspect the individual controls.

## Workspace and hierarchy

- Give the main task the largest surface. On desktop the Creator places the preview beside a slim editor with its own scroll area. The header carries the product name, current workspace, and account and appearance controls. Keep controls that act directly on the preview close to it.
- Keep the current section and the next action easy to find. The editor uses an underlined current step and anchors its primary action in a footer. Secondary actions stay quieter. Show additional controls in disclosures, contextual popovers, or a separate step when the task calls for one.
- Keep the editor’s hierarchy visible through spacing, thin dividers, and surface color. Use the minimal control treatment, with subtle fills, underlined fields, and accent color for selection and primary actions. Apply elevation to overlays that need to read above the content.

## Type and color

- Use Oswald for the wordmark and task headings and Inter for labels, inputs, navigation, and longer text. Keep values aligned and show units beside editable measurements.
- Use warm off-white and white surfaces with an oxblood accent in the default light theme. Use charcoal and slate surfaces with a warm gold accent in the default dark theme. Take those colors and the personalized palette from the shared theme and accent picker.
- Group the theme switch and accent choices under Appearance when the product offers both. Keep semantic feedback and data colors recognizable as the user changes their accent.

## Desktop and phone

- Preserve useful working space on narrow screens. The Creator keeps the preview above a collapsible editor sheet, moves history actions to the header, and brings each basic adjustment into a single row. Use the same priorities for comparable workspaces while fitting the composition to each app’s task.
- Pair direct manipulation with precise entry when an adjustment needs both. Retain clear labels, visible focus, and at least 44 px targets for the main touch actions. Make the next action reachable while fields scroll.
- Review each full-screen composition at desktop and phone widths in both themes. Check the current and selected states, the default and personalized accents, keyboard dismissal and focus return for overlays, and visible content while advanced controls are closed.

## Motion

Scepter UI applies shared motion from `scepter.css`. Review it in the [Motion specimen](public/toolbox.html?component=motion) alongside the modal, Appearance menu, and bottom sheet controls.

- Interaction feedback uses 100 ms. Dialogs and menus use a 220 ms entrance. Views use a 300 ms entrance with `data-motion="view"`. Set `data-motion-direction="forward"` or `"back"` when switching between ordered views.
- Use `data-motion="menu"` on the panel inside a native `details` disclosure when it acts as a menu. Shared dialogs, Appearance, thumbnail pickers, searchable selects, and sheet contents already use the same entrance. Use `data-motion="overlay"` for app-owned panels, native dialogs, and popovers.
- Use 18 px of travel for a view and 10 px for an overlay. Reduce that to 10 px and 6 px on small or touch screens. Let native controls handle focus, visibility, and dismissal immediately. Avoid motion on dragged controls, the body viewer, or every row in a list.
- Respect the operating system's reduced-motion preference. All shared motion is restricted to `prefers-reduced-motion: no-preference`.

## Shared UI and product composition

Implement reusable fields, choices, overlays, typography, and theme behavior in Scepter UI. Compose them in each product around that product’s main task. In Nutrition, the main task may be logging or reviewing meals. The Creator’s spatial split and camera controls apply to workspaces where a visual preview needs them.
