-- =============================================
-- 얼마썼니 가계부 - Supabase DB Schema
-- =============================================
-- Supabase 대시보드 > SQL Editor 에서 실행하세요.
-- =============================================

-- 1. profiles 테이블
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null default '사용자',
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- 2. transactions 테이블
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  type text not null check (type in ('income', 'expense')),
  amount numeric not null check (amount >= 0),
  category text not null,
  description text not null default '',
  date date not null,
  payment_method text not null check (payment_method in ('card', 'cash')),
  installment integer,
  created_at timestamptz not null default now()
);

create index idx_transactions_user_date on public.transactions(user_id, date desc);
alter table public.transactions enable row level security;
create policy "Users can manage own transactions" on public.transactions for all using (auth.uid() = user_id);

-- 3. fixed_expenses 테이블
create table public.fixed_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  category text not null,
  name text not null,
  amount numeric not null check (amount >= 0),
  payment_day integer not null check (payment_day between 1 and 31),
  payment_method text not null check (payment_method in ('card', 'cash')),
  created_at timestamptz not null default now()
);

alter table public.fixed_expenses enable row level security;
create policy "Users can manage own fixed expenses" on public.fixed_expenses for all using (auth.uid() = user_id);

-- 4. savings_goals 테이블
create table public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  target_amount numeric not null check (target_amount > 0),
  current_amount numeric not null default 0 check (current_amount >= 0),
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.savings_goals enable row level security;
create policy "Users can manage own savings goals" on public.savings_goals for all using (auth.uid() = user_id);

-- 5. settings 테이블
create table public.settings (
  user_id uuid references auth.users on delete cascade primary key,
  currency text not null default 'KRW' check (currency in ('KRW', 'USD', 'EUR', 'JPY')),
  display_unit text not null default 'unit' check (display_unit in ('unit', 'thousand', 'tenThousand')),
  theme text not null default 'light' check (theme in ('light', 'dark')),
  updated_at timestamptz not null default now()
);

alter table public.settings enable row level security;
create policy "Users can manage own settings" on public.settings for all using (auth.uid() = user_id);

-- 6. 자동 프로필/설정 생성 트리거
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', '사용자'), new.email);

  insert into public.settings (user_id)
  values (new.id);

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
