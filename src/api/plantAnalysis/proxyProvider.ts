import { ANALYSIS_PROXY_URL, SUPABASE_ANON_KEY } from '../../config/appConfig';
import { matchTreatmentId } from '../../data/treatments/library';
import { computeVerdict } from './verdict';
import {
  AnalysisError,
  type AnalyzeParams,
  type PlantAnalysisProvider,
  type PlantAnalysisResult,
} from './types';

/**
 * Real provider: calls our Supabase Edge Function (supabase/functions/
 * analyze-plant), which holds the Plant.id API key and enforces the
 * server-side free-scan count. The app never talks to Plant.id directly.
 *
 * Proxy response shape (see the edge function for the source of truth):
 * {
 *   species: { scientificName, commonName?, confidence },   // confidence 0–100
 *   isHealthyProbability: number,                            // 0–1
 *   issues: [{ name, likelihood }],                          // likelihood 0–100
 *   scansUsed: number
 * }
 */

interface ProxyResponse {
  species: { scientificName: string; commonName?: string; confidence: number };
  isHealthyProbability: number;
  issues: Array<{ name: string; likelihood: number }>;
  scansUsed: number;
}

async function callProxy(body: Record<string, unknown>): Promise<Response> {
  try {
    return await fetch(ANALYSIS_PROXY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(body),
    });
  } catch {
    // fetch throws only on network-level failures (offline, DNS, timeout).
    throw new AnalysisError('network');
  }
}

export const proxyProvider: PlantAnalysisProvider = {
  async analyze(params: AnalyzeParams): Promise<PlantAnalysisResult> {
    const res = await callProxy({
      action: 'analyze',
      deviceId: params.deviceId,
      imageBase64: params.imageBase64,
      mode: params.mode,
      language: params.language,
    });

    if (!res.ok) {
      if (res.status === 402) throw new AnalysisError('limit_reached');
      if (res.status === 422) throw new AnalysisError('unreadable_photo');
      throw new AnalysisError('server', `proxy status ${res.status}`);
    }

    const data = (await res.json()) as ProxyResponse;

    const issues = data.issues
      .map((issue) => ({
        providerClass: issue.name,
        likelihood: issue.likelihood,
        treatmentId: matchTreatmentId(issue.name),
      }))
      .sort((a, b) => b.likelihood - a.likelihood);

    return {
      mode: params.mode,
      verdict: computeVerdict(data.isHealthyProbability, issues),
      species: data.species,
      issues,
      analyzedAt: new Date().toISOString(),
      scansUsed: data.scansUsed,
    };
  },

  async forgetDevice(deviceId: string): Promise<void> {
    const res = await callProxy({ action: 'forget', deviceId });
    if (!res.ok) {
      throw new AnalysisError('server', `forget failed: ${res.status}`);
    }
  },
};
