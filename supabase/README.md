# PlantRx backend (Supabase)

One Edge Function + one table. The function proxies Plant.id (so the API key
never ships in the app) and enforces the free-scan limit per anonymous device.

## One-time setup (~15 minutes, all free tier)

1. **Create accounts/keys**
   - Supabase account → create a project (any region close to your users).
   - Kindwise Plant.id API key: https://web.plant.id/ → sign up → copy the key.

2. **Install the Supabase CLI** (on your PC):
   ```bash
   npm install -g supabase
   supabase login          # opens browser
   ```

3. **Link this repo to your project** (run from the repo root):
   ```bash
   supabase link --project-ref <YOUR_PROJECT_REF>
   ```
   The project ref is in your Supabase dashboard URL:
   `https://supabase.com/dashboard/project/<YOUR_PROJECT_REF>`.

4. **Create the table**:
   ```bash
   supabase db push
   ```
   (Applies `supabase/migrations/*.sql` — creates `device_scans`.)

5. **Set the Plant.id key as a server secret**:
   ```bash
   supabase secrets set PLANT_ID_API_KEY=<your-plant-id-key>
   ```

6. **Deploy the function**:
   ```bash
   supabase functions deploy analyze-plant
   ```

7. **Point the app at it** — create `.env` in the repo root (copy
   `.env.example`) and fill in:
   - `EXPO_PUBLIC_ANALYSIS_PROXY_URL` = `https://<YOUR_PROJECT_REF>.supabase.co/functions/v1/analyze-plant`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` = dashboard → Project Settings → API → `anon` `public` key

   Restart `npm start` afterwards. Mock mode turns off automatically once the
   URL is set.

## API (for reference)

`POST /functions/v1/analyze-plant` with `Authorization: Bearer <anon key>`.

| Body | Purpose |
| --- | --- |
| `{ action: "analyze", deviceId, imageBase64, mode, language }` | Runs identification + health assessment. 402 = free limit reached, 422 = photo unreadable/not a plant (does not consume a scan). |
| `{ action: "forget", deviceId }` | Deletes the device's scan-count row ("Delete my data"). |

Privacy: photos are forwarded to Plant.id and never stored. The database holds
only `(random device UUID, scan count)`.
