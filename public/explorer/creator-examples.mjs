import { button, el } from '../dom.mjs';
import { createChoiceGroup, createNumberField, createRangeField } from '../inputs.mjs';
import { createFineAdjust, createPrecisionRange, createScrubField, createXYPad } from '../adjustments.mjs';
import { createSideSelector, createParameterLock, createHoldButton, createRegionSelector, createThumbnailDropdown, createVisualPicker } from '../selection-controls.mjs';
import { createBottomSheet, createContextToolbar, createMeasurementOverlay } from '../overlays.mjs';
import { createOrientation, describeAngle } from '../orientation.mjs';
import { syncRange } from '../range.mjs';

const positions = [
  ['shoulders', 'Shoulders', .666, .203], ['arms', 'Upper arms', .31, .278],
  ['waist', 'Waist', .596, .338], ['hips', 'Hips', .39, .423],
  ['thighs', 'Thighs', .57, .53], ['calves', 'Calves', .39, .747]
];
const regions = positions.map(([value, label, x, y]) => ({ value, label, point: { x, y } }));
function stack(...nodes) {
  const wrapper = el('div', 'creator-stack');
  wrapper.append(...nodes);
  return wrapper;
}

function mannequin() {
  const view = el('div', 'creator-figure');
  const image = el('img');
  image.src = new URL('./assets/studio-mannequin.png', import.meta.url).href;
  image.alt = 'Front view of the reference mannequin';
  image.draggable = false;
  view.append(image);
  return view;
}

// Distinct, illustrative outlines for reviewing preset and comparison interactions.
function thumbnail({ shoulders, waist, hips, limb }) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '-56 0 112 184');
  svg.setAttribute('aria-hidden', 'true');
  const half = 'M-.25 19 H5 Q6 24 '+shoulders+' 28 Q'+(shoulders+4)+' 29 '+(shoulders+5)+' 43 L'+
    (shoulders+13)+' 79 Q'+(shoulders+15)+' 88 '+(shoulders+11)+' 89 L'+(shoulders+7)+' 80 L'+
    (shoulders-limb)+' 44 Q'+waist+' 58 '+waist+' 64 L'+hips+' 85 Q'+(hips+1)+' 100 '+
    (12+limb/2)+' 125 Q'+(14+limb/2)+' 136 12 169 L16 178 Q15 181 7 180 L6 173 Q2 143 5 128 L0 95 L-.25 95Z';
  for (const side of [1,-1]) {
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', half);
    path.setAttribute('transform', 'scale('+side+' 1)');
    path.setAttribute('fill', 'currentColor');
    if (side === -1) path.setAttribute('opacity', '.77');
    svg.append(path);
  }
  const head = document.createElementNS(svg.namespaceURI, 'ellipse');
  for (const [key, value] of Object.entries({ cy: 13, rx: 8.5, ry: 11, fill: 'currentColor' })) head.setAttribute(key, value);
  svg.append(head);
  return svg;
}
const presets = [
  { label: 'Narrow', value: 'narrow', shoulders: 17, waist: 11, hips: 15, limb: 3 },
  { label: 'Balanced', value: 'balanced', shoulders: 22, waist: 14, hips: 18, limb: 5 },
  { label: 'Broad', value: 'broad', shoulders: 28, waist: 16, hips: 19, limb: 8 }
];

function demoRange(id, label, value, onInput) {
  return createRangeField({ id, label, value, min: -100, max: 100, step: 1, onInput, numberInput: {}, updateTrack: syncRange });
}

// Only this specimen knows the shape of the reference image. A live viewer
// can supply its own picks and highlight the corresponding mesh instead.
function regionMap(disabled, pick) {
  const map = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  map.setAttribute('class', 'creator-zones');
  map.setAttribute('viewBox', '0 0 1024 1536');
  map.setAttribute('aria-hidden', 'true');
  const halves = {
    shoulders: 'M280 384 Q280 245 389 246 L418 277 Q368 300 365 352 Z',
    arms: 'M280 384 L365 352 Q383 416 324 498 L258 471 Z',
    waist: 'M365 465 Q385 504 378 562 Q457 584 512 584 L512 468 Z',
    hips: 'M378 562 Q457 584 512 584 L512 680 Q443 676 345 710 Z',
    thighs: 'M345 710 Q443 676 512 680 Q507 846 470 958 L350 958 Q318 829 345 710Z',
    calves: 'M350 996 L470 996 Q445 1145 410 1310 L330 1310 Q310 1107 350 996Z'
  };
  for (const [key, d] of Object.entries(halves)) {
    const group = document.createElementNS(map.namespaceURI, 'g');
    group.dataset.region = key;
    if (!disabled) group.addEventListener('click', () => pick(key));
    const path = document.createElementNS(map.namespaceURI, 'path');
    path.setAttribute('d', d);
    const mirror = path.cloneNode();
    mirror.setAttribute('transform', 'translate(1024 0) scale(-1 1)');
    group.append(path, mirror);
    map.append(group);
  }
  if (!disabled) map.classList.add('interactive');
  return map;
}

function regionExample({ state, disabled, report }) {
  const view = mannequin();
  const value = state === 'Selected' ? 'waist' : '';
  const map = regionMap(disabled, key => { select(key); highlight(key); });
  function highlight(key) {
    for (const area of map.children) area.classList.toggle('selected', area.dataset.region === key);
    report(regions.find(r => r.value === key)?.label ?? 'None');
  }
  const { root, select } = createRegionSelector({
    label: 'Body regions', options: regions, value, disabled, onChange: highlight
  });
  view.append(map, root);
  highlight(value);
  const clear = button('Clear selection', () => { select(''); highlight(''); });
  clear.disabled = disabled;
  return stack(view, clear);
}

function toolbarExample({ state, report }) {
  const view = mannequin();
  const heading = el('div', 'creator-stack');
  const toolbar = createContextToolbar({ label: 'Shape controls', content: heading,
    onDismiss() { toolbar.root.hidden = true; report('Closed'); last?.focus(); }
  });
  let last;
  function show(index) {
    const item = regions[index];
    toolbar.root.hidden = false;
    toolbar.position(item.point);
    heading.replaceChildren(demoRange('preview-local', item.label, values[index], v => {
      values[index] = v;
      report(item.label + ' ' + v);
    }));
    report(item.label + ' ' + values[index]);
  }
  const values = [15,0,-8,0,6,0];
  // Leave room for the popup between the two targets, even in portrait.
  const selected = state === 'Lower' ? 5 : 0;
  const { root } = createRegionSelector({ label: 'Adjustment location', options: [regions[0], regions[5]], value: regions[selected].value,
    onChange: key => {
      last = root.querySelector('[aria-pressed=true]');
      show(regions.findIndex(r => r.value === key));
    }
  });
  last = root.querySelector('[aria-pressed=true]');
  view.append(root, toolbar.root);
  show(selected);
  return view;
}

function sheetExample({ state, report }) {
  const view = el('div', 'creator-sheet-view');
  const summary = demoRange('sheet-width', 'Shoulder width', 12);
  const content = stack(demoRange('sheet-height', 'Shoulder height', -5),
    createSideSelector({ id: 'sheet-side' }));
  const sheet = createBottomSheet({ id: 'example-sheet', label: 'Shoulders', value: state.toLowerCase(),
    summary, content, onChange: report });
  view.append(mannequin(), sheet.root);
  report(state.toLowerCase());
  return view;
}

function compareExample({ report, disabled, onDispose }) {
  const view = el('div', 'creator-compare');
  const status = el('strong');
  const baseline = thumbnail(presets[0]), draft = thumbnail(presets[2]);
  function switchView(original) {
    status.textContent = original ? 'Baseline' : 'Draft';
    view.replaceChildren(original ? baseline : draft, status);
    report(status.textContent);
  }
  const held = createHoldButton({ label: 'Hold to compare', disabled, onChange: switchView });
  onDispose(held.dispose);
  switchView(false);
  return stack(view, held.root);
}

function measureExample({ state, report }) {
  const view = mannequin();
  const rows = [
    ['Chest', 101, .363,.637,.234,'right'],
    ['Waist', 81, .394,.606,.35,'left'],
    ['Hips', 97, .365,.635,.426,'right'],
    ['Thigh', 57, .35,.493,.535,'left']
  ];
  const overlay = createMeasurementOverlay({ label: 'Sample circumferences', items: [] });
  view.append(overlay.root);
  function paint(unit) {
    for (const [id, cm, start, end, y, side] of rows) {
      const n = unit === 'cm' ? cm : (cm / 2.54).toFixed(1);
      overlay.update({ id, text: id + ' · ' + n + ' ' + unit, start, end, y, side,
        hidden: state === 'Waist only' && id !== 'Waist' });
    }
    report((state === 'Waist only' ? '1 label' : '4 labels') + ' · ' + unit);
  }
  paint('cm');
  return stack(view, createChoiceGroup({ id:'sample-tape-unit', label:'Display units', variant:'segments', value:'cm',
    options:[{label:'Centimetres',value:'cm'},{label:'Inches',value:'in'}], onChange:paint }));
}

export const creatorExamples = [
  {
    id:'xy-pad', symbol:'XY', name:'XY adjustment pad',
    description:'Drag the point to change two values at once, or enter each value below.',
    states:['Default','Offset','Disabled'], value:'0, 0', stateValues:{Offset:'25, −35'},
    detail:'Configure the two axes independently. Arrow keys move one step, Shift moves ten and Home restores the starting pair. Use setValue for external updates.',
    code:"createXYPad({ id: 'size', label: 'Size', x: { label: 'Width' }, y: { label: 'Height' }, onInput: preview, onChange: commit })",
    render:({state, disabled, report}) => createXYPad({ id:'sample-xy',label:'Size', disabled,
      x:{ label:'Width', low:'Narrow', high:'Wide', value:state==='Offset'?25:0 },
      y:{ label:'Height', low:'Short', high:'Tall', value:state==='Offset'?-35:0 },
      onInput:({x,y})=>report(x+', '+y)
    }).root
  },
  {
    id:'region-selector',symbol:'◎',name:'Anatomical region selector',
    description:'Tap a body region or its label to highlight it. You can also use Tab and Enter.',
    states:['Default','Selected','Disabled'],value:'None',stateValues:{Selected:'Waist'},
    detail:'Overlay caller-supplied landmarks on a positioned surface. Use normalized coordinates, update them with position(key, point) or hide a point with null. The host owns surface picking and highlighting.',
    code:"createRegionSelector({ label: 'Regions', options: [{ value:'arm', label:'Arm', point:{ x:.3, y:.28 } }], onChange: select })",
    render:regionExample
  },
  {
    id:'context-toolbar',symbol:'⋮',name:'Floating contextual toolbar',
    description:'Select a different point to move the toolbar. Each region keeps its own sample adjustment.',
    states:['Upper','Lower'],initialState:'Upper',detail:'Pass any controls as content. position({ x, y }) moves the panel above or below a normalized anchor. Return focus in onDismiss.',
    code:"createContextToolbar({ label:'Shape controls', anchor:{ x:.6, y:.2 }, content: field, onDismiss: close })",
    render:toolbarExample
  },
  {
    id:'bottom-sheet',symbol:'▂',name:'Mobile bottom sheet',
    description:'Swipe the handle up or down, tap it, or use the arrows. Escape collapses the sheet.',
    states:['Collapsed','Partial','Expanded'],initialState:'Partial',
    detail:'Supply a summary for the middle position and additional content for the expanded position. Mount inside a positioned container.',
    code:"createBottomSheet({ id:'controls', label:'Shoulders', summary: width, content: details, value:'partial', onChange: resize })",
    render:sheetExample
  },
  {
    id:'symmetry',symbol:'↔',name:'Symmetry selector',
    description:'Choose which side receives the next edit. Left and right refer to the subject.',
    states:['Default','Disabled'],value:'Both',
    detail:'This is a preset of the shared segmented choice group. The editor applies the side selection to its own values.',
    code:"createSideSelector({ id:'arm-side', value:'both', onChange: chooseSide })",
    render:({disabled,report})=>createSideSelector({ id:'preview-side',label:'Apply adjustments to', disabled,
      onChange:side=>report(side[0].toUpperCase()+side.slice(1)) })
  },
  {
    id:'parameter-lock',symbol:'▣',name:'Parameter lock',
    description:'Lock the height to disable the field and its stepper. Unlock to resume editing.',
    states:['Default','Locked','Disabled'],value:'178 cm',
    detail:'The lock emits a Boolean. The host owns restrictions on related parameters. A disabled fieldset prevents editing the example.',
    code:"createParameterLock({ label:'height', locked:false, onChange: locked => { fields.disabled = locked; } })",
    render:({state,disabled,report})=>{
      const fields=el('fieldset','creator-fields');
      let height='178';
      function lock(locked) {
        fields.disabled=locked||disabled;
        report((height || '—')+' cm · '+(locked?'Locked':'Unlocked'));
      }
      fields.append(createNumberField({ id:'lock-height',label:'Height',unit:'cm',stepper:true,value:178,min:80,max:250,step:1,
        onInput:value=>{height=value;lock(false);} }));
      lock(state==='Locked');
      return stack(fields,createParameterLock({label:'height',locked:state==='Locked',disabled,onChange:lock}).root);
    }
  },
  {
    id:'hold-compare',symbol:'◐',name:'Hold to compare',
    description:'Hold the button, Space or Enter to see the baseline silhouette. Release to return to the draft.',
    states:['Default','Disabled'],value:'Draft',detail:'Swap the displayed content on press and restore it on release, cancellation, blur or Escape. Dispose on unmount.',
    code:"createHoldButton({ label:'Hold to compare', onChange: showBaseline })",render:compareExample
  },
  {
    id:'orientation',symbol:'◈',name:'Camera orientation',
    description:'Drag the cube horizontally or choose a view. Double-click to face front.',
    states:['Default','Angled','Disabled'],value:'Front',stateValues:{Angled:'Front right · 45°'},
    detail:'Angles are degrees clockwise from front. Use arrow keys for 15°, Shift for 1°, Page Up or Down for 45° and Home to reset. Feed viewer changes to setAngle.',
    code:"createOrientation({ label:'Camera angle', angle:0, onInput: orbit })",
    render:({disabled,state,report})=>createOrientation({label:'Camera angle',angle:state==='Angled'?45:0,disabled,onInput:n=>report(describeAngle(n))}).root
  },
  {
    id:'visual-presets',symbol:'▥',name:'Visual preset picker',
    description:'Choose a starting build from sample silhouettes using touch or the arrow keys.',
    states:['Default','Disabled'],value:'Balanced',
    detail:'Supply a DOM node for each thumbnail, such as a rendered image with empty alt text. Values use the same native radio group as other choices.',
    code:"createVisualPicker({ id:'build', label:'Build', options: thumbnails, value:'balanced', onChange: choose })",
    render:({disabled,report})=>createVisualPicker({id:'demo-presets',label:'Starting build',value:'balanced',disabled,
      options:presets.map(p=>({...p,media:thumbnail(p)})),onChange:v=>report(presets.find(p=>p.value===v).label)})
  },
  {
    id:'thumbnail-select',symbol:'⌄',name:'Thumbnail dropdown',
    description:'Preview an image from a compact grid before committing the selection.',
    value:'Balanced',
    detail:'Supply an image with descriptive alternative text for each option. Arrow keys move focus and Enter selects the focused option.',
    code:"createThumbnailDropdown({ id: 'preset', label: 'Starting build', options, value: 'balanced', onChange: choose })",
    render:({report})=>createThumbnailDropdown({id:'demo-thumbnails',label:'Starting build',value:'balanced',columns:3,
      options:presets.map(preset=>{
        const image=el('img');
        const outline=new XMLSerializer().serializeToString(thumbnail(preset));
        image.src='data:image/svg+xml,'+encodeURIComponent(outline);
        image.alt=preset.label;
        return {value:preset.value,media:image};
      }),onChange:value=>report(presets.find(preset=>preset.value===value).label)})
  },
  {
    id:'scrub-field',symbol:'⇆',name:'Scrubbable number field',
    description:'Drag the value or grip sideways to adjust it. Tap the number to type an exact value.',
    states:['Default','Disabled'],value:'42',unit:' cm',
    detail:'Set pixelsPerStep to control sensitivity. Pointer cancellation restores the starting value. Use setValue to synchronize another control.',
    code:"createScrubField({ id:'length', label:'Length', min:10, max:80, step:.1, unit:'cm', value:42, onInput: preview })",
    render:({disabled,report})=>createScrubField({id:'sample-length',label:'Length',value:42,min:10,max:80,step:.1,unit:'cm',disabled,onInput:report}).root
  },
  {
    id:'fine-adjust',symbol:'±',name:'Fine adjustment',
    description:'Use − and + for whole steps. Switch on Fine for tenths without losing your current value.',
    states:['Default','Fine','Disabled'],value:'25.0',unit:' mm',
    detail:'Set the regular step to a multiple of the fine step. Use format for units and setValue for changes made elsewhere.',
    code:"createFineAdjust({ label:'Offset', value:25, min:0, max:50, step:1, fineStep:.1, onInput: apply })",
    render:({state,disabled,report})=>stack(el('strong','atlas-field-label','Offset'),createFineAdjust({label:'offset',value:25,min:0,max:50,
      fine:state==='Fine',disabled,format:n=>n.toFixed(1)+' mm',onInput:n=>report(n.toFixed(1))}).root)
  },
  {
    id:'precision-range',symbol:'±',name:'Precision slider',
    description:'Drag or type a value. Tap ± to switch to small, repeatable steps and a reset for this value.',
    states:['Default','Disabled'],value:'178',unit:' cm',
    detail:'The amount between the buttons is the step size. Turn Fine off for whole units. Reset returns only this field to its configured baseline.',
    code:"createPrecisionRange({ id:'height', label:'Height', unit:'cm', min:80, max:250, value:178, resetValue:178, onInput: apply, updateTrack:syncRange }).root",
    render:({disabled,report})=>createPrecisionRange({id:'sample-precision',label:'Height',unit:'cm',min:80,max:250,
      value:178,disabled,onInput:report,updateTrack:syncRange}).root
  },
  {
    id:'measurement-overlay',symbol:'↦',name:'Measurement overlay',
    description:'Inspect sample circumference labels and switch between centimetres and inches.',
    states:['All','Waist only'],initialState:'All',
    detail:'Position dimension lines using fractions of the parent width and height. The caller supplies formatted measurements and projected endpoints. The sample numbers are illustrative.',
    code:"createMeasurementOverlay({ label:'Dimensions', items:[{ id:'waist', start:.39, end:.61, y:.35, text:'Waist · 81 cm' }] })",
    render:measureExample
  }
].map(example => ({ group:'Creator controls', reset:true, ...example }));
