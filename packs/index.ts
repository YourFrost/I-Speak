import type { Pack } from '@/packs/schema';
import { validatePack } from '@/packs/validate';

/**
 * Packs embarqués dans l'application. Pour ajouter une langue : déposer `xx.pack.json` dans ce dossier
 * et l'ajouter à cette liste. Le petit pack de test sert uniquement aux tests Jest (Metro l'ignore
 * grâce à la condition sur NODE_ENV, résolue à la compilation).
 */
const RAW: unknown[] =
  process.env.NODE_ENV === 'test'
    ? [require('./test.pack.json')]
    : [require('./it.pack.json'), require('./en.pack.json')];

export function loadBundledPacks(): Pack[] {
  return RAW.map(validatePack);
}
