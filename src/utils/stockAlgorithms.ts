import { StockPrice, StockSpan, ProfitAnalysis, MovingAverage, TrendPoint } from '../types/stock';

// Stock Span Calculator using Monotonic Stack
export function calculateStockSpan(prices: StockPrice[]): StockSpan[] {
  const result: StockSpan[] = [];
  const stack: number[] = []; // Stack to store indices
  
  for (let i = 0; i < prices.length; i++) {
    // Remove indices with higher or equal prices
    while (stack.length > 0 && prices[stack[stack.length - 1]].price <= prices[i].price) {
      stack.pop();
    }
    
    // Calculate span
    const span = stack.length === 0 ? i + 1 : i - stack[stack.length - 1];
    
    result.push({
      date: prices[i].date,
      price: prices[i].price,
      span
    });
    
    stack.push(i);
  }
  
  return result;
}

// Max Profit Finder using Greedy Linear Scan
export function findMaxProfit(prices: StockPrice[]): ProfitAnalysis {
  if (prices.length < 2) {
    return {
      buyDate: '',
      sellDate: '',
      buyPrice: 0,
      sellPrice: 0,
      profit: 0
    };
  }
  
  let minPriceIndex = 0;
  let maxProfit = 0;
  let bestBuyIndex = 0;
  let bestSellIndex = 0;
  
  for (let i = 1; i < prices.length; i++) {
    const currentProfit = prices[i].price - prices[minPriceIndex].price;
    
    if (currentProfit > maxProfit) {
      maxProfit = currentProfit;
      bestBuyIndex = minPriceIndex;
      bestSellIndex = i;
    }
    
    if (prices[i].price < prices[minPriceIndex].price) {
      minPriceIndex = i;
    }
  }
  
  return {
    buyDate: prices[bestBuyIndex].date,
    sellDate: prices[bestSellIndex].date,
    buyPrice: prices[bestBuyIndex].price,
    sellPrice: prices[bestSellIndex].price,
    profit: maxProfit
  };
}

// Moving Average Calculator using Sliding Window
export function calculateMovingAverages(prices: StockPrice[], windowSize: number = 5): MovingAverage[] {
  const result: MovingAverage[] = [];
  
  for (let i = 0; i < prices.length; i++) {
    if (i < windowSize - 1) {
      result.push({
        date: prices[i].date,
        price: prices[i].price,
        sma: 0,
        wma: 0
      });
      continue;
    }
    
    // Simple Moving Average (SMA)
    let sum = 0;
    for (let j = i - windowSize + 1; j <= i; j++) {
      sum += prices[j].price;
    }
    const sma = sum / windowSize;
    
    // Weighted Moving Average (WMA)
    let weightedSum = 0;
    let weightSum = 0;
    for (let j = i - windowSize + 1; j <= i; j++) {
      const weight = j - (i - windowSize + 1) + 1;
      weightedSum += prices[j].price * weight;
      weightSum += weight;
    }
    const wma = weightedSum / weightSum;
    
    result.push({
      date: prices[i].date,
      price: prices[i].price,
      sma: Number(sma.toFixed(2)),
      wma: Number(wma.toFixed(2))
    });
  }
  
  return result;
}

// Trend Detection using Array Traversal
export function detectTrends(prices: StockPrice[], windowSize: number = 3): TrendPoint[] {
  const result: TrendPoint[] = [];
  
  for (let i = 0; i < prices.length; i++) {
    if (i < windowSize - 1) {
      result.push({
        date: prices[i].date,
        price: prices[i].price,
        trend: 'neutral',
        strength: 0
      });
      continue;
    }
    
    // Calculate trend based on price changes
    let increases = 0;
    let decreases = 0;
    let totalChange = 0;
    
    for (let j = i - windowSize + 2; j <= i; j++) {
      const change = prices[j].price - prices[j - 1].price;
      totalChange += Math.abs(change);
      
      if (change > 0) increases++;
      else if (change < 0) decreases++;
    }
    
    const avgChange = totalChange / (windowSize - 1);
    const trendRatio = (increases - decreases) / (windowSize - 1);
    
    let trend: 'bullish' | 'bearish' | 'neutral';
    let strength: number;
    
    if (trendRatio > 0.3) {
      trend = 'bullish';
      strength = Math.min(trendRatio * avgChange, 100);
    } else if (trendRatio < -0.3) {
      trend = 'bearish';
      strength = Math.min(Math.abs(trendRatio) * avgChange, 100);
    } else {
      trend = 'neutral';
      strength = 0;
    }
    
    result.push({
      date: prices[i].date,
      price: prices[i].price,
      trend,
      strength: Number(strength.toFixed(2))
    });
  }
  
  return result;
}