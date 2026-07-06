import { matchTreatmentId } from '../../data/treatments/library';
import { computeVerdict } from './verdict';
import type {
  AnalyzeParams,
  PlantAnalysisProvider,
  PlantAnalysisResult,
} from './types';

/**
 * Mock provider: canned results for UI development and demos without
 * burning Plant.id credits. Cycles healthy → attention → sick so every
 * verdict state is reachable by scanning three times.
 */

const SAMPLES: Array<{
  species: { scientificName: string; commonName: string; confidence: number };
  isHealthyProbability: number;
  rawIssues: Array<{ providerClass: string; likelihood: number }>;
}> = [
  {
    species: { scientificName: 'Ficus lyrata', commonName: 'Fiddle-leaf fig', confidence: 97 },
    isHealthyProbability: 0.92,
    rawIssues: [],
  },
  {
    species: { scientificName: 'Monstera deliciosa', commonName: 'Swiss cheese plant', confidence: 94 },
    isHealthyProbability: 0.48,
    rawIssues: [
      { providerClass: 'water excess or uneven watering', likelihood: 52 },
      { providerClass: 'nutrient deficiency', likelihood: 34 },
    ],
  },
  {
    species: { scientificName: 'Hedera helix', commonName: 'English ivy', confidence: 88 },
    isHealthyProbability: 0.12,
    rawIssues: [
      { providerClass: 'Tetranychus urticae (spider mite)', likelihood: 81 },
      { providerClass: 'Fungi', likelihood: 44 },
    ],
  },
];

const MOCK_LATENCY_MS = 2000;
let callCount = 0;

export const mockProvider: PlantAnalysisProvider = {
  async analyze(params: AnalyzeParams): Promise<PlantAnalysisResult> {
    await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));

    const sample = SAMPLES[callCount % SAMPLES.length];
    callCount += 1;

    const issues = sample.rawIssues
      .map((issue) => ({ ...issue, treatmentId: matchTreatmentId(issue.providerClass) }))
      .sort((a, b) => b.likelihood - a.likelihood);

    return {
      mode: params.mode,
      verdict: computeVerdict(sample.isHealthyProbability, issues),
      species: sample.species,
      issues,
      analyzedAt: new Date().toISOString(),
      // scansUsed stays undefined: mock mode uses the local counter.
    };
  },

  async forgetDevice(): Promise<void> {
    // Nothing server-side to forget in mock mode.
  },
};
