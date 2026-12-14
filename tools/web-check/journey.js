// Parcours complet en navigateur : onboarding anglais + quiz de niveau, carte du parcours, chapitre, session.
// Usage : node tools/web-check/serve.js dist 8099 &  node tools/web-check/journey.js <préfixe-captures> [light|dark]
const { chromium } = require('playwright');
const BASE = 'http://localhost:8099/I-Speak/';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: 390, height: 900 },
    colorScheme: process.argv[3] || 'light',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.addInitScript(() => {
    const fake = {
      speak: (u) => setTimeout(() => u.onend && u.onend({}), 10),
      cancel() {},
      getVoices: () => [
        { lang: 'it-IT', name: 'F', voiceURI: 'f', default: true, localService: true },
        { lang: 'en-GB', name: 'G', voiceURI: 'g', default: false, localService: true },
      ],
      addEventListener() {},
      removeEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
  });
  const shot = (n) => page.screenshot({ path: `${process.argv[2]}-${n}.png`, fullPage: false });
  const click = (t) => page.getByText(t, { exact: true }).click();
  const t0 = Date.now();
  await page.goto(BASE);
  await page.getByText('Étape 1 sur 4').waitFor({ timeout: 30000 });
  console.log('démarrage (installation des 2 packs) :', Date.now() - t0, 'ms');
  await shot('01-langue');
  await click('Anglais');
  await click('Suivant');
  await click('Conversation');
  await click('Suivant');
  await click('Passer le quiz de niveau');
  await click('Rapide — 12 épreuves');
  await shot('02-niveau');
  await click('Suivant');
  await click('10 minutes par jour');
  await click('Continuer vers le quiz');
  await click('C’est parti');
  // Quiz : on choisit toujours la première réponse proposée (hasard) puis « Je ne sais pas » une fois sur deux.
  for (let i = 0; i < 12; i++) {
    await page.getByText(/Question \d+ sur 12/).waitFor();
    if (i === 3) await shot('03-question');
    if (i % 2 === 0) await page.getByText('Je ne sais pas', { exact: true }).click();
    else await page.getByRole('button').nth(1).click();
  }
  await page.getByText(/Niveau estimé/).waitFor();
  await shot('04-resultat');
  const startBtn = page.getByText(/Commencer au chapitre|Commencer le parcours/).first();
  await startBtn.click();
  await page.getByText('Ton parcours').waitFor();
  await shot('05-parcours');
  await click('Commencer la session');
  await page
    .getByText(/Compris|restantes?/)
    .first()
    .waitFor();
  await shot('06-session');
  await page.goBack();
  await page.getByText('Ton parcours').waitFor();
  await page.locator('[data-testid^="chapter-"]').first().click();
  await page.getByText('Mots du chapitre').waitFor();
  await shot('07-chapitre');
  console.log('ERREURS :', errors.length ? errors.join('\n') : 'aucune');
  await b.close();
})();
