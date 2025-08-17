import { describe, it, expect } from 'vitest';
import { makeRouteWatcher } from '../route-matchers';

describe('route matchers', () => {
  it('matches static route', () => {
    const w = makeRouteWatcher({ path: '/home' });
    expect(w.checkMatch('/home')).toBe(true);
    expect(w.checkMatch('/home/2')).toBe(false);
  });

  it('matches route with params', () => {
    const w = makeRouteWatcher({ path: '/user/:id' });
    expect(w.checkMatch('/user/123')).toBe(true);
    expect(w.extractParams('/user/123').id).toBe('123');
  });

  it('extracts query', () => {
    const w = makeRouteWatcher({ path: '/a' });
    expect(w.extractQuery('/a?x=1&y=2')).toEqual({ x: '1', y: '2' });
  });
});
