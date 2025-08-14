export interface StockPrice {
  date: string;
  price: number;
  volume?: number;
}

export interface StockSpan {
  date: string;
  price: number;
  span: number;
}

export interface ProfitAnalysis {
  buyDate: string;
  sellDate: string;
  buyPrice: number;
  sellPrice: number;
  profit: number;
}

export interface MovingAverage {
  date: string;
  price: number;
  sma: number;
  wma: number;
}

export interface TrendPoint {
  date: string;
  price: number;
  trend: 'bullish' | 'bearish' | 'neutral';
  strength: number;
}

export interface AnalysisResult {
  stockSpan: StockSpan[];
  maxProfit: ProfitAnalysis;
  movingAverages: MovingAverage[];
  trends: TrendPoint[];
}