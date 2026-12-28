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
    try { if ((await fetch(appUrl)).ok) { ready = true; break; } } catch {}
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

    if (await page.locator('.dps-item-card').count() !== 0) throw new Error(`${viewport.name}: Upgrade should open without equipment cards`);
    if (await page.getByRole('button', { name: /Paste equipment|Add another item|Set equipped/ }).count() !== 0) throw new Error(`${viewport.name}: Upgrade should contain numeric inputs only`);
    if (await page.getByRole('checkbox').count() !== 0) throw new Error(`${viewport.name}: Upgrade should have no checkbox controls`);
    if (await page.getByLabel('Current Whirlwind rank').inputValue() !== '15' || await page.getByLabel('Maximum Resource', { exact: true }).inputValue() !== '250') throw new Error(`${viewport.name}: Upgrade midgame defaults are not populated`);
    if (await page.locator('.utility-details').count() !== 0) throw new Error(`${viewport.name}: More tools and assumptions should be removed`);
    if (await page.getByText('Current Fury', { exact: true }).count() !== 0) throw new Error(`${viewport.name}: Current Fury should not be shown`);
    const upgradeShot = join(screenshotDir, `${viewport.name}-upgrade.png`);
    await page.screenshot({ path: upgradeShot, fullPage: true });
    const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    if (dimensions.document > dimensions.viewport) throw new Error(`${viewport.name}: Upgrade has horizontal overflow`);
    console.log(`${viewport.name} Upgrade: numeric-only flow, no equipment or paste controls; screenshot ${upgradeShot}`);

    if (viewport.name === 'desktop') {
      await page.getByLabel('Current Whirlwind rank').fill('40');
      await page.getByLabel('Ramaladni roll (0 if unused)').fill('0.65');
      await page.getByLabel('Maximum Resource', { exact: true }).fill('533');
      await page.getByLabel('Extra Whirlwind ranks').fill('3');
      await page.getByLabel('Extra Maximum Resource').fill('20');
      await page.getByText('Ranks win by 2.75%', { exact: false }).waitFor();
      const values = await page.locator('.win-card strong').allTextContents();
      if (!values[0]?.includes('5.66%') || !values[1]?.includes('2.91%')) throw new Error(`unexpected Upgrade results: ${values.join(', ')}`);
      console.log('Upgrade comparison: PASS; +3 ranks = 5.66%, +20 resource = 2.91%, rank wins by 2.75%');
    }

    if (viewport.name === 's24-ultra') {
      const pwa = await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready;
        return { scope: registration.scope, controller: !!navigator.serviceWorker.controller };
      });
      if (!pwa.scope.endsWith('/sanctuary-forge/') || !pwa.controller) throw new Error(`S24 Ultra: service worker did not control app scope (${JSON.stringify(pwa)})`);
      await page.reload({ waitUntil: 'networkidle' });
      await context.setOffline(true);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.getByRole('heading', { name: /Sanctuary Forge/ }).waitFor();
      await context.setOffline(false);
      console.log(`S24 Ultra: PWA manifest, service worker, offline reload passed at ${viewport.width}x${viewport.height} DPR 3`);
    }

    await page.getByRole('tab', { name: 'DPS', exact: true }).click();
    const dpsPanel = page.locator('.dps-build');
    const initialDpsShot = join(screenshotDir, `${viewport.name}-dps.png`);
    await page.screenshot({ path: initialDpsShot, fullPage: true });
    if (!(await page.locator('.build-details[open]').count())) await page.locator('.build-details > summary').click();
    const defaultBaseDamage = await dpsPanel.getByLabel('Bludgeoning weapon damage').inputValue();
    const defaultStrength = await dpsPanel.getByLabel('Strength').inputValue();
    const defaultCoefficient = await dpsPanel.getByRole('spinbutton', { name: /Rank 1 Whirlwind damage/ }).inputValue();
    if (defaultBaseDamage !== '1700' || defaultStrength !== '1800' || defaultCoefficient !== '72') throw new Error(`${viewport.name}: midgame example defaults are not populated`);
    if (!(await dpsPanel.getByText('≈ 2.5 Whirlwind hits/sec', { exact: true }).count())) throw new Error(`${viewport.name}: simulated average is missing`);
    if (await page.getByRole('checkbox').count() || await dpsPanel.getByLabel('Weapon speed').count() || await dpsPanel.getByLabel('Attack Speed bonus').count() || await dpsPanel.getByLabel('Observed Whirlwind hits per second').count()) throw new Error(`${viewport.name}: removed speed/condition controls are visible`);
    const dpsDimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    if (dpsDimensions.document > dpsDimensions.viewport) throw new Error(`${viewport.name}: DPS tab has horizontal overflow`);
    if (await page.getByText(/gloves/i).count() !== 0) throw new Error(`${viewport.name}: DPS tab should use general equipment labels`);
    if (await page.locator('.dps-item-card').count() !== 0) throw new Error(`${viewport.name}: equipment list should start empty`);

    if (viewport.name === 'mobile') {
      await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { read: async () => { throw new Error('clipboard read blocked'); }, readText: async () => { throw new Error('clipboard read blocked'); } } }));
      await page.getByRole('button', { name: 'Paste equipment' }).click();
      await page.getByLabel('Paste item image or text').waitFor();
      await page.getByRole('status').filter({ hasText: 'Clipboard access was blocked or empty' }).waitFor();
      const imageData = await page.evaluate(() => {
        const canvas = document.createElement('canvas'); canvas.width = 700; canvas.height = 180;
        const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas is unavailable');
        context.fillStyle = 'white'; context.fillRect(0, 0, canvas.width, canvas.height); context.fillStyle = 'black'; context.font = '36px sans-serif';
        context.fillText('100 Strength', 20, 65); context.fillText('10% Critical Strike Damage', 20, 125); return canvas.toDataURL('image/png');
      });
      await page.getByLabel('Choose image').setInputFiles({ name: 'phone-item.png', mimeType: 'image/png', buffer: Buffer.from(imageData.split(',')[1], 'base64') });
      try { await page.getByRole('status').filter({ hasText: 'Added 2 relevant stats' }).waitFor({ timeout: 90000 }); } catch (error) { const text = await page.getByRole('status').allTextContents(); throw new Error(`mobile OCR status: ${text.join(' | ')}; ${error.message}`); }
      const mobileStats = await page.locator('.dps-item-card .item-stat-list').innerText();
      if (!mobileStats.includes('+100 Strength') || !mobileStats.includes('+10% Critical Strike Damage')) throw new Error(`mobile image stats were not auto-applied: ${mobileStats}`);
      console.log('mobile image fallback: PASS; paste created an equipment card and image upload auto-applied stats');
    }

    if (viewport.name === 'desktop') {
      await dpsPanel.getByLabel('Current Whirlwind rank').fill('40');
      await dpsPanel.getByLabel('Ramaladni roll (0 if unused)').fill('0.65');
      await dpsPanel.getByLabel('Maximum Resource', { exact: true }).fill('533');
      await dpsPanel.getByLabel('Strength').first().fill('100');
      await dpsPanel.getByLabel('Bludgeoning weapon damage').fill('400');
      await dpsPanel.getByLabel('Critical Strike Damage').first().fill('10');
      await dpsPanel.getByRole('spinbutton', { name: /Rank 1 Whirlwind damage/ }).fill('72');
      if (await dpsPanel.getByLabel('Weapon speed').count() || await dpsPanel.getByLabel('Attack Speed bonus').count() || await dpsPanel.getByLabel('Observed Whirlwind hits per second').count()) throw new Error('DPS should use a simulated average without weapon/attack speed inputs');
      if (await dpsPanel.getByText('Rank mode', { exact: true }).count() || await dpsPanel.getByText('Fury sustain stats', { exact: true }).count() || await dpsPanel.getByText('Target conditions', { exact: true }).count()) throw new Error('Removed advanced controls are still visible');
      await page.evaluate(() => navigator.clipboard.writeText('100 Strength\n10% Critical Strike Damage'));
      await page.getByRole('button', { name: 'Paste equipment' }).click();
      await page.getByRole('status').filter({ hasText: 'Added 2 relevant stats' }).waitFor({ timeout: 90000 });
      let extracted = await page.locator('.dps-item-card').first().innerText();
      const firstEquipmentName = await page.locator('.dps-item-card').first().getByLabel('Equipment name').inputValue();
      if (firstEquipmentName !== 'Equipment 1' || !extracted.includes('+100 Strength') || !extracted.includes('+10% Critical Strike Damage')) throw new Error(`first paste did not create and fill Equipment 1: ${firstEquipmentName} ${extracted}`);
      if (extracted.includes('Ramaladni power') || extracted.includes('Damage per Hit') || extracted.includes('Attacks per Second')) throw new Error(`unwanted tooltip stats were displayed: ${extracted}`);
      await page.evaluate(() => navigator.clipboard.writeText('+200 Strength'));
      await page.getByRole('button', { name: 'Paste equipment' }).click();
      await page.getByRole('status').filter({ hasText: 'Added 1 relevant stat' }).waitFor();
      if (await page.locator('.dps-item-card').count() !== 2) throw new Error('Each paste should create a new equipment card');
      if (await page.locator('.dps-item-card.is-equipped').count() !== 1) throw new Error('First pasted item should be equipped automatically');
      const winner = await page.locator('.dps-winner').innerText();
      if (!winner.includes('Equipment 2 is the better pick')) throw new Error(`unexpected equipment winner: ${winner}`);
      await page.getByRole('button', { name: 'Set equipped' }).click();
      if (!(await page.locator('.dps-winner').innerText()).includes('Equipment 2 stays equipped')) throw new Error('Setting Equipment 2 equipped should keep it as the pick');
      await page.getByRole('button', { name: 'Remove Equipment 2' }).click();
      await page.getByRole('button', { name: 'Undo' }).click();
      if (await page.locator('.dps-item-card').count() !== 2) throw new Error('Undo should restore removed equipment');
      await page.getByRole('button', { name: 'Remove Equipment 2' }).click();
      if (await page.locator('.dps-item-card').count() !== 1 || await page.locator('.dps-item-card.is-equipped').count() !== 1) throw new Error('Removing a comparison item should keep the equipped item selected');
      await page.getByRole('button', { name: 'Remove Equipment 1' }).click();
      if (await page.locator('.dps-item-card').count() !== 0 || await page.locator('.dps-winner').count() !== 0) throw new Error('Removing the equipped item should clear the equipment comparison');
      if (await page.getByRole('button', { name: 'Apply', exact: true }).count() || await page.getByRole('button', { name: /Confirm stats/ }).count()) throw new Error('DPS should not ask for approval or apply clicks');
      console.log(`DPS equipment flow: PASS; auto-named equipment, new card per paste, remove actions, extracted stats, winner: ${winner.replaceAll('\n', ' ')}`);
    }

    console.log(`${viewport.name} DPS: screenshot ${initialDpsShot}`);
    if (errors.length) throw new Error(`${viewport.name}: browser errors: ${errors.join('; ')}`);
    await page.close();
    await context.close();
  }
} finally {
  await browser?.close();
  server.kill('SIGTERM');
}
