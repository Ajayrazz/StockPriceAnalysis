import { StockPrice } from '../types/stock';

export function generateMockStockData(symbol: string, days: number = 30): StockPrice[] {
  const data: StockPrice[] = [];
  const basePrice = 100 + Math.random() * 400; // Base price between 100-500
  let currentPrice = basePrice;
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    // Random price movement with some trend
    const change = (Math.random() - 0.5) * 20; // +/- 10% change
    currentPrice = Math.max(10, currentPrice + change); // Minimum price of $10
    
    data.push({
      date: date.toISOString().split('T')[0],
      price: Number(currentPrice.toFixed(2)),
      volume: Math.floor(1000000 + Math.random() * 9000000)
    });
  }
  
  return data;
}

export const popularStocks = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corporation' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.' },
  { symbol: 'TSLA', name: 'Tesla Inc.' },
  { symbol: 'META', name: 'Meta Platforms Inc.' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation' },
  { symbol: 'NFLX', name: 'Netflix Inc.' }
];