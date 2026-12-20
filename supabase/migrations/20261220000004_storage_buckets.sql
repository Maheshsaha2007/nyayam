-- =============================================================================
-- Private Storage Buckets & RLS Policies for Signed URL Access
-- =============================================================================

do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values
      ('consultation-pdfs', 'consultation-pdfs', false, 10485760, array['application/pdf']),
      ('user-documents', 'user-documents', false, 15728640, array['application/pdf', 'image/png', 'image/jpeg']),
      ('advocate-signatures', 'advocate-signatures', false, 1048576, array['image/png']),
      ('call-recordings', 'call-recordings', false, 104857600, array['video/webm', 'video/mp4', 'audio/webm'])
    on conflict (id) do nothing;
  end if;
end $$;

-- Storage object access: owner folder (<user_id>/...) or admin; server uses signed URLs via service_role
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'objects') then
    execute 'drop policy if exists "storage_user_documents_own" on storage.objects';
    execute $pol$
      create policy "storage_user_documents_own"
        on storage.objects for all
        using (
          bucket_id = 'user-documents'
          and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
        )
        with check (
          bucket_id = 'user-documents'
          and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
        )
    $pol$;

    execute 'drop policy if exists "storage_admin_or_signed_only" on storage.objects';
    execute $pol$
      create policy "storage_admin_or_signed_only"
        on storage.objects for select
        using (
          bucket_id in ('consultation-pdfs', 'advocate-signatures', 'call-recordings')
          and public.is_admin()
        )
    $pol$;
  end if;
end $$;
