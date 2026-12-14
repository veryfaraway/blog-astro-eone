const SITE_ORIGIN = 'https://blog.eone.one';

/**
 * Normalize internal anchor hrefs to include a trailing slash before any
 * query string or fragment, matching Astro's directory build output and
 * avoiding 301 redirects from non-trailing-slash links.
 */
function normalizeInternalHref(href) {
  let origin = '';
  let rest = '';

  if (href.startsWith('/') && !href.startsWith('//')) {
    rest = href;
  } else if (href.startsWith(`${SITE_ORIGIN}/`)) {
    origin = SITE_ORIGIN;
    rest = href.slice(SITE_ORIGIN.length);
  } else {
    return href;
  }

  const queryIndex = rest.indexOf('?');
  const hashIndex = rest.indexOf('#');
  let splitIndex = -1;
  if (queryIndex !== -1 && hashIndex !== -1) {
    splitIndex = Math.min(queryIndex, hashIndex);
  } else {
    splitIndex = Math.max(queryIndex, hashIndex);
  }

  const pathname = splitIndex === -1 ? rest : rest.slice(0, splitIndex);
  const suffix = splitIndex === -1 ? '' : rest.slice(splitIndex);

  if (!pathname || pathname === '/' || pathname.endsWith('/')) {
    return href;
  }

  const lastSegment = pathname.split('/').pop() || '';
  if (lastSegment.includes('.')) {
    return href;
  }

  return `${origin}${pathname}/${suffix}`;
}

function visit(node) {
  if (!node || typeof node !== 'object') return;

  if (
    node.type === 'element' &&
    node.tagName === 'a' &&
    typeof node.properties?.href === 'string'
  ) {
    node.properties.href = normalizeInternalHref(node.properties.href);
  }

  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      visit(child);
    }
  }
}

export default function rehypeTrailingSlash() {
  return (tree) => {
    visit(tree);
  };
}
