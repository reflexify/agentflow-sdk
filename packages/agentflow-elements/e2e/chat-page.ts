import type { Page } from '@playwright/test';

/** A connection of the test's own on the stand-in server. */
export const keyOf = (title: string) => `pub_${title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40)}`;

export async function editorOf(page: Page) {
  await page.addInitScript(() => {
    const attach = Element.prototype.attachShadow;
    // Playwright looks into no closed root, which the editor's is.
    Element.prototype.attachShadow = function (init) {
      return attach.call(this, { ...init, mode: 'open' });
    };
  });
  const editor = page.getByRole('dialog', { name: /Hide anything private|Che thông tin riêng tư/ });
  return {
    editor,
    boxes: editor.locator('svg rect[fill="#000"]'),
    button: (name: string) => editor.getByRole('button', { name, exact: true }),
  };
}
