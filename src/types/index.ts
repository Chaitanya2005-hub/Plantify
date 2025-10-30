

export type Checkup = {
  id: string;
  name: string;
  date: string;
  cropType: string;
  disease: string;
  status: 'Healthy' | 'At Risk' | 'Diseased';
  imageUrl?: string;
};

export type TrendData = {
  month: string;
  soilMoisture: number;
  temperature: number;
  plantHealth: number;
};

export type WeatherData = {
  temperature: number;
  windSpeed: number;
  humidity: number;
  sunHours: number;
  location: string;
  isDay: boolean;
};

declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
    }
}

    
