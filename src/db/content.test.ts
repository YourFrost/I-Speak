import { dialogueOfDay, falseFriendsIn } from './content';

describe('contenu rédigé', () => {
  const ff = [{ id: 'camera', target: 'camera', pitfallFr: 'chambre' }];
  it('repère un faux ami dans une phrase', () => {
    expect(falseFriendsIn(ff, 'La mia camera è grande.')).toHaveLength(1);
    expect(falseFriendsIn(ff, 'Ho una telecamera.')).toHaveLength(0);
  });
  it('choisit un dialogue différent chaque jour', () => {
    const d = [1, 2, 3].map((i) => ({ id: `d${i}`, title: '', lines: [{ text: 'a', fr: 'b' }] }));
    expect(dialogueOfDay(d, 0)?.id).not.toBe(dialogueOfDay(d, 86_400_000)?.id);
    expect(dialogueOfDay([], 0)).toBeNull();
  });
});
