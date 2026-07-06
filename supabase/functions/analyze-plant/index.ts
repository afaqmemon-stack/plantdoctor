/**
 * PlantRx analysis proxy — the ONLY place the Plant.id API key lives.
 *
 * Responsibilities:
 *  1. Accept a compressed plant photo from the app.
 *  2. Enforce the free-scan limit server-side, keyed by anonymous device id
 *     (so reinstalling the app can't reset the free tier).
 *  3. Call Kindwise Plant.id (identification + health assessment in one call)
 *     and return a slim, normalized payload.
 *  4. `forget` action: delete a device's scan record ("Delete my data").
 *
 * Privacy: photos are forwarded to Plant.id and never written to storage or
 * the database. The only stored data is (random device UUID, scan count).
 *
 * Secrets (set via `supabase secrets set`):
 *   PLANT_ID_API_KEY — Kindwise Plant.id key.
 * SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are injected automatically.
 */

import { createClient } from 'npm:@supabase/supabase-js@2';

const PLANT_ID_ENDPOINT = 'https://plant.id/api/v3/identification';
const FREE_SCAN_LIMIT = 3;
/** ~1024px JPEG at 0.7 quality is <300 KB; anything over 3 MB is not ours. */
const MAX_IMAGE_BASE64_CHARS = 3_000_000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SUPPORTED_LANGUAGES = new Set(['en', 'es', 'pt', 'de', 'fr', 'it']);
/** Below this likelihood a disease suggestion is noise, not a diagnosis. */
const MIN_ISSUE_PROBABILITY = 0.2;
const MAX_ISSUES = 4;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

interface PlantIdSuggestion {
  name?: string;
  probability?: number;
  details?: { common_names?: string[] };
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  const action = body.action;
  const deviceId = typeof body.deviceId === 'string' ? body.deviceId : '';
  if (!UUID_RE.test(deviceId)) return json({ error: 'bad_device_id' }, 400);

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  if (action === 'forget') {
    const { error } = await supabase.from('device_scans').delete().eq('device_id', deviceId);
    if (error) return json({ error: 'db_error' }, 500);
    return json({ ok: true });
  }

  if (action !== 'analyze') return json({ error: 'bad_action' }, 400);

  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64 : '';
  if (!imageBase64 || imageBase64.length > MAX_IMAGE_BASE64_CHARS) {
    return json({ error: 'bad_image' }, 400);
  }
  const language =
    typeof body.language === 'string' && SUPPORTED_LANGUAGES.has(body.language)
      ? body.language
      : 'en';

  // --- Free-limit check (authoritative) ---------------------------------
  const { data: row, error: readError } = await supabase
    .from('device_scans')
    .select('scans_used')
    .eq('device_id', deviceId)
    .maybeSingle();
  if (readError) return json({ error: 'db_error' }, 500);

  const scansUsed = row?.scans_used ?? 0;
  // Phase 2: check the RevenueCat REST API (app_user_id = deviceId) so paying
  // subscribers are exempt server-side, not just client-side.
  const isPro = false;
  if (!isPro && scansUsed >= FREE_SCAN_LIMIT) {
    return json({ error: 'limit_reached' }, 402);
  }

  // --- Plant.id: identification + health in one call --------------------
  const apiKey = Deno.env.get('PLANT_ID_API_KEY');
  if (!apiKey) return json({ error: 'server_misconfigured' }, 500);

  const upstream = await fetch(
    `${PLANT_ID_ENDPOINT}?details=common_names&language=${encodeURIComponent(language)}`,
    {
      method: 'POST',
      headers: { 'Api-Key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        images: [`data:image/jpeg;base64,${imageBase64}`],
        health: 'all',
        similar_images: false,
      }),
    },
  );
  if (!upstream.ok) {
    console.error(`plant.id error ${upstream.status}: ${await upstream.text()}`);
    return json({ error: 'upstream' }, 502);
  }
  const data = await upstream.json();
  const result = data?.result;

  // Not a plant / unreadable photo → tell the app to ask for a better shot.
  // This does NOT consume a scan.
  if ((result?.is_plant?.probability ?? 0) < 0.3) {
    return json({ error: 'unreadable_photo' }, 422);
  }

  const top: PlantIdSuggestion | undefined = result?.classification?.suggestions?.[0];
  const species = {
    scientificName: top?.name ?? 'Unknown',
    commonName: top?.details?.common_names?.[0],
    confidence: Math.round((top?.probability ?? 0) * 100),
  };

  const isHealthyProbability = result?.is_healthy?.probability ?? 1;
  const issues = ((result?.disease?.suggestions ?? []) as PlantIdSuggestion[])
    .filter((s) => (s.probability ?? 0) >= MIN_ISSUE_PROBABILITY)
    .slice(0, MAX_ISSUES)
    .map((s) => ({
      name: s.name ?? 'unknown',
      likelihood: Math.round((s.probability ?? 0) * 100),
    }));

  // --- Count the successful scan ----------------------------------------
  const newCount = scansUsed + 1;
  const { error: writeError } = await supabase.from('device_scans').upsert({
    device_id: deviceId,
    scans_used: newCount,
    updated_at: new Date().toISOString(),
  });
  if (writeError) console.error('scan count write failed', writeError);

  return json({ species, isHealthyProbability, issues, scansUsed: newCount });
});
