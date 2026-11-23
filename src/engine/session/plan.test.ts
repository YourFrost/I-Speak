import { planSession } from './plan';

describe('planSession', () => {
  it('sans révisions, tout le temps va aux nouveautés', () => {
    expect(planSession(0, 10)).toEqual({ reviews: 0, news: 13 });
  });
  it('plafonne les révisions à 70 % du budget', () => {
    expect(planSession(500, 10)).toEqual({ reviews: 21, news: 4 });
  });
  it('propose toujours au moins 2 nouvelles phrases', () => {
    expect(planSession(500, 5).news).toBeGreaterThanOrEqual(2);
  });
  it('plus de temps = plus de contenu', () => {
    const a = planSession(10, 5);
    const b = planSession(10, 20);
    expect(b.news).toBeGreaterThan(a.news);
  });
});
