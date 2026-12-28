import type { FilterCategory, TutorSession } from '@/types/tutoring';

export function filterSessions(sessions: TutorSession[], query: string, category: FilterCategory): TutorSession[] {
  const term = query.trim().toLowerCase();
  return sessions.filter(s =>
    (category === 'All' || s.category === category) &&
    (!term || s.subject.toLowerCase().includes(term) || s.tutor.toLowerCase().includes(term))
  );
}

export function hasConflict(candidate: TutorSession, bookedSessions: TutorSession[]): TutorSession | null {
  return bookedSessions.find(s => s.id !== candidate.id && s.day === candidate.day &&
    candidate.start_time < s.end_time && candidate.end_time > s.start_time) ?? null;
}

export function distanceM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = (n: number) => n * Math.PI / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
}

export function scheduleLabel(s: TutorSession): string {
  return `${s.day} · ${s.start_time}–${s.end_time}`;
}
