/**
 * Jordanian mobile phone validation and canonical formatting.
 * Accepts formats such as:
 * - +962790000123 / +962 79 000 0123
 * - 00962780000456
 * - 0790000123 / 077 000 0789
 * - 790000123
 * Always normalizes to canonical "+9627XXXXXXXX".
 */
export function normalizeJordanPhone(input: string): string | null {
  const cleaned = input.replace(/[\s\-().]/g, '');

  let localNineDigits = '';

  if (cleaned.startsWith('+962')) {
    localNineDigits = cleaned.slice(4);
  } else if (cleaned.startsWith('00962')) {
    localNineDigits = cleaned.slice(5);
  } else if (cleaned.startsWith('962')) {
    localNineDigits = cleaned.slice(3);
  } else if (cleaned.startsWith('07')) {
    localNineDigits = cleaned.slice(1);
  } else if (cleaned.startsWith('7')) {
    localNineDigits = cleaned;
  } else {
    return null;
  }

  if (!/^7[789]\d{7}$/.test(localNineDigits)) {
    return null;
  }

  return `+962${localNineDigits}`;
}

export function isValidJordanPhone(input: string): boolean {
  return normalizeJordanPhone(input) !== null;
}

export function formatJordanPhoneDisplay(phone: string): string {
  const canonical = normalizeJordanPhone(phone);
  if (!canonical) {
    return phone;
  }
  const local = canonical.slice(4); // 7XXXXXXXX
  return `+962 ${local.slice(0, 1)} ${local.slice(1, 5)} ${local.slice(5, 9)}`;
}
