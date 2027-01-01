export function createModal({ id, title, description, content, actions, initialFocus, onClose }) {
  const dialog = document.createElement('dialog');
  dialog.id = id;
  dialog.className = 'atlas-modal';
  dialog.setAttribute('aria-labelledby', `${id}-title`);

  const header = document.createElement('header');
  header.className = 'atlas-modal-header';
  const copy = document.createElement('div');
  const heading = document.createElement('h2');
  heading.id = `${id}-title`;
  heading.textContent = title;
  copy.append(heading);
  if (description) {
    const subtitle = document.createElement('p');
    subtitle.id = `${id}-description`;
    subtitle.textContent = description;
    dialog.setAttribute('aria-describedby', subtitle.id);
    copy.append(subtitle);
  }
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'atlas-modal-dismiss';
  dismiss.setAttribute('aria-label', 'Close dialog');
  dismiss.textContent = '×';
  header.append(copy, dismiss);
  dialog.append(header);

  if (content) {
    const body = document.createElement('div');
    body.className = 'atlas-modal-body';
    body.append(content);
    dialog.append(body);
  }
  if (actions) {
    const footer = document.createElement('footer');
    footer.className = 'atlas-modal-actions';
    footer.append(actions);
    dialog.append(footer);
  }

  let opener;
  function open(trigger = document.activeElement) {
    if (dialog.open) return;
    opener = trigger;
    dialog.returnValue = '';
    dialog.showModal();
    if (initialFocus && dialog.contains(initialFocus)) initialFocus.focus();
  }

  function close(result = '') {
    if (dialog.open) dialog.close(result);
  }

  dismiss.addEventListener('click', () => close());
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    onClose?.(dialog.returnValue);
  });

  return { dialog, open, close };
}
