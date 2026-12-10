import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('THE PRIVATE ROOM public experience', () => {
  test('protects the entrance and presents the two real entry paths', async ({ page }) => {
    await page.goto('/');

    const threshold = page.getByRole('region', { name: /18 anos ou mais/i });
    await expect(threshold).toBeVisible();
    await expect(page.getByTestId('age-gate-confirm')).toBeVisible();

    const entranceAudit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(entranceAudit.violations.filter((violation) => violation.impact === 'critical')).toEqual([]);

    await page.evaluate(() => window.scrollTo(0, 260));
    await page.getByTestId('age-gate-confirm').click();
    await expect(page.getByRole('heading', { level: 1, name: /O teu espaço.*As tuas regras/i })).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('.pr-hero__actions').getByRole('link', { name: /Entrar no Privê/i })).toHaveAttribute('href', '/idade?role=client');
    await expect(page.locator('.pr-hero__actions').getByRole('link', { name: /Sê criadora/i })).toHaveAttribute('href', '/idade?role=creator');
    await expect(page.getByText('Sem conteúdo explícito nesta página')).toBeVisible();
  });

  test('allows keyboard and pointer exploration of the curtain and product tour', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('age-gate-confirm').click();

    const curtain = page.getByTestId('curtain-toggle');
    await expect(curtain).toHaveAttribute('aria-expanded', 'false');
    await curtain.focus();
    await page.keyboard.press('Enter');
    await expect(curtain).toHaveAttribute('aria-expanded', 'true');

    const social = page.getByRole('button', { name: /Rede social/i });
    await social.click();
    await expect(social).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('region', { name: 'Rede social' })).toContainText(/Perfis, seguir, comentários/i);
  });

  test('keeps the entrance and homepage inside a 320px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto('/');
    const entranceWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(entranceWidth).toBeLessThanOrEqual(320);

    await page.getByTestId('age-gate-confirm').click();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const homeWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(homeWidth).toBeLessThanOrEqual(320);
    await page.getByRole('button', { name: /Rede social/i }).click();
    await expect(page.getByRole('region', { name: 'Rede social' })).toBeVisible();
  });
});
