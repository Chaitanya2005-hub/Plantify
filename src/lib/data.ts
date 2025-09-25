import type { TrendData, Checkup } from '@/types';

export const healthTrends: TrendData[] = [
  { month: 'Jan', soilMoisture: 45, temperature: 15, plantHealth: 80 },
  { month: 'Feb', soilMoisture: 50, temperature: 17, plantHealth: 82 },
  { month: 'Mar', soilMoisture: 55, temperature: 20, plantHealth: 85 },
  { month: 'Apr', soilMoisture: 60, temperature: 22, plantHealth: 88 },
  { month: 'May', soilMoisture: 65, temperature: 25, plantHealth: 90 },
  { month: 'Jun', soilMoisture: 62, temperature: 28, plantHealth: 86 },
  { month: 'Jul', soilMoisture: 58, temperature: 30, plantHealth: 83 },
];

export const mockFieldData = {
    soilHealth: 'Optimal pH, high organic matter.',
    temperature: '28°C, with a high of 32°C expected.',
    leafDiseases: 'Early signs of Gray Leaf Spot detected in Sector 4.',
    plantHealth: 'Overall good, but some stress observed in western sectors.',
    location: 'Vizianagaram',
    cropType: 'Corn',
    fieldConditions: 'Soil moisture is at 60%, slightly below optimal. High humidity in the mornings.',
    leafAnalysisResults: 'Leaf analysis from drone imagery confirms early stage Gray Leaf Spot in 15% of the crop canopy, primarily in Sector 4.',
    historicalData: 'Last year, a similar pattern led to a 10% yield loss due to a delayed fungicide application. Soil nitrogen levels have been consistently dropping over the past 3 seasons.',
    soilPH: '6.8',
    soilNutrients: 'Nitrogen: High, Phosphorus: Medium, Potassium: High',
    soilMoisture: '60%',
};

export const history: Checkup[] = [
    {
      id: '1',
      name: 'Initial Field Scan',
      date: '2023-07-15',
      cropType: 'Corn',
      disease: 'Northern Corn Leaf Blight',
      status: 'At Risk',
    },
    {
      id: '2',
      name: 'Follow-up Analysis',
      date: '2023-07-22',
      cropType: 'Corn',
      disease: 'None',
      status: 'Healthy',
    },
    {
      id: '3',
      name: 'Sector 4 Check',
      date: '2023-08-01',
      cropType: 'Corn',
      disease: 'Gray Leaf Spot',
      status: 'Diseased',
    },
];
