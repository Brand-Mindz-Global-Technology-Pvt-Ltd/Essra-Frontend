export const SIGNUP_FIELDS = [
  'name',
  'phone',
  'email',
  'password',
  'confirmPassword',
];
export const LOGIN_FIELDS = ['username', 'password'];

export function validateAuthField(name, values, signup) {
  const value = values[name] || '';
  if (!value.trim()) {
    return {
      name: 'Enter your full name.',
      phone: 'Enter your phone number.',
      email: 'Enter your email address.',
      username: 'Enter your username or email address.',
      password: 'Enter your password.',
      confirmPassword: 'Confirm your password.',
    }[name];
  }
  if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    return 'Enter a valid email address.';
  }
  if (name === 'phone') {
    const digits = value.replace(/\D/g, '');
    if (
      !/^\+?[\d\s().-]+$/.test(value.trim()) ||
      digits.length < 7 ||
      digits.length > 15
    ) {
      return 'Enter a valid phone number, including your country code.';
    }
  }
  if (name === 'password' && signup && value.length < 12)
    return 'Use at least 12 characters.';
  if (name === 'password' && value.length > 128)
    return 'Use no more than 128 characters.';
  if (name === 'confirmPassword' && value !== values.password)
    return 'Your passwords do not match.';
  return '';
}

export function validateAuth(values, signup) {
  return Object.fromEntries(
    (signup ? SIGNUP_FIELDS : LOGIN_FIELDS)
      .map((name) => [name, validateAuthField(name, values, signup)])
      .filter(([, error]) => error),
  );
}
