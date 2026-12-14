// Vérifie la version web dans Chromium (Playwright) : onboarding, session, réglages, export, thème, persistance, console.
// Usage : npm run build:web && node tools/web-check/serve.js dist 8099 &  node tools/web-check/smoke.js <préfixe-captures> [light|dark]
const { chromium } = require('playwright');
const BASE = 'http://localhost:8099/I-Speak/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: 390, height: 800 },
    deviceScaleFactor: 1,
    colorScheme: process.argv[3] || 'light',
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
  await page.addInitScript(() => {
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
  const shot = (n) => page.screenshot({ path: `${process.argv[2]}-${n}.png` });
  const click = (txt) => page.getByText(txt, { exact: true }).click();

  await page.goto(BASE);
  await page.getByText('Étape 1 sur 4').waitFor({ timeout: 20000 });
  await shot('onb1');
  await click('Italien');
  await click('Suivant');
  await click('Voyage');
  await shot('onb2');
  await click('Suivant');
  await click('Débutant complet');
  await click('Suivant');
  await click('10 minutes par jour');
  await click('Commencer');
  await page.getByText('Commencer la session').waitFor();
  await shot('home');

  await click('Commencer la session');
  await page.getByText('Compris, m’interroger').waitFor();
  await shot('intro');
  console.log('lu à voix haute :', JSON.stringify(await page.evaluate(() => window.__spoken)));
  await click('Compris, m’interroger');
  await page.getByPlaceholder('Ta réponse').fill('xyz');
  await click('Valider');
  await page.getByText('Pas tout à fait').waitFor();
  await shot('wrong');

  await page.waitForTimeout(500);
  await page.goto(BASE + 'settings');
  await page.getByText('Rappel quotidien').waitFor();
  await click('Sombre');
  await shot('settings');
  const [dl] = await Promise.all([page.waitForEvent('download'), click('Exporter ma progression')]);
  const content = require('fs').readFileSync(await dl.path(), 'utf8');
  console.log(
    'export :',
    dl.suggestedFilename(),
    JSON.parse(content).app,
    'cartes=' + JSON.parse(content).cards.length,
  );

  await page.goto(BASE + 'about');
  await page.getByText(/Version/).waitFor();
  await shot('about');

  // Persistance : tout rechargement garde profil, progression et thème.
  await page.waitForTimeout(800);
  await page.goto(BASE);
  await page.getByText('Commencer la session').waitFor({ timeout: 20000 });
  console.log(
    'après rechargement :',
    (await page.locator('body').innerText()).replace(/\n+/g, ' | '),
  );
  console.log('ERREURS :', errors.length ? errors.join('\n') : 'aucune');
  await b.close();
})().catch((e) => {
  console.error('ECHEC', e.message);
  process.exit(1);
});
