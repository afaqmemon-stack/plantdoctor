import { MOCK_ANALYSIS } from '../../config/appConfig';
import { mockProvider } from './mockProvider';
import { proxyProvider } from './proxyProvider';
import type { PlantAnalysisProvider } from './types';

export * from './types';

/**
 * The provider the app uses. Mock by default until the proxy URL is
 * configured (see appConfig.MOCK_ANALYSIS).
 */
export const plantAnalysisProvider: PlantAnalysisProvider = MOCK_ANALYSIS
  ? mockProvider
  : proxyProvider;
