import { createChoiceGroup, createInputField, createNumberField, createRangeField, createSearchableSelect, createSelectField, createToggle } from '../inputs.mjs';
import { createDataTable } from '../data-table.mjs';
import { createTable } from '../table.mjs';
import { createDateField, localToday } from '../date-field.mjs';
import { syncRange } from '../range.mjs';
import { loadDemoPhysiques } from './physique-options.mjs';
import { renderCheckInCard, renderProgressCarousel } from './progress-cards.mjs';
import { checkInColumns, checkInRows } from './check-in-data.mjs';
import { createComparisonGraph, createCompositionGraph, createWeightGraph } from './graph-examples.mjs';
import { renderModalExample } from './modal-examples.mjs';
import { creatorExamples as sharedCreatorExamples } from './creator-examples.mjs';
import { createAccentPicker } from '../accent-picker.mjs';

const units = [
  { value: 'metric', label: 'Metric' },
  { value: 'imperial', label: 'Imperial' }
];
const layers = [
  { value: 'surface', label: 'Skin surface', group: 'Surface layers', description: 'External shape and proportions' },
  { value: 'fat', label: 'Regional fat', group: 'Surface layers', description: 'Subcutaneous fat distribution' },
  { value: 'muscle', label: 'Musculature', group: 'Anatomy layers', description: 'Muscle bellies and volume' },
  { value: 'tendons', label: 'Tendons', group: 'Anatomy layers', description: 'Tendon paths and attachment points' },
  { value: 'skeleton', label: 'Skeleton', group: 'Anatomy layers', description: 'Bone lengths and joint landmarks' }
];
const visibility = [
  { value: 'private', label: 'Private' },
  { value: 'link', label: 'Anyone with the link' },
  { value: 'public', label: 'Public' }
];
const sharedComponents = [
  {
    id: 'logo', group: 'Brand', symbol: 'S', name: 'Scepter Wellness logo',
    description: 'Compare the full logo and the standalone crown and torch emblem.',
    states: ['Full logo', 'Emblem'], initialState: 'Full logo', reset: false,
    value: 'scepter-wellness.svg', stateValues: { Emblem: 'scepter-emblem.svg' },
    detail: 'Keep the original proportions and colors on a light surface. Use an empty alt attribute when adjacent text already names the brand.',
    code: '<img src="/scepter-ui/assets/scepter-wellness.svg" alt="Scepter Wellness" height="56">',
    stateCode: { Emblem: '<img src="/scepter-ui/assets/scepter-emblem.svg" alt="Scepter Wellness" height="40">' },
    render: ({ value }) => {
      const image = document.createElement('img');
      image.src = new URL('../assets/' + value, import.meta.url).href;
      image.alt = 'Scepter Wellness';
      return image;
    }
  },
  {
    id: 'number', group: 'Fields', symbol: '12', name: 'Number field',
    description: 'Type a measurement or adjust it using the minus and plus buttons.',
    states: ['Default', 'Error', 'Disabled'], value: '178', stateValues: { Error: '350' }, unit: ' cm',
    detail: 'Set stepper to true when users need quick adjustments. Each view supplies its own unit, range, step size, and validation message.',
    code: "createNumberField({ id: 'height', label: 'Height', value: 178, min: 80, max: 250, step: 0.1, unit: 'cm', stepper: true })",
    render: ({ value, disabled, error, report }) => createNumberField({
      id: 'sample-height', label: 'Height', value, min: 80, max: 250, step: .1, stepper: true,
      unit: 'cm', hint: 'Enter your standing height.', disabled,
      error: error ? 'Enter a height between 80 and 250 cm.' : undefined, onInput: report
    })
  },
  {
    id: 'text', group: 'Fields', symbol: 'Aa', name: 'Text field',
    description: 'Use a single line for names or multiple lines for updates and bios.',
    states: ['Default', 'Multiline', 'Error', 'Disabled'], value: 'Training baseline', stateValues: { Error: '' },
    detail: 'Pass multiline: true for paragraphs. Provide a persistent label and supply error text from the feature that validates the value.',
    code: "createInputField({ id: 'body-name', label: 'Body name', value: 'Training baseline' })",
    render: ({ value, state, disabled, error, report }) => createInputField({
      id: 'sample-name', multiline: state === 'Multiline', label: state === 'Multiline' ? 'Update' : 'Body name', value, disabled, placeholder: state === 'Multiline' ? 'Write an update' : 'Enter a name',
      error: error ? 'Enter a name for this body.' : undefined, onInput: report
    })
  },
  {
    id: 'date', group: 'Fields', symbol: '▦', name: 'Date field',
    description: 'Type a date or choose it from the calendar. The check-in example blocks future dates.',
    states: ['Default', 'Calendar', 'Error', 'Disabled'], initialState: 'Calendar', value: localToday(), stateValues: { Error: '02/30/2026' },
    detail: 'Use the month controls or arrow keys in the calendar. Page Up and Page Down move by month. Hold Shift to move by year. The field displays MM/DD/YYYY and returns YYYY-MM-DD to the app.',
    code: "createDateField({ id: 'measurement-date', label: 'Measurement date', max: localToday() })",
    render: ({ value, state, disabled, report }) => createDateField({
      id: 'sample-date', label: 'Measurement date', value, max: localToday(), disabled,
      initiallyOpen: state === 'Calendar', onChange: report
    })
  },
  {
    id: 'range', group: 'Fields', symbol: '—●', name: 'Range slider',
    description: 'Drag for quick adjustments or type an exact value beside the slider.',
    states: ['Default', 'Slider only', 'Disabled'], value: 100, unit: '%',
    detail: 'Pass numberInput with a unit to show the editable value. The field and slider use the same range and step size. Omit numberInput for a read-only value.',
    code: "createRangeField({ id: 'volume', label: 'Muscle volume', value: 100, min: 65, max: 250, numberInput: { unit: '%' } })",
    stateCode: { 'Slider only': "createRangeField({ id: 'volume', label: 'Muscle volume', value: 100, min: 65, max: 250 })" },
    render: ({ value, state, disabled, report }) => createRangeField({
      id: 'sample-volume', label: 'Muscle volume', value, min: 65, max: 250, step: 1,
      disabled, numberInput: state === 'Slider only' ? undefined : { unit: '%' },
      format: n => `${n}%`, updateTrack: syncRange, onInput: report
    })
  },
  {
    id: 'select', group: 'Selection', symbol: '⌄', name: 'Select menu',
    description: 'Search a grouped list and inspect each option before selecting it.',
    states: ['Default', 'Expanded', 'Disabled'], initialState: 'Expanded', value: 'surface',
    detail: 'Provide groups and descriptions when the options need context. Type to filter, use the arrow keys to move, and press Enter to select or Escape to close.',
    code: "createSearchableSelect({ id: 'layer', label: 'Visible layer', options: layers, value: 'surface' })",
    render: ({ value, state, disabled, report }) => createSearchableSelect({
      id: 'sample-layer', label: 'Visible layer', options: layers, value, disabled,
      initiallyOpen: state === 'Expanded', onChange: report
    })
  },
  {
    id: 'native-select', group: 'Selection', symbol: '⌄', name: 'Native select',
    description: 'Choose from a short list using the browser’s standard select control.',
    states: ['Default', 'Disabled'], value: 'metric',
    detail: 'Provide a label, an ID, and a list of options. Set required when the form needs a selection.',
    code: "createSelectField({ id: 'display-units', label: 'Display units', options: units, value: 'metric' })",
    render: ({ value, disabled, report }) => createSelectField({
      id: 'sample-native-select', label: 'Display units', options: units, value, disabled, onChange: report
    })
  },
  {
    id: 'large-select', group: 'Selection', symbol: '≡', name: 'Large searchable select',
    description: 'Search a 50,000-item library without rendering the whole list.',
    states: ['Default', 'Expanded', 'Disabled'], initialState: 'Expanded', value: 'No selection',
    detail: 'Try “50000” or “muscle gain”. The same select accepts a paged option loader that returns options, a next cursor, and an optional total. The sample library is local.',
    code: "createSearchableSelect({ id: 'physique', label: 'Reference physique', loadOptions: loadPhysiques, pageSize: 25 })",
    render: ({ state, disabled, report }) => createSearchableSelect({
      id: 'sample-physique-library', label: 'Reference physique', loadOptions: loadDemoPhysiques,
      disabled, initiallyOpen: state === 'Expanded', onChange: (_value, option) => report(option.label)
    })
  },
  {
    id: 'segments', group: 'Selection', symbol: '▥', name: 'Segmented control',
    description: 'Two or more short choices displayed together.',
    states: ['Default', 'Disabled'], value: 'metric',
    detail: 'Use this presentation for a small group of mutually exclusive settings such as measurement units.',
    code: "createChoiceGroup({ id: 'units', label: 'Measurement units', options: units, variant: 'segments' })",
    render: ({ value, disabled, report }) => createChoiceGroup({
      id: 'sample-units', label: 'Measurement units', options: units, variant: 'segments', value, disabled, onChange: report
    })
  },
  {
    id: 'radio', group: 'Selection', symbol: '◉', name: 'Radio group',
    description: 'One choice from a fully visible list of options.',
    states: ['Default', 'Disabled'], value: 'private',
    detail: 'Use radios when the choices need to stay visible, such as selecting who can see a shared body.',
    code: "createChoiceGroup({ id: 'visibility', label: 'Visibility', options: visibility, value: 'private' })",
    render: ({ value, disabled, report }) => createChoiceGroup({
      id: 'sample-visibility', label: 'Who can see this?', options: visibility, value, disabled, onChange: report
    })
  },
  {
    id: 'checkbox', group: 'Selection', symbol: '✓', name: 'Checkbox',
    description: 'A single optional choice that can be checked or cleared.',
    states: ['Default', 'Disabled'], value: true,
    detail: 'Use a checkbox to include optional information in a form or a share preview.',
    code: "createToggle({ label: 'Include measurement labels', checked: true })",
    render: ({ value, disabled, report }) => createToggle({
      label: 'Include measurement labels', checked: value, disabled, onChange: report
    })
  },
  {
    id: 'switch', group: 'Selection', symbol: '◒', name: 'Switch',
    description: 'An on/off control for an immediately applied setting.',
    states: ['Default', 'Disabled'], value: true,
    detail: 'The switch shares checkbox behavior and exposes the switch role to assistive technology.',
    code: "createToggle({ label: 'Show reference grid', checked: true, variant: 'switch' })",
    render: ({ value, disabled, report }) => createToggle({
      label: 'Show reference grid', checked: value, disabled, variant: 'switch', onChange: report
    })
  },
  {
    id: 'card', group: 'Data display', symbol: '▣', name: 'Card',
    description: 'A compact surface for related information and actions.',
    states: ['Default', 'Compact'], value: 'Ready to preview',
    detail: 'The card supplies a heading and spacing. Compose its content and actions from feature components, such as this check-in form.',
    code: "createCard({ title: 'New check-in', content: form, actions, compact: true })",
    render: ({ state, report }) => renderCheckInCard({ compact: state === 'Compact', report })
  },
  {
    id: 'carousel', group: 'Data display', symbol: '▥', name: 'Carousel',
    description: 'Swipe through progress cards or move one card at a time.',
    value: 'None selected', reset: true,
    detail: 'Pass any card elements as items. The track supports swiping, arrow buttons, and Left, Right, Home, and End when it has keyboard focus.',
    code: "createCarousel({ id: 'progress-carousel', title: 'Recent check-ins', items: cards })",
    render: renderProgressCarousel
  },
  {
    id: 'table', group: 'Data display', symbol: '▤', name: 'Table',
    description: 'Compare the simple table with a searchable check-in log.',
    states: ['Default', 'Simple', 'Compact', 'Empty'], hideValue: true, reset: false,
    detail: 'Initialize a simple table with a caption, columns, and rows. The enhanced version uses the same rendering and adds sorting, search, and pagination.',
    code: "createDataTable({ id: 'check-ins', caption: 'Recent check-ins', columns, rows, searchLabel: 'Search check-ins', pageSize: 5 })",
    stateCode: { Simple: "createTable({ caption: 'Recent check-ins', columns, rows })" },
    render: ({ state }) => {
      if (state === 'Simple') return createTable({
        caption: 'Recent check-ins', columns: checkInColumns.slice(0, 3), rows: checkInRows.slice(0, 3)
      });
      return createDataTable({
        id: 'check-ins', caption: 'Recent check-ins', columns: checkInColumns,
        rows: state === 'Empty' ? [] : checkInRows, emptyMessage: 'No check-ins yet.',
        searchLabel: 'Search check-ins', pageSize: 5, initialSort: { key: 'date', direction: 'descending' },
        density: state === 'Compact' ? 'compact' : 'comfortable'
      });
    }
  },
  {
    id: 'graph-line', group: 'Graphs', symbol: '↗', name: 'Progress line',
    description: 'Follow one measurement across a series of check-ins.',
    hideValue: true, reset: false,
    detail: 'Use dated labels and a consistent unit for each series. Select a point to read its exact value or open the data table below the graph.',
    code: "createGraph({ id, title: 'Weight trend', labels, series: [{ label: 'Weight', values }], unit: 'kg' })",
    render: () => createWeightGraph()
  },
  {
    id: 'graph-comparison', group: 'Graphs', symbol: '▥', name: 'Grouped bars',
    description: 'Compare two or more values within each measurement category.',
    hideValue: true, reset: false,
    detail: 'Provide one series per body and one label per measurement. Use the same unit across all series.',
    code: "createGraph({ id, title: 'Circumference comparison', type: 'grouped', labels, series, unit: 'cm' })",
    render: () => createComparisonGraph()
  },
  {
    id: 'graph-composition', group: 'Graphs', symbol: '▤', name: 'Stacked bars',
    description: 'Show how parts add up to a total at each check-in.',
    hideValue: true, reset: false,
    detail: 'Stack values that share a unit and make up a meaningful total. These sample series add up to each check-in’s recorded weight.',
    code: "createGraph({ id, title: 'Body composition', type: 'stacked', labels, series, unit: 'kg' })",
    render: () => createCompositionGraph()
  },
  {
    id: 'buttons', group: 'Actions and feedback', symbol: '↗', name: 'Buttons',
    description: 'A primary action alongside a quieter secondary action.',
    states: ['Default', 'Disabled'], value: 'Ready',
    detail: 'Use the theme’s primary style for the main action within a view or panel.',
    code: '<button type="button" class="sw-primary">Save body</button>',
    render: ({ disabled, report }) => {
      const row = document.createElement('div');
      row.className = 'demo-actions';
      for (const [label, style, result] of [['Save body', 'sw-primary', 'Save selected'], ['Cancel', '', 'Cancel selected']]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = style;
        button.textContent = label;
        button.disabled = disabled;
        button.addEventListener('click', () => report(result));
        row.append(button);
      }
      return row;
    }
  },
  {
    id: 'status', group: 'Actions and feedback', symbol: 'i', name: 'Status message',
    description: 'Inline feedback that leaves the surrounding controls available.',
    value: 'Saved',
    detail: 'Use a status message to confirm a result or communicate progress without moving focus.',
    code: '<div role="status">Check-in saved</div>',
    render: () => {
      const status = document.createElement('div');
      status.className = 'demo-status';
      status.setAttribute('role', 'status');
      const title = document.createElement('strong');
      title.textContent = 'Check-in saved';
      const note = document.createElement('p');
      note.textContent = 'The entry is available in your progress timeline.';
      status.append(title, note);
      return status;
    }
  },
  {
    id:'motion', group:'Actions and feedback', symbol:'↗', name:'Motion',
    description:'Preview movement when opening a form, showing a panel, or pressing a primary action.',
    states:['View','Modal'], initialState:'View', value:'Ready', reset:false,
    detail:'Use the view entry on a content region. Dialogs and shared overlays animate automatically. Turn on reduced motion in your system to compare.',
    code:'<section data-motion="view">…</section>',
    stateCode:{Modal:'createModal({ id, title, content, actions, initialFocus })'},
    stateValues:{Modal:'Closed'},
    render(context) {
      if (context.state === 'Modal') return renderModalExample({...context,state:'Form'});
      const demo = document.createElement('div');
      const replay = document.createElement('button');
      replay.type = 'button';
      replay.className = 'sw-primary';
      replay.textContent = 'Replay view entry';
      const stage = document.createElement('div');
      const show = () => {
        const panel = document.createElement('article');
        panel.className = 'demo-status';
        panel.dataset.motion = 'view';
        const title = document.createElement('strong');
        title.textContent = 'Progress';
        const description = document.createElement('p');
        description.textContent = 'Your check-in is ready to review.';
        panel.append(title,description);
        stage.replaceChildren(panel);
        context.report('View shown');
      };
      replay.addEventListener('click',show);
      demo.append(replay,stage);
      show();
      return demo;
    }
  },
  {
    id: 'modal', group: 'Actions and feedback', symbol: '▣', name: 'Modal',
    description: 'Open a focused form or ask for confirmation before a change.',
    states: ['Form', 'Confirmation'], initialState: 'Form', value: 'Closed',
    detail: 'Mount the dialog with its title, body, and actions. Open it from a button and choose a sensible initial focus, such as the first field or the safe action.',
    code: "const { dialog, open, close } = createModal({ id, title, content, actions, initialFocus });",
    render: renderModalExample
  },
  {
    id: 'disclosure', group: 'Actions and feedback', symbol: '›', name: 'Disclosure',
    description: 'Expand optional details without leaving the view.',
    value: 'Closed',
    detail: 'Use a native disclosure to keep secondary controls or explanatory text available on demand.',
    code: '<details><summary>Advanced controls</summary>…</details>',
    render: ({ report }) => {
      const details = document.createElement('details');
      details.className = 'demo-disclosure';
      const summary = document.createElement('summary');
      summary.textContent = 'Advanced controls';
      const content = document.createElement('p');
      content.textContent = 'Additional controls for the active Studio view can appear here.';
      details.append(summary, content);
      details.addEventListener('toggle', () => report(details.open ? 'Open' : 'Closed'));
      return details;
    }
  }
];

export { sharedCreatorExamples };

export function mountWorkbench({
  creatorExamples = sharedCreatorExamples, extraComponents = [], pageTemplates = [],
  accentStorageKey = 'scepter-ui-toolbox-accent'
} = {}) {
  const components = [...creatorExamples, ...sharedComponents, ...extraComponents];
  const accentPicker = createAccentPicker({ id: 'workbench-accent', target: document.body, storageKey: accentStorageKey });
  document.querySelector('.workbench-actions').prepend(accentPicker.root);
  const layout = document.querySelector('#workbench-layout');
  const toolbox = document.querySelector('#toolbox');
  const toolboxTrigger = document.querySelector('#toolbox-trigger');
  const toolboxClose = document.querySelector('#toolbox-close');
  const toolboxList = document.querySelector('#toolbox-list');
  const specimen = document.querySelector('#specimen');
  const title = document.querySelector('#component-title');
  const readout = document.querySelector('#current-value');
  const statePicker = document.querySelector('#state-picker');
  const compact = matchMedia('(max-width: 700px)');
  const parameters = new URLSearchParams(location.search);
  const requestedComponent = parameters.get('component');
  let active = components.find(component => component.id === requestedComponent) || components.find(c => c.id === 'number');
  let previewState = 'Default';
  let query = '';

  function setDrawer(open, { focus = false } = {}) {
    toolbox.hidden = !open;
    toolboxTrigger.setAttribute('aria-expanded', String(open));
    layout.classList.toggle('toolbox-open', open);
    if (focus) (open ? document.querySelector('#filter-components') : toolboxTrigger).focus();
  }

  function renderToolbox() {
    const grouped = new Map();
    for (const component of components) {
      const words = `${component.name} ${component.group} ${component.description}`.toLowerCase();
      if (!words.includes(query)) continue;
      if (!grouped.has(component.group)) grouped.set(component.group, []);
      grouped.get(component.group).push(component);
    }
    toolboxList.replaceChildren();
    const templates = pageTemplates.filter(template => `page templates ${template.title}`.toLowerCase().includes(query));
    if (templates.length) {
      const section = document.createElement('section');
      section.className = 'toolbox-group';
      const heading = document.createElement('h3');
      heading.textContent = 'Page templates';
      section.append(heading);
      for (const template of templates) {
        const link = document.createElement('a');
        link.className = 'toolbox-template';
        link.href = template.href;
        const symbol = document.createElement('span');
        symbol.className = 'toolbox-item-symbol';
        symbol.setAttribute('aria-hidden', 'true');
        symbol.textContent = template.symbol;
        link.append(symbol, template.title);
        section.append(link);
      }
      toolboxList.append(section);
    }
    for (const [group, entries] of grouped) {
      const section = document.createElement('section');
      section.className = 'toolbox-group';
      const heading = document.createElement('h3');
      heading.textContent = group;
      section.append(heading);
      for (const component of entries) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'toolbox-item';
        button.dataset.component = component.id;
        if (component === active) button.setAttribute('aria-current', 'true');
        const symbol = document.createElement('span');
        symbol.className = 'toolbox-item-symbol';
        symbol.setAttribute('aria-hidden', 'true');
        symbol.textContent = component.symbol;
        button.append(symbol, component.name);
        section.append(button);
      }
      toolboxList.append(section);
    }
    if (!grouped.size && !templates.length) {
      const empty = document.createElement('p');
      empty.className = 'toolbox-empty';
      empty.textContent = pageTemplates.length ? 'No matching components or templates.' : 'No matching components.';
      toolboxList.append(empty);
    }
  }

  let disposePreview;
  function renderPreview() {
    disposePreview?.();
    disposePreview = undefined;
    const component = active;
    const report = value => {
      if (value === '') readout.textContent = 'Empty';
      else if (typeof value === 'boolean') readout.textContent = value ? 'On' : 'Off';
      else readout.textContent = `${value}${component.unit || ''}`;
    };
    const error = previewState === 'Error';
    const value = component.stateValues?.[previewState] ?? component.value;
    if (!component.hideValue) report(value);
    document.querySelector('#usage-code').textContent = component.stateCode?.[previewState] ?? component.code;
    specimen.dataset.component = component.id;
    specimen.dataset.group = component.group;
    specimen.replaceChildren(component.render({ value, state: previewState, error, disabled: previewState === 'Disabled', report,
      onDispose: fn => { disposePreview = fn; } }));
  }

  const tour = document.createElement('nav');
  tour.className = 'creator-tour';
  tour.setAttribute('aria-label', 'Review creator controls');
  document.querySelector('.specimen-card').before(tour);
  function refreshTour(component) {
    const i = creatorExamples.indexOf(component);
    tour.hidden = i < 0;
    if (tour.hidden) return;
    const at = offset => creatorExamples[(i + offset + creatorExamples.length) % creatorExamples.length];
    const link = (offset, text) => {
      const a = document.createElement('a');
      a.textContent = text;
      a.href = '?component=' + at(offset).id;
      a.setAttribute('aria-label', text + ' · ' + at(offset).name);
      return a;
    };
    tour.replaceChildren(link(-1, '← Previous'), (i + 1) + ' / ' + creatorExamples.length, link(1, 'Next →'));
  }

  function selectComponent(component, requestedState) {
    active = component;
    refreshTour(component);
    previewState = component.states?.find(state => state.toLowerCase() === requestedState?.toLowerCase()) ?? component.initialState ?? 'Default';
    title.textContent = component.name;
    document.querySelector('#component-group').textContent = component.group;
    document.querySelector('#component-description').textContent = component.description;
    document.querySelector('#usage-note').textContent = component.detail;
    statePicker.replaceChildren();
    if (component.states) {
      statePicker.append(createChoiceGroup({
        id: 'preview-state', label: 'State', variant: 'segments', value: previewState,
        options: component.states.map(state => ({ label: state, value: state })),
        onChange: state => {
          previewState = state;
          setPreviewURL(component, state);
          renderPreview();
        }
      }));
    }
    const resetButton = document.querySelector('#reset-preview');
    resetButton.hidden = !(component.reset ?? Boolean(component.states || component.id === 'disclosure'));
    readout.parentElement.hidden = Boolean(component.hideValue);
    resetButton.parentElement.hidden = component.hideValue && resetButton.hidden;
    for (const item of toolboxList.querySelectorAll('[data-component]')) {
      if (item.dataset.component === component.id) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
    renderPreview();
  }

  document.querySelector('#component-search').append(createInputField({
    id: 'filter-components', label: 'Search toolbox', type: 'search', placeholder: 'Search toolbox',
    onInput: value => {
      query = value.trim().toLowerCase();
      renderToolbox();
    }
  }));
  function setPreviewURL(component, state) {
    const url = new URL(location.href);
    url.searchParams.set('component', component.id);
    if (state) url.searchParams.set('state', state);
    else url.searchParams.delete('state');
    history.replaceState(null, '', url);
  }
  toolboxList.addEventListener('click', event => {
    const item = event.target.closest('[data-component]');
    if (!item) return;
    const component = components.find(component => component.id === item.dataset.component);
    setPreviewURL(component);
    selectComponent(component);
    if (compact.matches) {
      setDrawer(false);
      title.tabIndex = -1;
      title.focus();
    }
  });
  toolboxTrigger.addEventListener('click', () => setDrawer(toolbox.hidden, { focus: true }));
  toolboxClose.addEventListener('click', () => setDrawer(false, { focus: true }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toolbox.contains(document.activeElement) && !toolbox.hidden) {
      event.preventDefault();
      setDrawer(false, { focus: true });
    }
  });
  document.querySelector('#reset-preview').addEventListener('click', renderPreview);

  renderToolbox();
  selectComponent(active, parameters.get('state'));
  setDrawer(!compact.matches);
}
