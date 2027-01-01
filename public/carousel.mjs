export function createCarousel({ id, title, items }) {
  const section = document.createElement('section');
  section.className = 'atlas-carousel';
  section.setAttribute('aria-labelledby', `${id}-title`);
  section.setAttribute('aria-roledescription', 'carousel');

  const header = document.createElement('header');
  header.className = 'atlas-carousel-header';
  const heading = document.createElement('h3');
  heading.id = `${id}-title`;
  heading.textContent = title;
  const controls = document.createElement('div');
  controls.className = 'atlas-carousel-controls';
  const count = document.createElement('span');
  count.className = 'atlas-carousel-count';
  count.setAttribute('role', 'status');
  count.setAttribute('aria-atomic', 'true');

  function button(text, arrow, arrowFirst = false) {
    const control = document.createElement('button');
    control.type = 'button';
    control.setAttribute('aria-label', `${text} card`);
    control.setAttribute('aria-controls', `${id}-track`);
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = arrow;
    if (arrowFirst) control.append(icon, text);
    else control.append(text, icon);
    return control;
  }
  const previous = button('Previous', '←', true);
  const next = button('Next', '→');
  controls.append(count, previous, next);
  header.append(heading, controls);

  const track = document.createElement('div');
  track.className = 'atlas-carousel-track';
  track.id = `${id}-track`;
  track.tabIndex = 0;
  track.setAttribute('role', 'group');
  track.setAttribute('aria-label', `${title} cards`);
  const slides = items.map((item, index) => {
    const slide = document.createElement('div');
    slide.className = 'atlas-carousel-slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} of ${items.length}`);
    slide.append(item);
    track.append(slide);
    return slide;
  });
  section.append(header, track);

  const maxScroll = () => track.scrollWidth - track.clientWidth;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scrollTo = left => track.scrollTo({ left, behavior: motion.matches ? 'instant' : 'smooth' });

  function refresh() {
    const left = track.scrollLeft;
    const right = maxScroll();
    const focused = document.activeElement;
    previous.disabled = left <= 1;
    next.disabled = left >= right - 1;
    if (focused === previous && previous.disabled && !next.disabled) next.focus({ preventScroll: true });
    if (focused === next && next.disabled && !previous.disabled) previous.focus({ preventScroll: true });
    const bounds = track.getBoundingClientRect();
    if (!bounds.width) return;
    const visible = slides.flatMap((slide, index) => {
      const card = slide.getBoundingClientRect();
      const width = Math.min(card.right, bounds.right) - Math.max(card.left, bounds.left);
      return width >= Math.min(card.width, bounds.width) - 1 ? [index + 1] : [];
    });
    if (!visible.length) return;
    const first = visible[0];
    const last = visible.at(-1);
    const message = `${first === last ? first : `${first}–${last}`} of ${items.length}`;
    if (count.textContent !== message) count.textContent = message;
  }

  function move(step) {
    const left = track.scrollLeft;
    const edge = maxScroll();
    const origin = track.getBoundingClientRect().left;
    const stops = [0, ...slides.map(slide => Math.min(edge, slide.getBoundingClientRect().left - origin + left)), edge];
    const target = step > 0 ? stops.find(position => position > left + 1) : stops.findLast(position => position < left - 1);
    if (target !== undefined) scrollTo(target);
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', refresh, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.target !== track) return;
    switch (event.key) {
      case 'ArrowLeft': move(-1); break;
      case 'ArrowRight': move(1); break;
      case 'Home': scrollTo(0); break;
      case 'End': scrollTo(maxScroll()); break;
      default: return;
    }
    event.preventDefault();
  });

  if (slides.length) {
    const observer = new ResizeObserver(() => {
      if (track.isConnected) refresh();
      else observer.disconnect();
    });
    observer.observe(track);
  } else {
    track.hidden = true;
    previous.hidden = next.hidden = true;
    count.textContent = 'No cards';
  }
  return section;
}
