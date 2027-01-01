# Scepter UI component guide

Open the [UI workbench](http://127.0.0.1:8820/toolbox.html) and pick a specimen in **Toolbox**. Use the state selector to inspect supported states and **Usage** to see the component call. The drawer supports search, closes with Escape when focused, and starts collapsed on narrow screens. The **Dark mode** button overrides the system theme and remembers the choice in the browser.

If the local preview server is stopped, run this from the repository root and open `/toolbox.html` on port `8820`.

```powershell
npm ci
npm start
```

## Theme and composition

Load the [Scepter stylesheet](../public/scepter.css) and [`theme.css`](../public/theme.css), then apply `sw-theme` to the page or themed container. Load [`theme.js`](../public/theme.js) in the document head and add `data-theme-toggle` to a button when the page offers a theme switch. The dark theme uses charcoal `#121820`. The prototype [style notes](../studio/styles/README.md) cover the fonts and the optional slider track helper.

Load the CSS for the components you use. Input controls use `inputs.css`. Date fields add `date-field.css`. Plain tables use `table.css`, and enhanced tables add `data-table.css`. Cards, carousels, graphs, and modals use their matching stylesheets. A carousel of cards needs both `card.css` and `carousel.css`. Graph data disclosures use `table.css`. Reserve `workbench.css` and `templates.css` for the preview layouts.

The workbench uses the minimal variant. Load [minimal.css](../public/minimal.css) after the component styles and put `atlas-minimal` on the themed container or a smaller section around the controls. Use the page container when popups mount under the document body. This keeps the existing input API, theme switching and interaction states.

### Accent picker

Open [Accent in the workbench header](http://127.0.0.1:8820/toolbox.html?component=xy-pad) to try the Scepter palette. **Default** restores the standard light and dark accents. **Charcoal** is a light-only override with a white canvas. Switching to dark mode restores the regular accent. Swatches show the original brand colors and the UI uses contrast-adjusted tones on each background. Validation messages and data series retain their own colors.

Load [accent-picker.css](../public/accent-picker.css) after the other component styles. Pass the `sw-theme` element as the target and supply a unique ID. Omit `storageKey` for an in-memory picker. Call `dispose()` when removing the picker.

```js
import { createAccentPicker } from '/scepter-ui/accent-picker.mjs';

const picker = createAccentPicker({
  id: 'workbench-accent',
  target: document.body,
  storageKey: 'atlas-workbench-accent'
});
header.append(picker.root);
```

Build from the smallest existing component. Give fields a label and a unique ID where required. The feature supplies units, constraints, and validation, and handles calculations and persistence.

## Fields

| Element | How to use it |
| --- | --- |
| [Number field](http://127.0.0.1:8820/toolbox.html?component=number) | Use `createNumberField()` for measurements. Pass `unit`, `min`, `max`, and `step` as appropriate. Set `stepper: true` for the −/+ buttons. The input callback receives the text value. |
| [Text field](http://127.0.0.1:8820/toolbox.html?component=text) | Use `createInputField()` for names, labels, and short values. Set [`multiline: true`](http://127.0.0.1:8820/toolbox.html?component=text&state=multiline) for updates and bios. Supply optional `hint` or `error` text. The component associates it with the field. |
| [Date field](http://127.0.0.1:8820/toolbox.html?component=date) | Use `createDateField()` for date-only entries. Supply `value`, `min`, and `max` as `YYYY-MM-DD`. It displays `MM/DD/YYYY` and returns an ISO date or an empty string. Use `localToday()` for a check-in’s latest permissible date. |
| [Range slider](http://127.0.0.1:8820/toolbox.html?component=range) | Use `createRangeField()` for bounded numeric adjustments. Pass `numberInput: { unit: '%' }` for an exact-entry field alongside the slider. Omit that option for a read-only value. `format` sets the user-facing value and `updateTrack: syncRange` paints the filled part of the track. |

## Selection

| Element | How to use it |
| --- | --- |
| [Select menu](http://127.0.0.1:8820/toolbox.html?component=select) | Use `createSelectField()` for a native menu with `{ value, label }` options. Use `createSearchableSelect({ options })` when the list benefits from search, groups, or descriptions. |
| [Large searchable select](http://127.0.0.1:8820/toolbox.html?component=large-select) | Pass `loadOptions` and `pageSize` to `createSearchableSelect()`. The loader receives `{ query, cursor, limit, signal }` and returns `{ options, nextCursor, total? }`. Return `null` for the last cursor and pass `signal` to network requests. Supply `selectedOption` when the current value is outside the first page. |
| [Segmented control](http://127.0.0.1:8820/toolbox.html?component=segments) | Use `createChoiceGroup({ variant: 'segments' })` for a few short, mutually exclusive choices, such as measurement units. |
| [Radio group](http://127.0.0.1:8820/toolbox.html?component=radio) | Use `createChoiceGroup()` with its default list presentation when options need to remain visible, such as sharing visibility. |
| [Checkbox](http://127.0.0.1:8820/toolbox.html?component=checkbox) | Use `createToggle()` for a Boolean choice included in a form or share preview. |
| [Switch](http://127.0.0.1:8820/toolbox.html?component=switch) | Use `createToggle({ variant: 'switch' })` for a setting that takes effect immediately, such as showing the Studio grid. |

## Cards, tables, and graphs

| Element | How to use it |
| --- | --- |
| [Card](http://127.0.0.1:8820/toolbox.html?component=card) | Use `createCard({ title, content, actions })` to group a form, a summary, or a related action. Pass DOM nodes for the content and actions. Set `compact: true` for tighter spacing. |
| [Carousel](http://127.0.0.1:8820/toolbox.html?component=carousel) | Use `createCarousel({ id, title, items })` with an array of elements, such as cards. It provides Previous and Next buttons, touch scrolling, and keyboard navigation. |
| [Table](http://127.0.0.1:8820/toolbox.html?component=table) | Use `createTable({ caption, columns, rows })` for a simple table. Use `createDataTable()` when the feature needs sortable columns, search, or paging. Store numeric values as numbers and let the column formatter display units. |
| [Progress line](http://127.0.0.1:8820/toolbox.html?component=graph-line) | Use `createGraph({ type: 'line' })` for a numeric series over time, such as weight from check-ins. |
| [Grouped bars](http://127.0.0.1:8820/toolbox.html?component=graph-comparison) | Use `createGraph({ type: 'grouped' })` to compare values that share a unit across categories. |
| [Stacked bars](http://127.0.0.1:8820/toolbox.html?component=graph-composition) | Use `createGraph({ type: 'stacked' })` when each series is an additive part of a total. |

The [graph usage guide](./graphs.md) covers axis data, optional data tables, and a full initialization example. The [simple table state](http://127.0.0.1:8820/toolbox.html?component=table&state=simple) shows the standalone table without the enhanced controls.

## Actions and feedback

| Element | How to use it |
| --- | --- |
| [Buttons](http://127.0.0.1:8820/toolbox.html?component=buttons) | Use a native `button` with an explicit `type`. Add `sw-primary` to the main action and leave secondary buttons in the base theme. Use native `disabled` when the action is unavailable. |
| [Status message](http://127.0.0.1:8820/toolbox.html?component=status) | Use a persistent `role="status"` region for inline feedback such as a completed check-in. Update its text without moving focus. |
| [Modal](http://127.0.0.1:8820/toolbox.html?component=modal) | Use `createModal()` for a short form or confirmation. Append the returned `dialog` inside the themed container and call `open(trigger)` from its launcher. Provide the first field or the safe action as `initialFocus`. Call `close(result)` when an action finishes and handle its result in `onClose`. Escape or the close button dismisses the dialog and returns focus to the launcher. |
| [Disclosure](http://127.0.0.1:8820/toolbox.html?component=disclosure) | Use native `details` and `summary` for optional settings or supporting data. Use a summary that names what will expand. |

## Creator controls

[Review the creator examples](http://127.0.0.1:8820/toolbox.html?component=xy-pad) with Previous and Next, or search for “Creator controls” in the toolbox. Each example has a shareable local URL, state picker, reset and usage snippet. All numbers, positions and thumbnail art in the examples are local samples.

Use `creator-controls.css` after the shared input and theme styles. Import only the modules you need. Append the returned `root` unless the table specifies a DOM node. Supply unique field IDs and radio names. The components do not import the renderer, body settings or account code.

| Component | Integration |
| --- | --- |
| [XY pad](http://127.0.0.1:8820/toolbox.html?component=xy-pad) | [adjustments.mjs](../public/adjustments.mjs) · `createXYPad({id, label, x, y, onInput, onChange})`. Each axis takes a label, minimum, maximum, step and initial value using `min`, `max`, `step` and `value`. Supply optional `low` and `high` captions. Call `setValue({x,y})` for edits from another source. |
| [Scrubbable field](http://127.0.0.1:8820/toolbox.html?component=scrub-field) | [adjustments.mjs](../public/adjustments.mjs) · `createScrubField({id, label, value, unit, min, max, step, pixelsPerStep, onInput, onChange})`. Use `setValue(n)` to reflect an external edit. |
| [Fine adjustment](http://127.0.0.1:8820/toolbox.html?component=fine-adjust) | [adjustments.mjs](../public/adjustments.mjs) · `createFineAdjust({label, value, min, max, step, fineStep, format, onInput})`. Choose positive increments with the normal step divisible by the fine step. |
| [Precision slider](http://127.0.0.1:8820/toolbox.html?component=precision-range) | [adjustments.mjs](../public/adjustments.mjs) · `createPrecisionRange({id, label, unit, value, min, max, resetValue, step, fineStep, onInput, updateTrack:syncRange})`. The ± button switches between a slider and step buttons. Use `setDisabled(boolean)` to lock all inputs. The default increments are 1 and 0.1. Reset uses the initial value unless specified. |
| [Region selector](http://127.0.0.1:8820/toolbox.html?component=region-selector) | [selection-controls.mjs](../public/selection-controls.mjs) · `createRegionSelector({label, options, value, onChange})`. Each option has a unique value, label and point. Call `select(key)` after a surface pick and `position(key, point)` after camera movement. Pass null for an occluded point. |
| [Symmetry selector](http://127.0.0.1:8820/toolbox.html?component=symmetry) | [selection-controls.mjs](../public/selection-controls.mjs) · `createSideSelector({id, label, value, onChange})` returns a segmented fieldset with both, left and right values. The subject determines anatomical left and right. |
| [Parameter lock](http://127.0.0.1:8820/toolbox.html?component=parameter-lock) | [selection-controls.mjs](../public/selection-controls.mjs) · `createParameterLock({label, locked, onChange})`. Reflect external changes with `setLocked(boolean)`. The feature protects the value during related edits. |
| [Hold to compare](http://127.0.0.1:8820/toolbox.html?component=hold-compare) | [selection-controls.mjs](../public/selection-controls.mjs) · `createHoldButton({label, onChange})` sends true while held and false on release or cancellation. Call `dispose()` before removing the button. |
| [Visual presets](http://127.0.0.1:8820/toolbox.html?component=visual-presets) | [selection-controls.mjs](../public/selection-controls.mjs) · `createVisualPicker({id, label, options, value, onChange})` returns a fieldset. Each option accepts a media node alongside its label, value and optional disabled flag. |
| [Contextual toolbar](http://127.0.0.1:8820/toolbox.html?component=context-toolbar) | [overlays.mjs](../public/overlays.mjs) · `createContextToolbar({label, content, anchor, onDismiss})` accepts a DOM node for content. Use `position({x,y})` to move it. Restore focus to the launcher when dismissing. |
| [Bottom sheet](http://127.0.0.1:8820/toolbox.html?component=bottom-sheet) | [overlays.mjs](../public/overlays.mjs) · `createBottomSheet({id, label, summary, content, value, onChange})` keeps both supplied nodes mounted. Use `setValue('collapsed')`, `setValue('partial')` or `setValue('expanded')` to switch positions. |
| [Measurement overlay](http://127.0.0.1:8820/toolbox.html?component=measurement-overlay) | [overlays.mjs](../public/overlays.mjs) · `createMeasurementOverlay({label, items})`. Use `update({id, start, end, y, side, text})` for each dimension or `update({id, hidden:true})` to hide it. Format values and convert units in the host. |
| [Camera orientation](http://127.0.0.1:8820/toolbox.html?component=orientation) | [orientation.mjs](../public/orientation.mjs) · `createOrientation({label, angle, onInput})` emits horizontal degrees clockwise from front. Call `setAngle(degrees)` when the camera moves independently. |

For surface controls, mount the overlay inside a positioned container whose bounds match the rendered area. Supply coordinates as fractions from the top left. Project and filter landmarks in the viewer. The examples use the Atlas reference image to demonstrate placement without requiring a mesh. For the pad and scrub field, use `onInput` for immediate previews and `onChange` for completed edits. A cancelled drag restores the initial value via `onInput`.
