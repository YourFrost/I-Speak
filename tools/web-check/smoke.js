// Vérifie la version web dans Chromium (Playwright) : accueil, découverte, correction, persistance, erreurs console.
// Usage : npm run build:web && node tools/web-check/serve.js dist 8099 &  node tools/web-check/smoke.js <préfixe-captures> [light|dark]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: 390, height: 800 },
    deviceScaleFactor: 1,
    colorScheme: process.argv[3] || 'light',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
  await page.addInitScript(() => {
    // Synthèse vocale simulée (Chromium headless n'a pas de voix) : on enregistre ce qui serait lu.
    window.__spoken = [];
    const fake = {
      speak: (u) => {
        window.__spoken.push(u.text);
        setTimeout(() => u.onend && u.onend({}), 10);
      },
      cancel() {},
      getVoices: () => [
        { lang: 'it-IT', name: 'Fake', voiceURI: 'fake', default: true, localService: true },
      ],
      addEventListener() {},
      removeEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
  });
  await page.goto('http://localhost:8099/I-Speak/');
  await page.getByText('Commencer la session').waitFor({ timeout: 20000 });
  await page.screenshot({ path: process.argv[2] + '-home.png' });
  await page.getByText('Commencer la session').click();
  await page.getByText('Compris, m’interroger').waitFor({ timeout: 10000 });
  await page.screenshot({ path: process.argv[2] + '-intro.png' });
  console.log('spoken:', JSON.stringify(await page.evaluate(() => window.__spoken)));
  await page.getByText('Compris, m’interroger').click();
  await page.getByPlaceholder('Ta réponse').fill('xyz');
  await page.getByText('Valider').click();
  await page.getByText('Pas tout à fait').waitFor();
  await page.screenshot({ path: process.argv[2] + '-wrong.png' });
  // Persistance : on recharge la page, la révision enregistrée doit survivre.
  await page.waitForTimeout(800);
  await page.goto('http://localhost:8099/I-Speak/');
  await page
    .getByText('Commencer la session')
    .waitFor({ timeout: 8000 })
    .catch(async () => {
      console.log('BODY:', (await page.locator('body').innerText()).slice(0, 400));
      console.log('ERREURS:', errors.join('\n'));
      await page.screenshot({ path: process.argv[2] + '-reload-fail.png' });
      await b.close();
      process.exit(1);
    });
  console.log('après reload:', (await page.locator('body').innerText()).replace(/\n+/g, ' | '));
  console.log('ERREURS:', errors.length ? errors.join('\n') : 'aucune');
  await b.close();
})().catch((e) => {
  console.error('ECHEC', e.message);
  process.exit(1);
});
