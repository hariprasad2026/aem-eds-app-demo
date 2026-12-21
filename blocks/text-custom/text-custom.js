// block options (side panel) that set the reading direction of the whole block
const DIRECTIONS = {
  'dir-ltr': 'ltr',
  'dir-rtl': 'rtl',
};

// rich text editor toolbar defined in _text-custom.json (filters)
const RTE_FILTER = 'text-custom-rte';

// Edge Delivery drops inline colour styles on publish, but keeps links. Authors
// colour selected text by linking it to "#color-<name>" or "#color-<hex>".
const COLOR_LINK = /^#color-([a-z0-9-]+)$/i;
const NAMED_COLORS = ['blue', 'dark-blue', 'charcoal', 'grey', 'white', 'red', 'green'];
const HEX_COLOR = /^([0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * Turns "#color-…" links into coloured spans.
 * @param {Element} block The block element
 */
function decorateTextColors(block) {
  // match on the #fragment only: AEM may save the link with the page path
  // in front of it (e.g. /content/site/page.html#color-red)
  block.querySelectorAll('a[href*="#color-"]').forEach((a) => {
    const href = a.getAttribute('href');
    const [, value] = href.slice(href.indexOf('#')).match(COLOR_LINK) || [];
    const name = value && value.toLowerCase();
    const span = document.createElement('span');
    if (NAMED_COLORS.includes(name)) {
      span.className = `text-color text-color-${name}`;
    } else if (name && HEX_COLOR.test(name)) {
      span.className = 'text-color';
      span.style.color = `#${name}`;
    } else {
      return; // unknown colour: leave the link as authored so it is noticed
    }
    span.append(...a.childNodes);
    a.replaceWith(span);
  });
}

/**
 * Points the Universal Editor rich text editor of the "text" field at this
 * block's toolbar configuration. Only has an effect in the editor, where the
 * instrumentation attributes are present.
 * @param {Element} block The block element
 */
function setRichtextFilter(block) {
  block.querySelectorAll('[data-aue-prop="text"]').forEach((el) => {
    el.dataset.aueFilter = RTE_FILTER;
  });
  // not yet grouped by editor-support-rte.js; carried over to data-aue-filter
  block.querySelectorAll('[data-richtext-prop="text"]').forEach((el) => {
    el.dataset.richtextFilter = RTE_FILTER;
  });
}

const TEXT_ELEMENTS = 'p, h1, h2, h3, h4, h5, h6, li, blockquote, pre, td, th';

/**
 * Lets the browser pick the reading direction of each paragraph from its text
 * (Arabic, Hebrew, … read right to left), unless the author set one.
 * @param {Element} block The block element
 */
function decorateDirection(block) {
  block.querySelectorAll(TEXT_ELEMENTS).forEach((el) => {
    if (!el.hasAttribute('dir') && !el.closest('[dir]:not(html)')) el.dir = 'auto';
  });
}

/**
 * Wraps tables so wide ones scroll horizontally instead of breaking the layout.
 * @param {Element} block The block element
 */
function wrapTables(block) {
  block.querySelectorAll('table').forEach((table) => {
    if (table.parentElement.classList.contains('text-custom-table')) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'text-custom-table';
    table.replaceWith(wrapper);
    wrapper.append(table);
  });
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default function decorate(block) {
  // the rich text lives in the single cell of the single row; keep the
  // structure intact so Universal Editor instrumentation keeps working
  const body = block.querySelector(':scope > div > div');
  if (body) body.classList.add('text-custom-body');

  // direction must be an attribute (not only CSS) for screen readers
  Object.entries(DIRECTIONS).forEach(([className, dir]) => {
    if (block.classList.contains(className)) block.dir = dir;
  });

  decorateTextColors(block);
  decorateDirection(block);
  wrapTables(block);
  setRichtextFilter(block);
}
