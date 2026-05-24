export function parseJson(value, fallback) {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }

  return value ?? fallback;
}

export function normalizeResult(value, fallback) {
  const data = parseJson(value, fallback);
  return {
    ...fallback,
    ...data,
    sections: Array.isArray(data?.sections) ? data.sections : [],
    variants: Array.isArray(data?.variants) ? data.variants : [],
    tags: Array.isArray(data?.tags) ? data.tags : [],
    fallback: Boolean(data?.fallback),
  };
}

export function normalizeGallery(value) {
  const data = parseJson(value, []);
  if (!Array.isArray(data)) return [];
  return data.map((item) => ({
    id: Number(item?.id) || 0,
    owner: item?.owner || '',
    title: item?.title || 'Untitled',
    mode: item?.mode || '',
    language: item?.language || 'en',
    tags: Array.isArray(item?.tags) ? item.tags : [],
    preview: item?.preview || '',
    created_at: item?.created_at || '',
  }));
}

export function shortAddress(address) {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
