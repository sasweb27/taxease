alter table profiles enable row level security;
alter table documents enable row level security;
alter table document_fields enable row level security;
alter table chat_sessions enable row level security;
alter table chat_messages enable row level security;
alter table letters enable row level security;
alter table deadlines enable row level security;
alter table audit_logs enable row level security;
alter table consents enable row level security;
alter table law_sources enable row level security;
alter table law_chunks enable row level security;

create policy "Profiles view" on profiles
  for select using (id = auth.uid());
create policy "Profiles insert" on profiles
  for insert with check (id = auth.uid());
create policy "Profiles update" on profiles
  for update using (id = auth.uid());

create policy "Documents view" on documents
  for select using (user_id = auth.uid());
create policy "Documents insert" on documents
  for insert with check (user_id = auth.uid());
create policy "Documents update" on documents
  for update using (user_id = auth.uid());
create policy "Documents delete" on documents
  for delete using (user_id = auth.uid());

create policy "Document fields view" on document_fields
  for select using (
    exists (
      select 1 from documents
      where documents.id = document_fields.document_id
        and documents.user_id = auth.uid()
    )
  );
create policy "Document fields insert" on document_fields
  for insert with check (
    exists (
      select 1 from documents
      where documents.id = document_fields.document_id
        and documents.user_id = auth.uid()
    )
  );

create policy "Chat sessions view" on chat_sessions
  for select using (user_id = auth.uid());
create policy "Chat sessions insert" on chat_sessions
  for insert with check (user_id = auth.uid());
create policy "Chat sessions delete" on chat_sessions
  for delete using (user_id = auth.uid());

create policy "Chat messages view" on chat_messages
  for select using (
    exists (
      select 1 from chat_sessions
      where chat_sessions.id = chat_messages.session_id
        and chat_sessions.user_id = auth.uid()
    )
  );
create policy "Chat messages insert" on chat_messages
  for insert with check (
    exists (
      select 1 from chat_sessions
      where chat_sessions.id = chat_messages.session_id
        and chat_sessions.user_id = auth.uid()
    )
  );

create policy "Letters view" on letters
  for select using (user_id = auth.uid());
create policy "Letters insert" on letters
  for insert with check (user_id = auth.uid());
create policy "Letters update" on letters
  for update using (user_id = auth.uid());

create policy "Deadlines view" on deadlines
  for select using (user_id = auth.uid());
create policy "Deadlines insert" on deadlines
  for insert with check (user_id = auth.uid());
create policy "Deadlines update" on deadlines
  for update using (user_id = auth.uid());

create policy "Audit logs insert" on audit_logs
  for insert with check (user_id = auth.uid());
create policy "Audit logs view" on audit_logs
  for select using (user_id = auth.uid());

create policy "Consents view" on consents
  for select using (user_id = auth.uid());
create policy "Consents insert" on consents
  for insert with check (user_id = auth.uid());

create policy "Law sources read" on law_sources
  for select using (true);
create policy "Law chunks read" on law_chunks
  for select using (true);
