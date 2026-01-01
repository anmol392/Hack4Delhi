
export enum AQILevel {
  GOOD = 'Good',
  MODERATE = 'Moderate',
  POOR = 'Poor',
  SEVERE = 'Severe',
  HAZARDOUS = 'Hazardous'
}

export type DashboardTheme = 'dark' | 'light';

export type AppView = 'home' | 'rankings' | 'analytics' | 'health' | 'methodology' | 'zone' | 'scan' | 'safezones';

export interface Pollutants {
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
}

export interface HistoricalData {
  time: string;
  aqi: number;
}

export interface Ward {
  id: string;
  name: string;
  zone: string;
  aqi: number;
  status: AQILevel;
  primarySource: string;
  nearestSensor: string;
  sensorDistance: string;
  windSpeed: number;
  humidity: number;
  lastUpdated: string;
  coordinates: { lat: number; lng: number };
  pollutants: Pollutants;
  breakdown: {
    transport: number;
    construction: number;
    industry: number;
    waste: number;
  };
  history: {
    hourly: HistoricalData[];
    daily: HistoricalData[];
    monthly: HistoricalData[];
  };
}

export interface MitigationPlan {
  summary: string;
  steps: string[];
  priority: 'High' | 'Medium' | 'Low';
}

export interface AIForecast {
  prediction: {
    h6: { range: string; category: string };
    h12: { range: string; category: string };
    h24: { range: string; category: string };
  };
  confidence: 'Low' | 'Medium' | 'High';
}

export interface GroundingChunk {
  web?: { uri: string; title: string };
  maps?: { uri: string; title: string };
}
