import { describe, expect, it } from 'vitest';
import { formatINR } from '../money';

describe('formatINR', () => {
  it('formats standard and Indian-grouped lakh amounts', () => {
    expect(formatINR(0)).toBe('₹0');
    expect(formatINR(499)).toBe('₹499');
    expect(formatINR(1299)).toBe('₹1,299');
    expect(formatINR(12499)).toBe('₹12,499');
    expect(formatINR(123456)).toBe('₹1,23,456');
  });

  it('rounds floats defensively to integer rupees', () => {
    expect(formatINR(1299.4)).toBe('₹1,299');
    expect(formatINR(1299.6)).toBe('₹1,300');
  });
});
