/** Luhn checksum validation for 16-digit payment cards. */
export function isValidLuhn(rawNumber: string): boolean {
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/** Validates MM/YY expiry and ensures the card has not already expired. */
export function validateCardExpiry(
  mmYY: string,
  now: Date = new Date(),
): { valid: boolean; error?: string } {
  const cleaned = mmYY.trim();
  const match = /^(\d{2})\/(\d{2})$/.exec(cleaned);
  if (!match) {
    return { valid: false, error: 'Use MM/YY format.' };
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  if (month < 1 || month > 12) {
    return { valid: false, error: 'Month must be between 01 and 12.' };
  }

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, error: 'This card has expired.' };
  }

  return { valid: true };
}

/** Formats raw input into MM/YY as the user types. */
export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

export function validateUPI(upiId: string): { valid: boolean; error?: string } {
  const trimmed = upiId.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter your UPI ID (e.g. name@okaxis).' };
  }
  if (!UPI_REGEX.test(trimmed)) {
    return { valid: false, error: 'Invalid UPI ID format. Expected name@bank.' };
  }
  return { valid: true };
}

export function validatePinCode(pin: string): boolean {
  return /^[1-9][0-9]{5}$/.test(pin.trim());
}

export function validatePhone(phone: string): boolean {
  return /^[6-9][0-9]{9}$/.test(phone.trim());
}
