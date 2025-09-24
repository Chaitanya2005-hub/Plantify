export type Checkup = {
  id: string;
  name: string;
  date: string;
  cropType: string;
  disease: string;
  status: 'Healthy' | 'At Risk' | 'Diseased';
};

export type TrendData = {
  month: string;
  soilMoisture: number;
  temperature: number;
  plantHealth: number;
};
