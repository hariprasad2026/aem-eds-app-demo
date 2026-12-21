/**
 * Custom Text block – a proxy for the out-of-the-box Text component.
 *
 * Authored markup (one row, one cell holding the rich text):
 *   <div class="custom-text lead background-light align-center">
 *     <div><div><p>…</p></div></div>
 *   </div>
 *
 * Block options (text variation, background, alignment) arrive as classes
 * on the block element, so styling is handled in CSS. The row/cell structure
 * is kept as-is so Universal Editor instrumentation on the cell keeps working.
 *
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const rows = [...block.children];

  rows.forEach((row) => {
    row.classList.add('custom-text-row');
    [...row.children].forEach((cell) => cell.classList.add('custom-text-body'));
  });

  // hide an empty block on the published page (keep it in the editor so it can be authored)
  const isEmpty = !block.textContent.trim() && !block.querySelector('img, picture, a');
  const inEditor = !!block.closest('[data-aue-resource]');
  if (isEmpty && !inEditor) block.closest('.custom-text-wrapper')?.classList.add('custom-text-empty');
}
