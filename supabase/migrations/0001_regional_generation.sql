create table public.regional_generation (
  trade_date date not null,
  hour smallint not null check (hour between 0 and 24),
  region text not null,
  mwh numeric not null,
  primary key (trade_date, region, hour)
);

alter table public.regional_generation enable row level security;

-- 공공데이터라 누구나 읽기 가능. 쓰기 정책이 없으므로 service role만 쓸 수 있다.
create policy "public read" on public.regional_generation
  for select to anon, authenticated using (true);

grant select on public.regional_generation to anon, authenticated;
grant all on public.regional_generation to service_role;
