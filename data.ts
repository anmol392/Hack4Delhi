
import { Ward, AQILevel } from './types';

const generateHistory = (count: number, base: number) => {
  return Array.from({ length: count }).map((_, i) => ({
    time: i.toString(),
    aqi: Math.max(0, base + Math.floor(Math.random() * 100 - 50))
  }));
};

export const DELHI_WARDS: Ward[] = [
  {
    id: '1',
    name: 'Anand Vihar',
    zone: 'East Delhi',
    aqi: 452,
    status: AQILevel.HAZARDOUS,
    primarySource: 'Vehicle Emissions',
    nearestSensor: 'CPCB - Anand Vihar ISBT',
    sensorDistance: '0.4km',
    windSpeed: 4.2,
    humidity: 62,
    lastUpdated: '2:15 PM',
    coordinates: { lat: 28.6465, lng: 77.3167 },
    pollutants: { pm25: 410, pm10: 520, no2: 85, so2: 22, co: 4.5 },
    breakdown: { transport: 65, construction: 15, industry: 10, waste: 10 },
    history: {
      hourly: generateHistory(24, 452),
      daily: generateHistory(7, 430),
      monthly: generateHistory(30, 400)
    }
  },
  {
    id: '2',
    name: 'RK Puram',
    zone: 'South Delhi',
    aqi: 284,
    status: AQILevel.POOR,
    primarySource: 'Construction Dust',
    nearestSensor: 'DPCC - RK Puram',
    sensorDistance: '0.8km',
    windSpeed: 5.1,
    humidity: 58,
    lastUpdated: '2:10 PM',
    coordinates: { lat: 28.5660, lng: 77.1767 },
    pollutants: { pm25: 140, pm10: 210, no2: 45, so2: 12, co: 1.8 },
    breakdown: { transport: 30, construction: 45, industry: 5, waste: 20 },
    history: {
      hourly: generateHistory(24, 284),
      daily: generateHistory(7, 260),
      monthly: generateHistory(30, 240)
    }
  },
  {
    id: '3',
    name: 'Okhla Ph-II',
    zone: 'South-East Delhi',
    aqi: 389,
    status: AQILevel.SEVERE,
    primarySource: 'Industrial Waste',
    nearestSensor: 'CPCB - NSIC Okhla',
    sensorDistance: '1.2km',
    windSpeed: 3.8,
    humidity: 55,
    lastUpdated: '2:30 PM',
    coordinates: { lat: 28.5300, lng: 77.2800 },
    pollutants: { pm25: 320, pm10: 410, no2: 72, so2: 35, co: 3.2 },
    breakdown: { transport: 20, construction: 10, industry: 60, waste: 10 },
    history: {
      hourly: generateHistory(24, 389),
      daily: generateHistory(7, 350),
      monthly: generateHistory(30, 320)
    }
  },
  {
    id: '4',
    name: 'Dwarka Sec-8',
    zone: 'South-West Delhi',
    aqi: 195,
    status: AQILevel.MODERATE,
    primarySource: 'Transport',
    nearestSensor: 'IMD - Dwarka',
    sensorDistance: '1.5km',
    windSpeed: 6.5,
    humidity: 45,
    lastUpdated: '2:20 PM',
    coordinates: { lat: 28.5600, lng: 77.0600 },
    pollutants: { pm25: 85, pm10: 145, no2: 32, so2: 8, co: 1.2 },
    breakdown: { transport: 50, construction: 20, industry: 5, waste: 25 },
    history: {
      hourly: generateHistory(24, 195),
      daily: generateHistory(7, 180),
      monthly: generateHistory(30, 160)
    }
  },
  {
    id: '5',
    name: 'Lodhi Road',
    zone: 'Central Delhi',
    aqi: 82,
    status: AQILevel.GOOD,
    primarySource: 'Lush Greenery',
    nearestSensor: 'IMD - Lodhi Road',
    sensorDistance: '0.2km',
    windSpeed: 7.2,
    humidity: 40,
    lastUpdated: '2:35 PM',
    coordinates: { lat: 28.5910, lng: 77.2273 },
    pollutants: { pm25: 35, pm10: 65, no2: 18, so2: 5, co: 0.6 },
    breakdown: { transport: 40, construction: 10, industry: 0, waste: 50 },
    history: {
      hourly: generateHistory(24, 82),
      daily: generateHistory(7, 75),
      monthly: generateHistory(30, 70)
    }
  },
  {
    id: '6',
    name: 'Rohini Sec-16',
    zone: 'North-West Delhi',
    aqi: 312,
    status: AQILevel.SEVERE,
    primarySource: 'Waste Burning',
    nearestSensor: 'DPCC - Rohini',
    sensorDistance: '0.9km',
    windSpeed: 4.5,
    humidity: 50,
    lastUpdated: '2:25 PM',
    coordinates: { lat: 28.7300, lng: 77.1100 },
    pollutants: { pm25: 240, pm10: 310, no2: 58, so2: 18, co: 2.1 },
    breakdown: { transport: 25, construction: 20, industry: 15, waste: 40 },
    history: {
      hourly: generateHistory(24, 312),
      daily: generateHistory(7, 290),
      monthly: generateHistory(30, 270)
    }
  }
];

export const MCD_ZONES = [
  'North Delhi', 'Central Delhi', 'East Delhi', 'Shahdara', 'West Delhi',
  'North-West Delhi', 'South Delhi', 'South-East Delhi', 'South-West Delhi',
  'Outer Delhi'
];
