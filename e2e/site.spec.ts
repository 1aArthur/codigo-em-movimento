import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const legacy = (short: number, long: number, date = '2026-03-08') => ({
  schema: 1, courses: {
    '30': Object.fromEntries(Array.from({ length: short }, (_, i) => [i + 1, date])),
    '100': Object.fromEntries(Array.from({ length: long }, (_, i) => [i + 1, date])),
  },
});
const storageKey = 'codigo-em-movimento-progress-v1';

test('duas jornadas, atalhos, aula completa e links externos', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Aprenda JavaScript/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /RealJS/ })).toHaveAttribute('href', 'https://realjs.com/');
  await expect(page.getByRole('link', { name: /CodeWilds/ })).toHaveAttribute('href', 'https://codewilds.dev/');
  await expect(page.getByRole('link', { name: /Boot.dev/ })).toHaveAttribute('href', 'https://www.boot.dev/courses/learn-javascript');
  await page.getByLabel('Buscar missões').fill('DOM');
  await expect(page.getByRole('link', { name: /Dia \d+: / }).first()).toBeVisible();
  await page.getByRole('link', { name: /Jornada de 100 dias/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Jornada de 100 dias' })).toBeFocused();
  await page.getByRole('link', { name: /61\s*Bundler/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Objetivo' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Critério de conclusão' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Erros e aprendizados' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Objetivo' })).toBeVisible();
});

test('progresso idempotente, diário privado, exportação e importação transacional', async ({ page }) => {
  await page.goto('/#jornada/30/dia/1');
  await page.getByRole('textbox', { name: 'Erros e aprendizados' }).fill('Anotação <texto>');
  await page.getByRole('button', { name: 'Marcar como concluído' }).click();
  await expect(page.getByRole('status')).toContainText('registrada');
  await page.getByRole('button', { name: 'Desfazer conclusão' }).click();
  await expect(page.getByRole('status')).toContainText('desmarcado');
  await page.getByRole('button', { name: 'Marcar como concluído' }).click();
  await expect(page.getByRole('status')).toContainText('registrada');
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Erros e aprendizados' })).toHaveValue('Anotação <texto>');
  await expect(page.getByRole('button', { name: 'Desfazer conclusão' })).toBeVisible();
  await page.locator('#import-file').setInputFiles({ name: 'invalido.json', mimeType: 'application/json', buffer: Buffer.from('{"schema":2,"courses":[]}') });
  await expect(page.getByRole('status')).toContainText('inválido');
  await expect(page.getByRole('button', { name: 'Desfazer conclusão' })).toBeVisible();
  const [backup] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exportar progresso' }).click()]);
  const stream = await backup.createReadStream();
  const parts: Buffer[] = [];
  for await (const part of stream!) parts.push(Buffer.from(part));
  const data = JSON.parse(Buffer.concat(parts).toString('utf8'));
  expect(data.notes['30']['1']).toBe('Anotação <texto>');
  expect(data.courses['100']).toEqual({});
  await page.locator('#import-file').setInputFiles({ name: 'anterior.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(legacy(2, 1))) });
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('button', { name: 'Desfazer conclusão' })).toBeVisible();
  await page.locator('#import-file').setInputFiles({ name: 'anterior.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(legacy(2, 1))) });
  await page.getByRole('button', { name: 'Substituir progresso' }).click();
  await expect(page.getByRole('textbox', { name: 'Erros e aprendizados' })).toHaveValue('');
  await page.getByRole('button', { name: '← Voltar aos dias' }).click();
  await expect(page.getByText('2 de 30 dias concluídos')).toBeVisible();
  await page.getByRole('link', { name: 'Início' }).first().click();
  await page.getByRole('link', { name: 'Jornada de 100 dias', exact: true }).click();
  await expect(page.getByText('1 de 100 dias concluídos')).toBeVisible();
});

test('jogo bloqueado antes da maioria e jogável até a revisão', async ({ page }) => {
  await page.addInitScript(({ storageKey, data }) => { localStorage.setItem(storageKey, data); }, { storageKey, data: JSON.stringify(legacy(16, 50)) });
  await page.goto('/#jogo/100');
  await expect(page.getByText(/51 de 100 missões/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Começar o jogo' })).toHaveCount(0);
  await page.evaluate(() => { location.hash = '#jogo/30'; });
  await page.reload();
  await expect(page.getByRole('button', { name: 'Começar o jogo' })).toBeVisible();
  await page.getByRole('button', { name: 'Começar o jogo' }).click();
  await expect(page.getByRole('radio')).toHaveCount(3);
  await page.getByText('Ver dica', { exact: true }).click();
  await expect(page.getByText('Number aceita espaços nas extremidades de um número.')).toBeVisible();
  for (let i = 0; i < 8; i++) {
    await page.getByRole('radio').first().check();
    await page.getByRole('button', { name: 'Conferir resposta' }).click();
    await expect(page.locator('.answer-feedback')).toBeVisible();
    await page.getByRole('button', { name: /Próximo desafio|Ver revisão/ }).click();
  }
  await expect(page.getByRole('heading', { name: 'Revisão da rodada' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Jogar de novo' })).toBeVisible();
});

test('viewport móvel, teclado, movimento reduzido e checagem de acessibilidade', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ir para o conteúdo' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page.locator('lynx-view')).toHaveCount(0);
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(await overflow()).toBe(false);
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
  await page.goto('/#jornada/30/dia/1');
  await expect(page.getByRole('heading', { name: 'Objetivo' })).toBeVisible();
  expect(await overflow()).toBe(false);
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
});
