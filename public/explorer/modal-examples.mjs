import { createNumberField } from '../inputs.mjs';
import { createModal } from '../modal.mjs';

function button(label, action, className = '') {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.className = className;
  if (action) control.addEventListener('click', action);
  return control;
}

export function renderModalExample({ state, report }) {
  const mount = document.createElement('div');
  const isConfirmation = state === 'Confirmation';
  const launch = button(isConfirmation ? 'Open confirmation' : 'Edit check-in', () => {
    modal.open(launch);
    report('Open');
  }, 'sw-primary');
  launch.setAttribute('aria-haspopup', 'dialog');
  launch.setAttribute('aria-controls', 'preview-modal');

  const actions = document.createDocumentFragment();
  const cancel = button(isConfirmation ? 'Keep editing' : 'Cancel', () => modal.close());
  actions.append(cancel);

  let form;
  if (isConfirmation) {
    actions.append(button('Discard draft', () => modal.close('Draft discarded in preview'), 'sw-primary'));
  } else {
    form = document.createElement('form');
    form.id = 'modal-check-in';
    form.className = 'demo-modal-form';
    form.append(
      createNumberField({ id: 'modal-weight', label: 'Weight', value: 78.6, min: 1, step: .1, unit: 'kg' }),
      createNumberField({ id: 'modal-waist', label: 'Waist', value: 82, min: 1, step: .1, unit: 'cm' })
    );
    const fields = form.querySelectorAll('input');
    for (const input of fields) {
      input.required = true;
      input.defaultValue = input.value;
    }
    const save = button('Save check-in', undefined, 'sw-primary');
    save.type = 'submit';
    save.setAttribute('form', form.id);
    actions.append(save);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(form);
      for (const input of fields) input.defaultValue = input.value;
      modal.close(`${values.get('modal-weight')} kg · ${values.get('modal-waist')} cm`);
    });
  }

  const modal = createModal({
    id: 'preview-modal', title: isConfirmation ? 'Discard this draft?' : 'Edit check-in',
    description: isConfirmation ? 'Unsaved edits to this physique will be lost.' : 'Update the weight and waist for this sample check-in.',
    content: form, actions, initialFocus: isConfirmation ? cancel : form.querySelector('input'),
    onClose: result => {
      form?.reset();
      report(result || 'Closed');
    }
  });
  mount.append(launch, modal.dialog);
  return mount;
}
