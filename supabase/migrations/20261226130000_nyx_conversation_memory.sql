-- NYX AI persistent conversation memory.
-- Access is intentionally server-only: Render uses the Supabase service-role key.
create table if not exists public.nyx_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Nouvelle conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nyx_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.nyx_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 12000),
  created_at timestamptz not null default now()
);

create index if not exists nyx_conversations_user_updated_idx
  on public.nyx_conversations(user_id, updated_at desc);
create index if not exists nyx_messages_conversation_created_idx
  on public.nyx_messages(conversation_id, created_at desc);
create index if not exists nyx_messages_user_created_idx
  on public.nyx_messages(user_id, created_at desc);

alter table public.nyx_conversations enable row level security;
alter table public.nyx_messages enable row level security;
-- No client policies are created. Browser/Android clients cannot read or write
-- conversation history directly; authenticated requests go through Render.
