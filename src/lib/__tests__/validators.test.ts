import { describe, expect, it } from 'vitest';
import { detectCardBrand, formatCardNumber, maskCardSummary } from '../cardBrand';
import { getEstimatedDeliveryDate } from '../deliveryDate';
import { isValidLuhn, validateCardExpiry, validatePinCode, validateUPI } from '../validators';

describe('cardBrand', () => {
  it('detects Visa, Mastercard, and RuPay accurately', () => {
    expect(detectCardBrand('4111 1111').brand).toBe('visa');
    expect(detectCardBrand('5500 0000').brand).toBe('mastercard');
    expect(detectCardBrand('2221 0000').brand).toBe('mastercard');
    expect(detectCardBrand('6074 0000').brand).toBe('rupay');
    expect(detectCardBrand('8123 0000').brand).toBe('rupay');
    expect(detectCardBrand('9999').brand).toBe('unknown');
  });

  it('formats 4-4-4-4 and masks last 4 digits', () => {
    expect(formatCardNumber('4111111111114242')).toBe('4111 1111 1111 4242');
    expect(maskCardSummary('4111111111114242')).toBe('Visa •••• 4242');
  });
});

describe('validators', () => {
  it('checks Luhn checksum including mock fail card 4000000000000002 and valid 4242', () => {
    expect(isValidLuhn('4111 1111 1111 1111')).toBe(true);
    expect(isValidLuhn('4242 4242 4242 4242')).toBe(true);
    expect(isValidLuhn('4000 0000 0000 0002')).toBe(true);
    expect(isValidLuhn('4111 1111 1111 1112')).toBe(false);
  });

  it('validates MM/YY card expiry against current date', () => {
    const now = new Date('2026-12-17T12:00:00');
    expect(validateCardExpiry('12/26', now).valid).toBe(true);
    expect(validateCardExpiry('11/26', now).valid).toBe(false);
    expect(validateCardExpiry('13/28', now).valid).toBe(false);
    expect(validateCardExpiry('05/29', now).valid).toBe(true);
  });

  it('validates UPI IDs including fail@upi', () => {
    expect(validateUPI('aarav@okaxis').valid).toBe(true);
    expect(validateUPI('fail@upi').valid).toBe(true);
    expect(validateUPI('bad-upi').valid).toBe(false);
    expect(validateUPI('').valid).toBe(false);
  });

  it('validates Indian 6-digit PIN codes', () => {
    expect(validatePinCode('560038')).toBe(true);
    expect(validatePinCode('060038')).toBe(false);
    expect(validatePinCode('56003')).toBe(false);
  });
});

describe('getEstimatedDeliveryDate', () => {
  it('skips Sundays when computing transit days', () => {
    // 2026-12-17 is Thursday. +4 non-Sunday days: Fri(18), Sat(19), [skip Sun 20], Mon(21), Tue(22)
    const thu = new Date('2026-12-17T10:00:00');
    const est = getEstimatedDeliveryDate(thu, 4);
    expect(est.getDay()).toBe(2); // Tuesday
    expect(est.getDate()).toBe(22);
  });
});
