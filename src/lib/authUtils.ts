export const USERNAME_EMAIL_DOMAIN = 'firstroyal.local';

/**
 * Converts a username (or full email) into a Firebase-compatible email address.
 * Full email addresses containing "@" are preserved verbatim.
 */
export function usernameToEmail(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed.includes('@')) return trimmed;
  const sanitized = trimmed.replace(/\s+/g, '.').replace(/[^a-z0-9._-]/g, '');
  if (!sanitized) return '';
  return `${sanitized}@${USERNAME_EMAIL_DOMAIN}`;
}

/**
 * Formats a Firebase auth email back into a clean username when it uses
 * the internal school domain, or returns the original email otherwise.
 */
export function emailToUsername(email?: string | null): string {
  if (!email) return '';
  const suffix = `@${USERNAME_EMAIL_DOMAIN}`;
  return email.toLowerCase().endsWith(suffix)
    ? email.slice(0, -suffix.length)
    : email;
}
