const DIRECTIONS = {
  'dir-ltr': 'ltr',
  'dir-rtl': 'rtl',
};

// rich text editor toolbar defined in _text-custom.json (filters)
const RTE_FILTER = 'text-custom-rte';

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

  // text direction must be an attribute (not only CSS) so screen readers
  // and bidi text handling pick it up
  Object.entries(DIRECTIONS).forEach(([className, dir]) => {
    if (block.classList.contains(className)) block.dir = dir;
  });

  wrapTables(block);
  setRichtextFilter(block);
}
