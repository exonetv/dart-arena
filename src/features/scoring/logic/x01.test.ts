import { describe, it, expect } from 'vitest';
import { calculateX01 } from './x01';

describe('calculateX01', () => {
  it('should subtract score correctly', () => {
    const result = calculateX01(501, 60);
    expect(result.newScore).toBe(441);
    expect(result.isBust).toBe(false);
    expect(result.isWin).toBe(false);
  });

  it('should handle bust (score goes below 0)', () => {
    const result = calculateX01(40, 45);
    expect(result.newScore).toBe(40);
    expect(result.isBust).toBe(true);
    expect(result.isWin).toBe(false);
  });

  it('should handle bust (score goes to 1)', () => {
    // In many dart rules, you must finish on a double, so 1 is a bust because you can't hit a double to get 0
    const result = calculateX01(40, 39);
    expect(result.newScore).toBe(40);
    expect(result.isBust).toBe(true);
  });

  it('should handle win (score goes to 0 exactly)', () => {
    const result = calculateX01(40, 40);
    expect(result.newScore).toBe(0);
    expect(result.isBust).toBe(false);
    expect(result.isWin).toBe(true);
  });

  it('should not allow win if not ending on 0', () => {
    const result = calculateX01(40, 38);
    expect(result.newScore).toBe(2);
    expect(result.isBust).toBe(false);
    expect(result.isWin).toBe(false);
  });
});
