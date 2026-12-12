-- 우리의 5년 다이어리 · 친구와 공유용 저장소 (Supabase / PostgreSQL)
-- Supabase 대시보드 → SQL Editor 에 통째로 붙여 넣고 Run 하면 끝이에요.
-- 표 하나(diary_kv)에 방 코드별로 cy_* 키-값을 저장합니다.

create table if not exists public.diary_kv (
  room       text        not null,          -- 방 코드 (?room=...)
  key        text        not null,          -- cy_diary_p1_2026_12_12 같은 키
  value      text,                          -- 값(문자열/JSON)
  updated_at timestamptz not null default now(),
  primary key (room, key)
);

create index if not exists diary_kv_room_updated_idx
  on public.diary_kv (room, updated_at desc);

alter table public.diary_kv enable row level security;

-- 이 앱은 로그인 없이 anon 키로만 붙기 때문에, 방 코드를 아는 사람이 읽고 쓸 수 있게 열어 둡니다.
-- (방 코드는 추측하기 어려운 값으로 두고, 링크는 필요한 사람에게만 보내세요.)
drop policy if exists diary_kv_select on public.diary_kv;
drop policy if exists diary_kv_insert on public.diary_kv;
drop policy if exists diary_kv_update on public.diary_kv;
drop policy if exists diary_kv_delete on public.diary_kv;

create policy diary_kv_select on public.diary_kv for select using (true);
create policy diary_kv_insert on public.diary_kv for insert with check (true);
create policy diary_kv_update on public.diary_kv for update using (true) with check (true);
create policy diary_kv_delete on public.diary_kv for delete using (true);
