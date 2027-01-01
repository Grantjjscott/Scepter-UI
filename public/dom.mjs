export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function button(label, action = () => {}, primary = false) {
  const node = el('button', primary ? 'sw-primary' : '', label);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

export function link(label, href) {
  const node = el('a', '', label);
  node.href = href;
  return node;
}
