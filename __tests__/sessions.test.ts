import { sessions } from './fixtures/sessions';
import { distanceM, filterSessions, hasConflict } from '@/utils/sessions';
import { validateBooking } from '@/utils/validation';
const first = sessions[0]!;
const second = sessions[1]!;
describe('session filters', () => {
  test('matches subject and tutor without case sensitivity', () => {
    expect(filterSessions(sessions, '  ANA ', 'All')).toEqual([first]);
    expect(filterSessions(sessions, 'calculus', 'All')).toEqual([second]);
  });
  test('combines category and search', () => {
    expect(filterSessions(sessions, 'data', 'Programming')).toHaveLength(2);
    expect(filterSessions(sessions, 'data', 'Math')).toEqual([]);
  });
  test('returns all sessions for an empty search', () => {
    expect(filterSessions(sessions, ' ', 'All')).toHaveLength(8);
  });
});
describe('schedule conflicts', () => {
  test('returns the first overlapping session', () => {
    expect(hasConflict(second, [first])).toBe(first);
  });
  test('allows times that touch', () => {
    expect(hasConflict({ ...second, start_time: '16:30', end_time: '17:30' }, [first])).toBeNull();
  });
  test('allows sessions on different days', () => {
    expect(hasConflict({ ...second, day: 'Tue' }, [first])).toBeNull();
  });
  test('handles an empty booking list and ignores the same session', () => {
    expect(hasConflict(second, [])).toBeNull();
    expect(hasConflict(first, [first])).toBeNull();
  });
});
describe('distance', () => {
  test('returns zero for identical points', () => expect(distanceM(8.45, 124.63, 8.45, 124.63)).toBe(0));
  test('measures about 111 m for a thousandth of a degree latitude', () => {
    expect(distanceM(8.45, 124.63, 8.451, 124.63)).toBeCloseTo(111.19, 1);
  });
});
test('validates both booking fields', () => {
  expect(validateBooking('123', 'abc')).toEqual({ studentId: expect.any(String), topic: expect.any(String) });
  expect(validateBooking('1234567890', 'Trees')).toEqual({ studentId: undefined, topic: undefined });
});
