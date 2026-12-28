import { validateAuth } from '@/utils/authValidation';

test('rejects invalid email, short password and mismatched confirmation', () => {
  const result = validateAuth('student', '123', '456');
  expect(result.email).toBeTruthy();
  expect(result.password).toBeTruthy();
  expect(result.confirm).toBeTruthy();
});
test('accepts valid registration and login details', () => {
  expect(validateAuth('student@example.com', '123456', '123456')).toEqual({
    email: undefined, password: undefined, confirm: undefined,
  });
  expect(validateAuth('student@example.com', '123456').confirm).toBeUndefined();
});
