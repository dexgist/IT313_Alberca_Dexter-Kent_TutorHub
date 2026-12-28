export function validateAuth(email: string, password: string, confirm?: string) {
  return {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? undefined : 'Enter a valid email address.',
    password: password.length >= 6 ? undefined : 'Use at least 6 characters.',
    confirm: confirm !== undefined && confirm !== password ? 'Passwords must match.' : undefined,
  };
}
