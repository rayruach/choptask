/**
 * Normalize a Nigerian phone number to the local 0XXXXXXXXXX format.
 * Accepts: 08012345678, +2348012345678, 2348012345678, 8012345678
 * Always returns: 08012345678
 */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length === 13) {
    return "0" + digits.slice(3);
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return digits;
  }
  if (!digits.startsWith("0") && digits.length === 10) {
    return "0" + digits;
  }
  return digits; // return as-is if unrecognised, let validation catch it
}

export const phoneOk = (p: string) => /^0\d{10}$/.test(normalizePhone(p));
