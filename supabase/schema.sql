-- Run in the Supabase SQL editor for your TutorHub project.
create table if not exists public.sessions (
  id bigint generated always as identity primary key,
  subject text not null,
  tutor text not null,
  category text not null check (category in ('Programming', 'Math', 'Science', 'Languages', 'Business')),
  description text not null,
  day text not null check (day in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat')),
  start_time text not null,
  end_time text not null,
  room text not null,
  lat double precision not null,
  lng double precision not null,
  seats int not null,
  color text not null
);
create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_id bigint not null references public.sessions(id),
  student_id text not null check (student_id ~ '^[0-9]{10}$'),
  topic text not null check (char_length(trim(topic)) >= 5),
  checked_in boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, session_id)
);
alter table public.sessions enable row level security;
alter table public.bookings enable row level security;
revoke all on public.sessions from anon, authenticated;
revoke all on public.bookings from anon, authenticated;
grant select on public.sessions to anon, authenticated;
grant select, insert, update, delete on public.bookings to authenticated;
grant usage, select on sequence public.bookings_id_seq to authenticated;

drop policy if exists "Anyone can read sessions" on public.sessions;
create policy "Anyone can read sessions" on public.sessions
  for select to anon, authenticated using (true);
drop policy if exists "Read own bookings" on public.bookings;
create policy "Read own bookings" on public.bookings
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Insert own bookings" on public.bookings;
create policy "Insert own bookings" on public.bookings
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Update own bookings" on public.bookings;
create policy "Update own bookings" on public.bookings
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Delete own bookings" on public.bookings;
create policy "Delete own bookings" on public.bookings
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Starter locations are illustrative. Replace them with verified coordinates
-- for your campus or a nearby test location before demonstrating check-in.

insert into public.sessions (subject, tutor, category, description, day, start_time, end_time, room, lat, lng, seats, color)
select v.* from (values
  ('Data Structures', 'Ana Cruz, BSIT 4', 'Programming', 'Practice linked lists, stacks, queues, and trees with guided exercises.', 'Mon', '15:00', '16:30', 'ICT Building, Lab 2', 8.4542, 124.6319, 5, '#2563EB'),
  ('Calculus 1', 'Miguel Santos, BSCE 3', 'Math', 'Work through limits and derivatives in preparation for your long exam.', 'Mon', '15:30', '17:00', 'Science Hall, Room 201', 8.4549, 124.6325, 8, '#7C3AED'),
  ('Web Development', 'Lea Ramos, BSIT 3', 'Programming', 'Build a first website using HTML, CSS, and JavaScript.', 'Tue', '13:00', '14:30', 'ICT Building, Lab 1', 8.4542, 124.6319, 6, '#087F8C'),
  ('General Physics', 'Carlo Reyes, BSEE 4', 'Science', 'Explore kinematics and forces through guided problem sets.', 'Wed', '10:00', '11:30', 'Science Hall, Room 105', 8.4549, 124.6325, 4, '#168052'),
  ('Technical Writing', 'Bea Lim, BSEd 4', 'Languages', 'Improve reports, citations, and clear sentences for capstone papers.', 'Thu', '16:00', '17:00', 'Library, Study Hall B', 8.4536, 124.6312, 10, '#C45116'),
  ('Accounting Basics', 'Paolo Tan, BSBA 3', 'Business', 'Review debits, credits, and the accounting cycle with sample entries.', 'Fri', '09:00', '10:30', 'Business Hall, Room 3', 8.4531, 124.6330, 6, '#946900'),
  ('Discrete Math', 'Nina Flores, BSCS 4', 'Math', 'Practice logic, sets, and proofs with step-by-step solutions.', 'Fri', '14:00', '15:30', 'Science Hall, Room 201', 8.4549, 124.6325, 5, '#BE2869'),
  ('Database Systems', 'Ivan Garcia, BSIT 4', 'Programming', 'Review ER diagrams, normalization, and queries for your project.', 'Sat', '08:00', '10:00', 'ICT Building, Lab 3', 8.4542, 124.6319, 7, '#C83232')
) as v(subject, tutor, category, description, day, start_time, end_time, room, lat, lng, seats, color)
where not exists (select 1 from public.sessions s where s.subject = v.subject and s.day = v.day);
