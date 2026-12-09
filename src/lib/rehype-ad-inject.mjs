/**
 * Injects lazy-loaded display ad units inside long posts.
 *
 * PostLayout receives the body through a single <slot />, so the layout can only
 * reach the top and bottom of an article. Placing units mid-article from there
 * is impossible without editing every MDX file, hence this plugin.
 *
 * It emits the <ins data-ad-lazy="true"> element only. BaseLayout upgrades it to
 * class="adsbygoogle" and calls push() when the reader scrolls near it, keeping
 * Active View and RPM healthy.
 */

/** Posts shorter than this get the top and bottom units only. */
const MIN_TEXT_LENGTH = 1500;

/** Below this there is not enough structure to have a sensible middle. */
const MIN_HEADINGS = 3;

/** Long-form guides above these thresholds receive two mid-article units. */
const LONG_TEXT_LENGTH = 4000;
const LONG_HEADINGS = 5;

function textLength(node) {
  if (node.type === 'text') return node.value.length;
  if (!node.children) return 0;
  let total = 0;
  for (const child of node.children) total += textLength(child);
  return total;
}

function adNode(client, slot) {
  return {
    type: 'element',
    tagName: 'div',
    properties: {
      className: [
        'ad-slot',
        'ad-slot--display',
        'not-prose',
        'w-full',
        'max-w-[756px]',
        'mx-auto',
        'my-10',
      ],
      dataPagefindIgnore: '',
    },
    children: [
      {
        type: 'element',
        tagName: 'span',
        properties: {
          className: ['ad-slot-label'],
          ariaHidden: 'true',
        },
        children: [{ type: 'text', value: 'AD' }],
      },
      {
        type: 'element',
        tagName: 'ins',
        properties: {
          dataAdLazy: 'true',
          style: 'display:block',
          dataAdClient: client,
          dataAdSlot: slot,
          dataAdFormat: 'auto',
          dataFullWidthResponsive: 'true',
        },
        children: [],
      },
    ],
  };
}

function isInteractiveWidget(node) {
  return (
    node?.type === 'mdxJsxFlowElement' &&
    /(SeatMap|TripMap)$/.test(node.name || '')
  );
}

function isSkippableNode(node) {
  return (
    (node?.type === 'text' && !node.value.trim()) ||
    (node?.type === 'element' && node.tagName === 'hr')
  );
}

function isAdjacentToWidget(children, h2Index) {
  for (let i = h2Index - 1; i >= 0; i--) {
    const node = children[i];
    if (isSkippableNode(node)) continue;
    if (isInteractiveWidget(node)) return true;
    break;
  }

  let seen = 0;
  for (let i = h2Index + 1; i < children.length; i++) {
    const node = children[i];
    if (isSkippableNode(node)) continue;
    if (node.type === 'element' && node.tagName === 'h2') break;
    if (isInteractiveWidget(node)) return true;
    seen += 1;
    if (seen >= 2) break;
  }

  return false;
}

function pickNearestPos(candidates, target) {
  let bestPos = 0;
  for (let i = 1; i < candidates.length; i++) {
    if (Math.abs(candidates[i] - target) < Math.abs(candidates[bestPos] - target)) {
      bestPos = i;
    }
  }
  return bestPos;
}

export default function rehypeAdInject(options = {}) {
  const { client, slot } = options;

  // No credentials, no markup — same contract as AdSlot.astro.
  if (!client || !slot) return () => {};

  return (tree) => {
    const children = tree.children;
    const totalLength = textLength(tree);
    if (totalLength < MIN_TEXT_LENGTH) return;

    // A post that places <AdSlot /> by hand keeps control of its own body.
    const hasManualSlot = children.some(
      (node) => node.type === 'mdxJsxFlowElement' && node.name === 'AdSlot'
    );
    if (hasManualSlot) return;

    const headings = [];
    for (let i = 0; i < children.length; i++) {
      const node = children[i];
      if (node.type === 'element' && node.tagName === 'h2') headings.push(i);
    }
    if (headings.length < MIN_HEADINGS) return;

    // Skip the first and last headings so units stay clear of top/bottom slots,
    // and avoid placing ads directly before or right above interactive maps.
    const candidates = headings
      .slice(1, -1)
      .filter((idx) => !isAdjacentToWidget(children, idx));
    if (candidates.length === 0) return;
    const insertIndices = [];

    if (totalLength >= LONG_TEXT_LENGTH && headings.length >= LONG_HEADINGS && candidates.length >= 3) {
      const pos1 = pickNearestPos(candidates, children.length / 3);
      let pos2 = pickNearestPos(candidates, (children.length * 2) / 3);

      // Keep at least one full H2 section between the two mid-article slots.
      if (pos2 < pos1 + 2) {
        pos2 = pos1 + 2;
      }

      insertIndices.push(candidates[pos1]);
      if (pos2 < candidates.length) {
        insertIndices.push(candidates[pos2]);
      }
    } else {
      // Slightly above the geometric midpoint (40%) for better reader reach.
      const pos = pickNearestPos(candidates, children.length * 0.4);
      insertIndices.push(candidates[pos]);
    }

    // Splice from back to front so earlier indices stay valid.
    for (let i = insertIndices.length - 1; i >= 0; i--) {
      children.splice(insertIndices[i], 0, adNode(client, slot));
    }
  };
}
