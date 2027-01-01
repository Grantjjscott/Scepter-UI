const categories = ['Training baseline', 'Muscle gain', 'Fat loss', 'Reference body'];
let library;

function physiqueLibrary() {
  library ??= Array.from({ length: 50_000 }, (_, index) => {
    const number = String(index + 1).padStart(5, '0');
    const label = `Physique ${number}`;
    const description = categories[index % categories.length];
    return { value: `physique-${number}`, label, description, search: `${label} ${description}`.toLowerCase() };
  });
  return library;
}

export async function loadDemoPhysiques({ query, cursor, limit, signal }) {
  signal.throwIfAborted();
  const entries = physiqueLibrary();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = terms.length ? entries.filter(entry => terms.every(term => entry.search.includes(term))) : entries;
  const offset = cursor === null ? 0 : Number(cursor);
  const end = offset + limit;
  return {
    options: matches.slice(offset, end),
    total: matches.length,
    nextCursor: end < matches.length ? String(end) : null
  };
}
