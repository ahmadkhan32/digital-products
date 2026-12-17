create table if not exists public.waris_sales (
  sale_day date primary key,
  paid_orders integer not null check (paid_orders >= 0),
  sales_pkr numeric(16,2) not null check (sales_pkr >= 0)
);
alter table public.waris_sales enable row level security;
revoke all on public.waris_sales from public, anon, authenticated;
