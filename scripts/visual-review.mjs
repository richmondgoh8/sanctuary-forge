import { spawn } from 'node:child_process';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const port = 4173;
const origin = `http://127.0.0.1:${port}`;
const appUrl = `${origin}/sanctuary-forge/`;
const screenshotDir = await mkdtemp(join(tmpdir(), 'sanctuary-forge-review-'));
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { stdio: 'ignore' });
let browser;

try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(appUrl);
      if (response.ok) { ready = true; break; }
    } catch {}
    await delay(250);
  }
  if (!ready) throw new Error(`Vite did not become ready at ${appUrl}`);

  browser = await chromium.launch({ headless: true });
  for (const viewport of [{ name: 'desktop', width: 1280, height: 900 }, { name: 'mobile', width: 320, height: 900 }, { name: 's24-ultra', width: 412, height: 915 }]) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: viewport.name === 's24-ultra' ? 3 : 1, isMobile: viewport.name !== 'desktop', hasTouch: viewport.name !== 'desktop' });
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => { errors.push(error.message); console.error(`${viewport.name} page error: ${error.message}`); });
    const response = await page.goto(appUrl, { waitUntil: 'networkidle' });
    if (!response?.ok()) throw new Error(`${viewport.name}: app returned ${response?.status() ?? 'no response'}`);
    await page.getByRole('heading', { name: /Sanctuary Forge/ }).waitFor();
    const manifest = await page.evaluate(async () => {
      const response = await fetch('/sanctuary-forge/manifest.webmanifest');
      return response.ok ? response.json() : null;
    });
    if (!manifest || manifest.start_url !== '/sanctuary-forge/' || !manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose.includes('maskable'))) throw new Error(`${viewport.name}: install manifest or maskable icon is missing`);
    const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    const initialItems = await page.locator('.item-name').count();
    if (initialItems !== 1) throw new Error(`${viewport.name}: expected one default item, found ${initialItems}`);
    if (await page.getByRole('checkbox').count() !== 0) throw new Error(`${viewport.name}: Upgrade should have no checkbox controls`);
    if (await page.getByText('Current Fury', { exact: true }).count() !== 0) throw new Error(`${viewport.name}: Current Fury should not be shown`);
    const screenshot = join(screenshotDir, `${viewport.name}.png`);
    await page.screenshot({ path: screenshot, fullPage: true });
    console.log(`${viewport.name}: captured ${appUrl} ${viewport.width}x${viewport.height}; screenshot ${screenshot}`);
    if (dimensions.document > dimensions.viewport) throw new Error(`${viewport.name}: horizontal overflow (${dimensions.document}px > ${dimensions.viewport}px)`);
    if (errors.length) throw new Error(`${viewport.name}: browser errors: ${errors.join('; ')}`);
    if (viewport.name === 's24-ultra') {
      const pwa = await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready;
        return { scope: registration.scope, controller: !!navigator.serviceWorker.controller };
      });
      if (!pwa.scope.endsWith('/sanctuary-forge/') || !pwa.controller) throw new Error(`S24 Ultra: app service worker did not control its project scope (${JSON.stringify(pwa)})`);
      await page.reload({ waitUntil: 'networkidle' });
      await context.setOffline(true);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.getByRole('heading', { name: /Sanctuary Forge/ }).waitFor();
      await context.setOffline(false);
      const pwaScreenshot = join(screenshotDir, 's24-ultra-pwa.png');
      await page.screenshot({ path: pwaScreenshot, fullPage: true });
      console.log(`S24 Ultra: install manifest, service worker, offline reload, and layout passed at ${viewport.width}x${viewport.height} DPR 3; screenshot ${pwaScreenshot}`);
    }
    await page.getByRole('button', { name: 'DPS', exact: true }).click();
    await page.getByRole('heading', { name: 'Total DPS', exact: true }).waitFor();
    const dpsDimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    if (dpsDimensions.document > dpsDimensions.viewport) throw new Error(`${viewport.name}: Total DPS tab has horizontal overflow`);
    const dpsScreenshot = join(screenshotDir, `${viewport.name}-dps.png`);
    await page.screenshot({ path: dpsScreenshot, fullPage: true });
    console.log(`${viewport.name} Total DPS: captured screenshot ${dpsScreenshot}`);
    if (viewport.name === 'mobile') {
      await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => { throw new Error('clipboard read blocked'); }, readText: async () => { throw new Error('clipboard read blocked'); } } }));
      await page.getByRole('button', { name: /Paste image or text/ }).click();
      await page.getByLabel('Paste item image or text').waitFor();
      await page.getByRole('status').filter({ hasText: 'Clipboard access was blocked or empty' }).waitFor();
      const imageData = await page.evaluate(() => {
        const canvas = document.createElement('canvas'); canvas.width = 700; canvas.height = 180;
        const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas is unavailable');
        context.fillStyle = 'white'; context.fillRect(0, 0, canvas.width, canvas.height); context.fillStyle = 'black'; context.font = '36px sans-serif';
        context.fillText('100 Strength', 20, 65); context.fillText('10% Critical Strike Damage', 20, 125); return canvas.toDataURL('image/png');
      });
      await page.getByLabel('Choose image').setInputFiles({ name: 'phone-item.png', mimeType: 'image/png', buffer: Buffer.from(imageData.split(',')[1], 'base64') });
      await page.getByRole('status').filter({ hasText: 'Added 2 relevant stats' }).waitFor({ timeout: 90000 });
      const mobileStats = (await page.locator('.dps-item-card .item-stat-list').allTextContents()).join(' ');
      if (!mobileStats.includes('+100 Strength') || !mobileStats.includes('+10% Critical Strike Damage')) throw new Error(`mobile image stats were not auto-applied: ${mobileStats}`);
      console.log('mobile clipboard fallback: PASS; blocked clipboard shows a tappable field, image selection auto-applies relevant stats');
    }
    await page.getByRole('button', { name: 'Upgrade', exact: true }).click();
    if (viewport.name === 'desktop') {
      await page.getByRole('button', { name: 'DPS', exact: true }).click();
      await page.evaluate(async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 700;
        canvas.height = 180;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas is unavailable');
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = 'black';
        context.font = '36px sans-serif';
        context.fillText('100 Strength', 20, 65);
        context.fillText('10% Critical Strike Damage', 20, 125);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        if (!blob) throw new Error('Could not create clipboard image');
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      });
      await page.getByRole('button', { name: /Paste image or text/ }).click();
      await page.getByRole('status').filter({ hasText: 'Added 2 relevant stats' }).waitFor({ timeout: 90000 });
      const extracted = (await page.locator('.dps-item-card .item-stat-list').allTextContents()).join(' ');
      if (!extracted.includes('+100 Strength') || !extracted.includes('+10% Critical Strike Damage')) throw new Error(`clipboard stats were not auto-applied: ${extracted}`);
      if (await page.getByRole('button', { name: 'Apply', exact: true }).count() || await page.getByRole('checkbox').count()) throw new Error('OCR should not ask for approval or apply clicks');
      console.log('clipboard image: PASS; relevant stats auto-applied without approval controls');
      await page.getByRole('button', { name: 'Upgrade', exact: true }).click();
      await page.getByLabel('Current Whirlwind rank').fill('40');
      await page.getByLabel('Ramaladni roll (0 if unused)').fill('0.65');
      await page.getByLabel('Maximum Fury').first().fill('533');
      await page.getByLabel('Extra Whirlwind ranks').fill('3');
      await page.getByLabel('Extra Maximum Fury').fill('20');
      await page.getByText('Ranks win by 2.75%', { exact: false }).waitFor();
      const routeValues = await page.locator('.win-card strong').allTextContents();
      if (!routeValues[0]?.includes('5.66%') || !routeValues[1]?.includes('2.91%')) throw new Error(`unexpected route math: ${routeValues.join(', ')}`);
      console.log('upgrade comparison: PASS; +3 ranks = 5.66%, +20 Maximum Fury = 2.91%, ranks win by 2.75%');
      const filledShot = join(screenshotDir, 'upgrade-filled.png');
      await page.screenshot({ path: filledShot, fullPage: true });
      console.log(`upgrade result: captured screenshot ${filledShot}`);
      await page.getByRole('button', { name: 'Add another item' }).click();
      if (await page.locator('.item-name').count() !== 1 || await page.locator('.item-chip').count() !== 2) throw new Error('Add item did not create a second selectable item');
      console.log('add item: PASS; one default item can be expanded to two selectable items');
      await page.getByRole('button', { name: 'DPS', exact: true }).click();
      const dpsPanel = page.locator('.dps-panel');
      await dpsPanel.getByLabel('Current Whirlwind rank').first().fill('40');
      await dpsPanel.getByLabel('Ramaladni roll (0 if unused)').fill('0.65');
      await dpsPanel.getByLabel('Maximum Fury').fill('533');
      await dpsPanel.getByLabel('Strength').first().fill('100');
      await dpsPanel.getByLabel('Average weapon damage per hit').fill('400');
      await dpsPanel.getByLabel('Critical Strike Damage').first().fill('10');
      await page.getByText('More damage factors', { exact: true }).click();
      await dpsPanel.getByLabel('Rank mode').selectOption('measured');
      await dpsPanel.getByRole('spinbutton', { name: 'Coefficient' }).fill('71');
      await dpsPanel.getByLabel('Observed Whirlwind hits per second').fill('3.2');
      await page.evaluate(() => navigator.clipboard.writeText('+200 Strength'));
      await page.getByRole('button', { name: /Paste image or text/ }).nth(1).click();
      await page.getByRole('status').filter({ hasText: 'Added 1 relevant stat' }).waitFor();
      await page.getByRole('button', { name: 'Set equipped' }).first().click();
      if (await page.locator('.dps-item-card.is-equipped').count() !== 1) throw new Error('Expected one equipped glove after selecting the baseline');
      console.log('equipped selection: PASS; any reviewed item can be equipped and comparisons refresh');
      await page.locator('.dps-winner').waitFor();
      const winnerSummary = (await page.locator('.dps-winner').innerText()).trim();
      if (!winnerSummary) throw new Error('DPS winner summary is empty');
      console.log(`DPS winner: PASS; ${winnerSummary.replaceAll('\n', ' ')}`);
    }
    console.log(`${viewport.name}: PASS; no horizontal overflow; no browser errors`);
    await page.close();
    await context.close();
  }
} finally {
  await browser?.close();
  server.kill('SIGTERM');
  await delay(150);
}
