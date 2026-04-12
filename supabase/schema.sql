create extension if not exists pgcrypto;
create extension if not exists vector;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  id_number text,
  created_at timestamptz default now()
);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  type text not null,
  source text not null,
  filename text not null,
  status text default 'uploaded',
  created_at timestamptz default now()
);

create table if not exists document_fields (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade,
  field_key text not null,
  field_value text,
  confidence numeric,
  created_at timestamptz default now()
);

create table if not exists chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references chat_sessions(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz default now()
);

create table if not exists letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  type text not null,
  status text default 'draft',
  file_url text,
  created_at timestamptz default now()
);

create table if not exists deadlines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  authority text not null,
  due_date date not null,
  description text,
  status text default 'open',
  created_at timestamptz default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  action text not null,
  metadata jsonb,
  created_at timestamptz default now()
);

create table if not exists consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  consent_type text not null,
  granted_at timestamptz default now()
);

create table if not exists law_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null, -- 'national', 'provincial', 'municipal'
  type text not null,     -- 'Act', 'Guide', 'Practice Note', 'By-law', 'Tariff'
  authority text not null, -- 'SARS', 'City of Johannesburg', etc.
  source_url text,
  version_label text,
  effective_from timestamptz not null,
  effective_to timestamptz,
  is_active boolean default true,
  updated_at timestamptz default now()
);

create table if not exists law_chunks (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references law_sources(id) on delete cascade,
  chunk text not null,
  metadata jsonb,
  embedding vector(1536)
);

create table if not exists tax_rules (
  id uuid primary key default gen_random_uuid(),
  rule_key text not null, -- e.g., 'pit_brackets', 'corporate_tax', 'vat_rate'
  category text not null, -- 'Income Tax', 'VAT', 'Estate Duty'
  effective_from timestamptz not null,
  effective_to timestamptz,
  rule_data jsonb not null, -- Structured data: [{"min": 0, "max": 237100, "rate": 0.18}, ...]
  description text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists municipal_rules (
  id uuid primary key default gen_random_uuid(),
  municipality text not null,
  charge_type text not null, -- 'Property Rates', 'Water', 'Electricity', 'Refuse'
  effective_from timestamptz not null,
  effective_to timestamptz,
  formula_config jsonb not null, -- Formulas and thresholds
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  calc_type text not null,
  input_data jsonb not null,
  result_data jsonb not null,
  rules_applied_ids uuid[], -- IDs of tax_rules or municipal_rules used
  created_at timestamptz default now()
);

create index if not exists idx_law_sources_authority on law_sources(authority);
create index if not exists idx_tax_rules_key on tax_rules(rule_key);
create index if not exists idx_municipal_rules_muni on municipal_rules(municipality);
create index if not exists idx_calculations_user_id on calculations(user_id);
create index if not exists idx_documents_user_id on documents(user_id);
create index if not exists idx_document_fields_document_id on document_fields(document_id);
create index if not exists idx_chat_sessions_user_id on chat_sessions(user_id);
create index if not exists idx_chat_messages_session_id on chat_messages(session_id);
create index if not exists idx_letters_user_id on letters(user_id);
create index if not exists idx_deadlines_user_id on deadlines(user_id);
