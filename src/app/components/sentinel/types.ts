export type SeverityLevel = 'critical' | 'high' | 'moderate' | 'low';

export type ThreatType =
  | 'missile'
  | 'drone'
  | 'siren'
  | 'chemical'
  | 'ground';

export interface Alert {
  id: string;
  type: ThreatType;
  severity: SeverityLevel;
  region: string;
  city: string;
  lat: number;
  lon: number;
  timestamp: Date;
  description: string;
  active: boolean;
  estimatedImpact?: string;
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
