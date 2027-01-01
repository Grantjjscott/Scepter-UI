import { mountWorkbench } from './workbench.mjs';

mountWorkbench();

const minimal = document.querySelector('#minimal-toggle');
minimal.addEventListener('click', () => {
  const active = document.body.classList.toggle('atlas-minimal');
  minimal.setAttribute('aria-pressed', String(active));
});
