/**
 * Treatment library index. Each entry maps Plant.id health-assessment class
 * names (via lowercase-substring aliases) to a treatment id. The user-facing
 * content (name, explanation, numbered steps) lives in the `treatments`
 * i18n namespace — src/i18n/locales/treatments/en.json — so it localizes
 * like everything else.
 *
 * ORDER MATTERS: specific entries must come before generic catch-alls
 * ("powdery mildew" before "fungus", "root rot" before "drainage").
 */

export type TreatmentType = 'care' | 'disease' | 'pest';

export interface TreatmentEntry {
  id: string;
  type: TreatmentType;
  /** Lowercase substrings matched against the provider's class name. */
  matches: string[];
}

export const GENERIC_TREATMENT_ID = 'generic';

export const TREATMENT_LIBRARY: TreatmentEntry[] = [
  // --- Watering & soil -------------------------------------------------
  { id: 'overwatering', type: 'care', matches: ['water excess', 'overwatering', 'uneven watering', 'too much water'] },
  { id: 'underwatering', type: 'care', matches: ['water deficiency', 'underwatering', 'drought', 'dehydration'] },
  { id: 'root-rot', type: 'disease', matches: ['root rot', 'phytophthora root', 'pythium', 'rhizoctonia'] },
  { id: 'poor-drainage', type: 'care', matches: ['drainage', 'waterlogging', 'waterlogged', 'compacted soil'] },
  { id: 'fertilizer-burn', type: 'care', matches: ['salt excess', 'fertilizer burn', 'over-fertil', 'salinity', 'fertilization excess'] },
  { id: 'nutrient-deficiency', type: 'care', matches: ['nutrient deficiency', 'chlorosis', 'nitrogen deficiency', 'iron deficiency', 'magnesium deficiency', 'potassium deficiency', 'phosphorus deficiency', 'lack of nutrients'] },
  { id: 'edema', type: 'care', matches: ['edema', 'oedema'] },

  // --- Light & environment ---------------------------------------------
  { id: 'leaf-scorch', type: 'care', matches: ['leaf scorch', 'sunburn', 'light excess', 'sunscald', 'too much light'] },
  { id: 'low-light', type: 'care', matches: ['lack of light', 'light deficiency', 'insufficient light', 'etiolation', 'too little light'] },
  { id: 'low-humidity', type: 'care', matches: ['low humidity', 'dry air', 'humidity deficiency'] },
  { id: 'cold-damage', type: 'care', matches: ['frost', 'cold damage', 'chilling', 'freezing', 'low temperature'] },
  { id: 'heat-stress', type: 'care', matches: ['heat stress', 'high temperature', 'heat damage'] },
  { id: 'transplant-shock', type: 'care', matches: ['transplant', 'repotting stress'] },
  { id: 'rootbound', type: 'care', matches: ['rootbound', 'root bound', 'pot bound', 'root-bound'] },

  // --- Fungal diseases (specific before generic) ------------------------
  { id: 'powdery-mildew', type: 'disease', matches: ['powdery mildew', 'erysiph', 'oidium', 'podosphaera', 'sphaerotheca'] },
  { id: 'downy-mildew', type: 'disease', matches: ['downy mildew', 'peronospora', 'plasmopara'] },
  { id: 'gray-mold', type: 'disease', matches: ['gray mold', 'grey mold', 'grey mould', 'gray mould', 'botrytis'] },
  { id: 'black-spot', type: 'disease', matches: ['black spot', 'diplocarpon'] },
  { id: 'shot-hole', type: 'disease', matches: ['shot hole', 'stigmina', 'wilsonomyces'] },
  { id: 'anthracnose', type: 'disease', matches: ['anthracnose', 'colletotrichum', 'gloeosporium'] },
  { id: 'rust', type: 'disease', matches: ['rust', 'puccini', 'uromyces', 'phragmidium'] },
  { id: 'fungal-leaf-spot', type: 'disease', matches: ['leaf spot', 'septoria', 'cercospora', 'alternaria', 'phyllosticta', 'ascochyta'] },
  { id: 'blight', type: 'disease', matches: ['blight', 'phytophthora infestans'] },
  { id: 'canker', type: 'disease', matches: ['canker', 'nectria', 'botryosphaeria', 'cytospora'] },
  { id: 'verticillium-wilt', type: 'disease', matches: ['verticillium'] },
  { id: 'fusarium-wilt', type: 'disease', matches: ['fusarium'] },
  { id: 'sooty-mold', type: 'disease', matches: ['sooty mold', 'sooty mould', 'capnodium'] },

  // --- Bacterial & viral -------------------------------------------------
  { id: 'bacterial-leaf-spot', type: 'disease', matches: ['bacterial spot', 'bacterial leaf', 'xanthomonas', 'pseudomonas', 'erwinia', 'bacteria'] },
  { id: 'mosaic-virus', type: 'disease', matches: ['mosaic', 'virus', 'viral'] },

  // --- Pests (specific before generic) -----------------------------------
  { id: 'spider-mites', type: 'pest', matches: ['spider mite', 'tetranych', 'red mite', 'mite', 'acari'] },
  { id: 'aphids', type: 'pest', matches: ['aphid', 'aphis', 'greenfly', 'blackfly'] },
  { id: 'mealybugs', type: 'pest', matches: ['mealybug', 'mealy bug', 'pseudococc'] },
  { id: 'scale-insects', type: 'pest', matches: ['scale insect', 'coccidae', 'diaspididae', 'coccoidea', 'scale'] },
  { id: 'thrips', type: 'pest', matches: ['thrips', 'thysanoptera'] },
  { id: 'whiteflies', type: 'pest', matches: ['whitefly', 'white fly', 'aleyrod'] },
  { id: 'fungus-gnats', type: 'pest', matches: ['fungus gnat', 'sciarid', 'gnat'] },
  { id: 'leaf-miners', type: 'pest', matches: ['leaf miner', 'leafminer', 'agromyz'] },
  { id: 'caterpillars', type: 'pest', matches: ['caterpillar', 'lepidoptera', 'moth larva', 'cutworm'] },
  { id: 'slugs-snails', type: 'pest', matches: ['slug', 'snail', 'gastropod', 'mollus'] },

  // --- Natural / mechanical ----------------------------------------------
  { id: 'senescence', type: 'care', matches: ['senescence', 'natural aging', 'aging', 'old leaves'] },
  { id: 'mechanical-damage', type: 'care', matches: ['mechanical damage', 'physical damage', 'mechanical injuries'] },

  // --- Generic catch-alls (MUST stay last) --------------------------------
  { id: 'generic-fungus', type: 'disease', matches: ['fungi', 'fungus', 'fungal', 'mildew', 'mold', 'mould'] },
  { id: 'generic-pests', type: 'pest', matches: ['insect', 'insecta', 'pest', 'animalia', 'arthropod'] },
];

/**
 * Map a provider disease-class name to a treatment id.
 * Returns undefined when nothing matches — callers show the generic entry.
 */
export function matchTreatmentId(providerClass: string): string | undefined {
  const normalized = providerClass.toLowerCase();
  for (const entry of TREATMENT_LIBRARY) {
    if (entry.matches.some((alias) => normalized.includes(alias))) {
      return entry.id;
    }
  }
  return undefined;
}

export function treatmentType(treatmentId: string): TreatmentType | undefined {
  return TREATMENT_LIBRARY.find((e) => e.id === treatmentId)?.type;
}
