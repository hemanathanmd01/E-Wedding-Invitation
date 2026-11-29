create table if not exists public.blessing_counter (
  id smallint primary key check (id = 1),
  count bigint not null default 0 check (count >= 0)
);

insert into public.blessing_counter (id, count)
values (1, 0)
on conflict (id) do nothing;

alter table public.blessing_counter enable row level security;

revoke all on table public.blessing_counter from anon, authenticated;
grant select on table public.blessing_counter to anon, authenticated;

drop policy if exists "Allow public blessing count reads" on public.blessing_counter;
create policy "Allow public blessing count reads"
  on public.blessing_counter
  for select
  to anon, authenticated
  using (id = 1);

create or replace function public.increment_blessing_count()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  updated_count bigint;
begin
  update public.blessing_counter
  set count = count + 1
  where id = 1
  returning count into updated_count;

  if not found then
    raise exception 'Blessing counter row is missing';
  end if;

  return updated_count;
end;
$$;

revoke all on function public.increment_blessing_count() from public;
grant execute on function public.increment_blessing_count() to anon, authenticated;
