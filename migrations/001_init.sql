create table if not exists users (
  id uuid primary key,
  email text not null unique,
  name text not null,
  password_hash text,
  role text not null check (role in ('admin', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists folders (
  id uuid primary key,
  parent_id uuid references folders(id),
  name text not null,
  description text not null default '',
  access_mode text not null check (access_mode in ('open', 'restricted')),
  retention_days integer not null check (retention_days >= 1),
  disposition_action text not null check (disposition_action in ('review', 'destroy', 'transfer')),
  created_by uuid references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists folder_grants (
  folder_id uuid not null references folders(id),
  user_id uuid not null references users(id),
  permission text not null check (permission in ('view', 'edit')),
  primary key (folder_id, user_id)
);

create table if not exists documents (
  id uuid primary key,
  folder_id uuid not null references folders(id),
  title text not null,
  description text not null default '',
  document_number text not null unique,
  tags text[] not null default '{}',
  contains_pii boolean not null default false,
  pii_categories text[] not null default '{}',
  owner_id uuid references users(id),
  owner_name text not null default '',
  effective_date date,
  current_version integer not null default 1,
  legal_hold boolean not null default false,
  legal_hold_reason text not null default '',
  legal_hold_by uuid references users(id),
  legal_hold_at timestamptz,
  retention_due_at timestamptz,
  disposition_status text not null default 'active'
    check (disposition_status in ('active', 'due', 'retained', 'destroyed', 'transferred')),
  source_name text not null default '',
  received_at timestamptz not null default now(),
  search_vector tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  deleted_by uuid references users(id)
);

create table if not exists document_versions (
  id uuid primary key,
  document_id uuid not null references documents(id),
  version_number integer not null,
  file_name text not null,
  mime_type text not null,
  byte_size integer not null,
  sha256 text not null,
  storage_key text not null,
  storage_backend text not null check (storage_backend in ('local', 'blob')),
  extracted_text text not null default '',
  pdfa_status text not null default 'not_pdf'
    check (pdfa_status in ('not_pdf', 'declared', 'not_declared')),
  pdfa_part text not null default '',
  pdfa_conformance text not null default '',
  uploaded_by uuid references users(id),
  uploaded_by_name text not null default '',
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (document_id, version_number)
);

create table if not exists audit_chain (
  id integer primary key check (id = 1),
  last_hash text not null
);

insert into audit_chain (id, last_hash)
values (1, 'GENESIS')
on conflict (id) do nothing;

create table if not exists audit_events (
  seq bigserial primary key,
  actor_id uuid,
  actor_name text not null default '',
  action text not null,
  entity_type text not null,
  entity_id text not null default '',
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  prev_hash text not null,
  entry_hash text not null
);

create table if not exists access_requests (
  id uuid primary key,
  requester_id uuid not null references users(id),
  request_type text not null check (request_type in ('access', 'erasure', 'withdraw_consent')),
  note text not null default '',
  status text not null default 'open' check (status in ('open', 'done', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists breach_events (
  id uuid primary key,
  reported_by uuid references users(id),
  summary text not null,
  severity text not null check (severity in ('low', 'medium', 'high')),
  discovered_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists documents_folder_idx on documents (folder_id);
create index if not exists documents_deleted_idx on documents (deleted_at);
create index if not exists documents_search_idx on documents using gin (search_vector);
create index if not exists audit_events_created_idx on audit_events (created_at desc);
create index if not exists document_versions_document_idx on document_versions (document_id, version_number);
