import { expect, test } from '@playwright/test';

test('portaled Persian modal is RTL, keeps the tracking ID LTR, and restores focus', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(main).toHaveAttribute('dir', 'rtl');
  const opener = page.getByRole('button', { name: 'بازبینی درخواست' });
  await page.getByRole('textbox', { name: 'نام متقاضی' }).fill('سارا مرادی');
  await opener.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: 'خلاصهٔ درخواست' });
  await expect(dialog).toBeVisible();
  await expect(main.getByRole('dialog')).toHaveCount(0);
  await expect(dialog).toHaveCSS('direction', 'rtl');
  const id = dialog.getByTestId('tracking-code');
  await expect(id).toHaveText('IR-2048-A');
  await expect(id).toHaveCSS('direction', 'ltr');

  const visual = await id.evaluate((el) => {
    const node = el.firstChild!;
    function x(index: number) {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      return range.getBoundingClientRect().x;
    }
    const label = el.closest('div')!.querySelector('dt')!;
    return {
      first: x(0),
      last: x((node.textContent?.length ?? 0) - 1),
      idRight: el.getBoundingClientRect().right,
      labelLeft: label.getBoundingClientRect().left,
    };
  });
  expect(visual.first).toBeLessThan(visual.last);
  expect(visual.idRight).toBeLessThanOrEqual(visual.labelLeft);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('English switches labels and opens an LTR modal', async ({ page }) => {
  await page.goto('/');
  const english = page.getByRole('button', { name: 'English' });
  await english.click();
  await expect(english).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('main')).toHaveAttribute('lang', 'en');
  await page.getByRole('textbox', { name: 'Applicant name' }).fill('Sara Moradi');
  await page.getByRole('button', { name: 'Review application' }).click();
  const dialog = page.getByRole('dialog', { name: 'Application summary' });
  await expect(dialog).toHaveCSS('direction', 'ltr');
  await expect(dialog.getByText('Sara Moradi')).toBeVisible();
  await dialog.getByRole('button', { name: 'Back to form' }).click();
  await expect(dialog).toBeHidden();
});

test('a whitespace-only name shows a linked error and stays on the form', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'English' }).click();
  const field = page.getByRole('textbox', { name: 'Applicant name' });
  await field.fill('   ');
  await page.getByRole('button', { name: 'Review application' }).click();
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect(field).toHaveAccessibleDescription('Enter the applicant name.');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
