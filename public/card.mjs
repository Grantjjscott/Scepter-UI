export function createCard({ title, description, content, actions, compact = false, headingLevel = 3 }) {
  const card = document.createElement('article');
  card.className = 'atlas-card';
  card.classList.toggle('atlas-card--compact', compact);

  const header = document.createElement('header');
  header.className = 'atlas-card-header';
  const heading = document.createElement(`h${headingLevel}`);
  heading.className = 'atlas-card-title';
  heading.textContent = title;
  header.append(heading);
  if (description) {
    const subtitle = document.createElement('p');
    subtitle.className = 'atlas-card-description';
    subtitle.textContent = description;
    header.append(subtitle);
  }
  card.append(header);

  if (content) {
    const body = document.createElement('div');
    body.className = 'atlas-card-body';
    body.append(content);
    card.append(body);
  }
  if (actions) {
    const footer = document.createElement('footer');
    footer.className = 'atlas-card-actions';
    footer.append(actions);
    card.append(footer);
  }
  return card;
}
