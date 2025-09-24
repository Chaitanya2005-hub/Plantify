import type { Checkup, TrendData } from '@/types';

export const checkupHistory: Checkup[] = [
  { id: '1', name: 'Alpha-1', date: '2024-07-15', cropType: 'Corn', disease: 'Northern Corn Leaf Blight', status: 'At Risk' },
  { id: '2', name: 'Beta-7', date: '2024-07-12', cropType: 'Soybean', disease: 'None', status: 'Healthy' },
  { id: '3', name: 'Gamma-3', date: '2024-07-10', cropType: 'Wheat', disease: 'Powdery Mildew', status: 'Diseased' },
  { id: '4', name: 'Alpha-1', date: '2024-06-28', cropType: 'Corn', disease: 'None', status: 'Healthy' },
  { id: '5', name: 'Delta-5', date: '2024-06-25', cropType: 'Corn', disease: 'Gray Leaf Spot', status: 'At Risk' },
  { id: '6', name: 'Beta-7', date: '2024-06-20', cropType: 'Soybean', disease: 'None', status: 'Healthy' },
];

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
    location: 'Central Valley, California',
    cropType: 'Corn',
    fieldConditions: 'Soil moisture is at 60%, slightly below optimal. High humidity in the mornings.',
    leafAnalysisResults: 'Leaf analysis from drone imagery confirms early stage Gray Leaf Spot in 15% of the crop canopy, primarily in Sector 4.',
    historicalData: 'Last year, a similar pattern led to a 10% yield loss due to a delayed fungicide application. Soil nitrogen levels have been consistently dropping over the past 3 seasons.',
    soilPH: '6.8',
    soilNutrients: 'Nitrogen: High, Phosphorus: Medium, Potassium: High',
    soilMoisture: '60%',
};
