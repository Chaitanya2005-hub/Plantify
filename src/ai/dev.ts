import { config } from 'dotenv';
config();

import '@/ai/flows/generate-risk-assessment-report-flow.ts';
import '@/ai/flows/provide-customized-pesticide-recommendation-flow.ts';
import '@/ai/flows/summarize-dashboard-insights-flow.ts';
import '@/ai-soil-analysis-flow.ts';
import '@/ai-crop-health-issues-flow.ts';
import '@/ai/flows/analyze-hyperspectral-image-flow.ts';
import '@/ai/flows/text-to-speech-flow.ts';
import '@/ai/flows/assistant-flow.ts';
