export function validateBooking(studentId: string, topic: string): { studentId?: string; topic?: string } {
  return {
    studentId: /^\d{10}$/.test(studentId.trim()) ? undefined : 'Enter exactly 10 digits.',
    topic: topic.trim().length >= 5 ? undefined : 'Enter at least 5 characters.',
  };
}
