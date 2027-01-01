import { button, el } from '../dom.mjs';
import { createChoiceGroup } from '../inputs.mjs';
import { renderModalExample } from './modal-examples.mjs';

function overview() {
  const metrics = el('dl','motion-demo-metrics');
  for (const [label,value] of [['Latest weight','82.4 kg'],['Waist','84 cm']]) {
    const metric = el('div');
    metric.append(el('dt','',label),el('dd','',value));
    metrics.append(metric);
  }
  return metrics;
}

function checkIns() {
  const entries = el('ul','motion-demo-check-ins');
  for (const [date,weight] of [['31 Dec','82.4 kg'],['18 Dec','83.1 kg'],['5 Dec','83.6 kg']]) {
    const row = el('li');
    row.append(el('span','',date),el('strong','',weight));
    entries.append(row);
  }
  return entries;
}

const views = [
  {value:'overview',label:'Overview',render:overview},
  {value:'check-ins',label:'Check-ins',render:checkIns}
];

export function renderMotionExample(context) {
  if (context.state === 'Modal') return renderModalExample({...context,state:'Form'});
  const demo = el('div','motion-demo');
  const stage = el('div','motion-demo-stage');
  let active = 0;
  let direction = 'forward';

  function show(index) {
    const view = views[index];
    if (index !== active) direction = index > active ? 'forward' : 'back';
    active = index;
    const panel = el('section','motion-demo-panel');
    panel.dataset.motion = 'view';
    panel.dataset.motionDirection = direction;
    panel.append(el('h3','',view.label),view.render());
    stage.replaceChildren(panel);
    context.report(view.label);
  }

  const navigation = createChoiceGroup({
    id:'motion-example-view',label:'Preview view',variant:'segments',
    value:views[active].value,options:views,
    onChange:value => show(views.findIndex(view => view.value === value))
  });
  const controls = el('div','motion-demo-controls');
  const slow = button('Slow preview',() => {
    const enabled = slow.getAttribute('aria-pressed') !== 'true';
    slow.setAttribute('aria-pressed',String(enabled));
    demo.dataset.slow = String(enabled);
    show(active);
  });
  slow.setAttribute('aria-pressed','false');
  controls.append(button('Replay transition',() => show(active)),slow);
  const reduced = el('p','motion-demo-reduced','Reduced motion is enabled. Views switch instantly.');
  demo.append(navigation,stage,controls,reduced);
  show(active);
  return demo;
}
