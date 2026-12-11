-- A name the owner gives the target, for example "Bali Half Marathon". The distance type stays in `title`.
alter table public.goals
  add column if not exists event_name text check (event_name is null or char_length(event_name) <= 80);
