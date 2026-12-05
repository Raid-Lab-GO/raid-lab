import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_TOP_COUNTERS_PREFS,
  loadTopCountersPrefs,
  sanitizeTopCountersPrefs,
  saveTopCountersPrefs,
} from './topCountersPrefs';
import { FakeWindow } from './testFakes';

describe('sanitizeTopCountersPrefs', () => {
  it('returns the defaults for non-objects', () => {
    expect(sanitizeTopCountersPrefs(null)).toBe(DEFAULT_TOP_COUNTERS_PREFS);
    expect(sanitizeTopCountersPrefs(42)).toBe(DEFAULT_TOP_COUNTERS_PREFS);
  });

  it('keeps valid values and repairs the rest field by field', () => {
    const out = sanitizeTopCountersPrefs({
      filters: { includeMega: false, oneMega: 'yes', includeShadow: false },
      sortBy: 'speed',
      counterLevel: 50,
    });
    expect(out.filters).toEqual({ ...DEFAULT_TOP_COUNTERS_PREFS.filters, includeMega: false, includeShadow: false });
    expect(out.sortBy).toBe('edps');
    expect(out.counterLevel).toBe(50);
  });

  it('rejects counter levels the tab does not offer', () => {
    expect(sanitizeTopCountersPrefs({ counterLevel: 45, sortBy: 'tdo' })).toMatchObject({
      counterLevel: 40,
      sortBy: 'tdo',
    });
  });
});

describe('load and save', () => {
  beforeEach(() => vi.stubGlobal('window', new FakeWindow()));
  afterEach(() => vi.unstubAllGlobals());

  it('round-trips through storage', () => {
    const prefs = { ...DEFAULT_TOP_COUNTERS_PREFS, sortBy: 'dps' as const, counterLevel: 50 };
    saveTopCountersPrefs(prefs);
    expect(loadTopCountersPrefs()).toEqual(prefs);
  });

  it('falls back to the defaults on broken JSON or blocked storage', () => {
    (window as unknown as FakeWindow).localStorage.setItem('raidlab_top_counters_v1', '{oops');
    expect(loadTopCountersPrefs()).toBe(DEFAULT_TOP_COUNTERS_PREFS);
    vi.stubGlobal('window', {});
    expect(loadTopCountersPrefs()).toBe(DEFAULT_TOP_COUNTERS_PREFS);
    expect(() => saveTopCountersPrefs(DEFAULT_TOP_COUNTERS_PREFS)).not.toThrow();
  });
});
