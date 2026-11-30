// História 6: o doador acompanha o destino do que publicou.
import { test, expect } from '@playwright/test';
import { dia, unico, preencherDoacao } from './apoio.js';

const consulta = (page) => page.getByRole('group', { name: 'Acompanhar o que publiquei' });

async function consultar(page, nome) {
  await consulta(page).getByLabel('Doador').fill(nome);
  await consulta(page).getByRole('button', { name: 'Consultar minhas doações' }).click();
}

test('publica com o nome e acompanha a situação', async ({ page }) => {
  const doador = unico('Padaria');
  const tipo = unico('Pão');
  await page.goto('/');
  await preencherDoacao(page, { tipo, quantidade: '5', unidade: 'kg', validade: dia(2) });
  await page.getByLabel('Seu nome (opcional, para acompanhar)').fill(doador);
  await page.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.locator('#publicar-aviso')).toHaveText('Doação publicada.');

  await consultar(page, doador);
  await expect(page.locator('#minhas-resultado')).toHaveText(`${doador} publicou 1 doação(ões).`);
  await expect(page.locator('#minhas-lista li')).toContainText(`${tipo}: 5 kg`);
  await expect(page.locator('#minhas-lista li')).toContainText('situação: disponivel');
});

test('consulta sem o doador é recusada', async ({ page }) => {
  await page.goto('/');
  await consultar(page, '   ');
  await expect(page.locator('#minhas-resultado')).toHaveText('Não foi possível consultar: informe o doador.');
});
