export interface MatchAnalysis {
  id: string;
  sport: 'football' | 'basketball';
  homeTeam: string;
  awayTeam: string;
  date: string;
  reportSummary: string;
  odds: {
    home: string;
    draw?: string;
    away: string;
  };
  probabilities: {
    home: number;
    draw?: number;
    away: number;
    description: string; // Detailed breakdown of last 6 home/away
  };
  expectedStarters: {
    home: string[];
    away: string[];
  };
  absences: {
    home: string[];
    away: string[];
  };
  tableData: {
    xgHT: { value: string; justification: string; probability: number };
    xgTotal: { value: string; justification: string; probability: number };
    btts: { value: string; justification: string; probability: number };
    playerProps: { value: string; probability: number };
    corners: string;
    booked: string;
    goatPick: { value: string; probability: number };
  };
  basketballProps?: {
    points: { value: string; probability: number };
    reboundsAssists: { value: string; probability: number };
    assists: { value: string; probability: number };
    hottestPick: { value: string; probability: number };
  };
}

export interface SearchState {
  query: string;
  date: string;
  results: MatchAnalysis[];
}
