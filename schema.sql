-- ESL World starter schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create type public.app_role as enum ('teacher', 'student');
create type public.transaction_type as enum ('reward', 'bonus', 'purchase', 'penalty', 'adjustment');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role public.app_role not null default 'student',
  token_balance integer not null default 500,
  world_type text not null default 'garden',
  streak integer not null default 0,
  warning_count integer not null default 0,
  created_at timestamptz not null default now(),
  constraint nonnegative_warning_count check (warning_count >= 0)
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.class_members (
  class_id uuid references public.classes(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, student_id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null,
  unit_label text,
  instructions text,
  due_at timestamptz,
  reward_tokens integer not null default 1000,
  is_published boolean not null default false,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  position integer not null,
  question_type text not null,
  prompt text not null,
  options jsonb,
  answer_key jsonb,
  points numeric not null default 1
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  score numeric,
  status text not null default 'submitted',
  submitted_at timestamptz not null default now(),
  graded_at timestamptz,
  graded_by uuid references public.profiles(id),
  unique (assignment_id, student_id)
);

create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  item_code text not null,
  quantity integer not null default 1,
  purchased_at timestamptz not null default now(),
  unique (student_id, item_code)
);

create table public.token_transactions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  assignment_id uuid references public.assignments(id) on delete set null,
  transaction_type public.transaction_type not null,
  amount integer not null,
  description text not null,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create index assignments_class_idx on public.assignments(class_id);
create index submissions_student_idx on public.submissions(student_id);
create index transactions_student_idx on public.token_transactions(student_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.assignments enable row level security;
alter table public.questions enable row level security;
alter table public.submissions enable row level security;
alter table public.inventory enable row level security;
alter table public.token_transactions enable row level security;

-- Profile visibility: users can read their own profile. Teacher/class policies
-- should be added after the initial teacher account is provisioned.
create policy "read own profile" on public.profiles for select
using (auth.uid() = id);
create policy "update own display profile" on public.profiles for update
using (auth.uid() = id) with check (auth.uid() = id);

-- Important: token balance, role, streak and warning changes must ultimately
-- be performed by trusted server-side functions, not by student clients.
-- Do not expose the Supabase service-role key in the browser.
