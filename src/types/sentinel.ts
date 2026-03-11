export enum ThreatType {
  MISSILE = 'missile',
  DRONE = 'drone',
  SIREN = 'siren',
  GROUND = 'ground',
  CHEMICAL = 'chemical',
}

export enum SeverityLevel {
  CRITICAL = 'critical',
  HIGH = 'high',
  MODERATE = 'moderate',
  LOW = 'low',
}

export interface Alert {
  _id: string;
  alertGroupId: number;
  type: ThreatType;
  severity: SeverityLevel;
  region: string;
  city: string;
  cityHe: string;
  lat: number;
  lon: number;
  timestamp: string;
  description: string;
  active: boolean;
  isDrill: boolean;
  estimatedImpact?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CityName {
  he: string;
  en: string;
  ar: string;
  ru: string;
}

export interface City {
  _id: string;
  name: CityName;
  zone: string;
  lat: number;
  lng: number;
  countdown: number;
  createdAt: string;
  updatedAt: string;
}

export interface MapCityState {
  city: City;
  alerts: Alert[];
  hasActiveAlert: boolean;
}

export interface MapStateResponse {
  citiesWithAlerts: MapCityState[];
  totalCities: number;
  totalActiveAlerts: number;
}

export interface AlertHistoryResponse {
  data: Alert[];
  total: number;
  page: number;
  limit: number;
}

export interface AlertStatsResponse {
  byType: Record<string, number>;
  bySeverity: Record<string, number>;
  totalActive: number;
}

export interface HealthResponse {
  status: 'ok';
  timestamp: string;
}

export interface AlertHistoryParams {
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
  type?: string;
  severity?: string;
  region?: string;
}

export interface AlertFilters {
  types: ThreatType[];
  severities: SeverityLevel[];
  status: 'all' | 'active' | 'resolved';
}

export interface NewsSource {
  id: string;
  name: string;
}

export interface NewsArticle {
  _id: string;
  url: string;
  __v: number;
  author: string;
  content: string;
  createdAt: string;
  description: string;
  publishedAt: string;
  source: NewsSource;
  title: string;
  updatedAt: string;
  urlToImage: string;
}

export interface NewsItem {
  _id: string;
  title: string;
  description: string;
  source: string;
  author: string;
  url: string;
  urlToImage: string;
  publishedAt: string;
}

export interface MapCity {
  id: string;
  name: string;
  country: string;
  cx: number;
  cy: number;
  isCapital?: boolean;
  hasActiveAlert?: boolean;
  alertSeverity?: SeverityLevel;
}

export interface SimulationAlert {
  type: ThreatType;
  region: string;
  affectedCities: string[];
  estimatedImpact: string;
  threatSource: string;
  instructions: string[];
  severity: SeverityLevel;
  heading: string;
  trajectoryOrigin?: string;
}
