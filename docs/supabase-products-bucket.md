# Supabase Storage: `products` bucket

Admin **Choose & crop image** uploads WebP files here. Set this up once per Supabase project.

## 1. Create the bucket

1. Dashboard → **Storage** → **New bucket**
2. Name: **`products`**
3. **Public bucket** ✓ (so `getPublicUrl` works for the storefront)

## 2. Policies (SQL editor)

Allow **authenticated** users to upload (your admins sign in with Supabase Auth):

```sql
-- Public read
CREATE POLICY "Public read products"
ON storage.objects FOR SELECT
USING (bucket_id = 'products');

-- Authenticated upload (tighten to admin-only if you add a claim check)
CREATE POLICY "Authenticated upload products"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'products');

-- Optional: allow users to replace their own prefix
CREATE POLICY "Authenticated update own products"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'products');
```

Adjust policies to match your security model (e.g. only `app_metadata.role = admin` via a custom claim).

## 3. Image transformations

URLs are rewritten to `/storage/v1/render/image/public/...?width=…&height=…&resize=contain` for consistent squares. **Image transformations** require a Supabase plan that includes them (check current docs/pricing).

If transforms are unavailable, images still load from the plain **object** URL (no query params).

## 4. Env

No extra env vars beyond existing `NEXT_PUBLIC_SUPABASE_URL` and anon/publishable key. Uploads use the logged-in user’s JWT.
