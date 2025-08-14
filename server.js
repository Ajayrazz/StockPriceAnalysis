const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock stock data generator
function generateMockStockData(symbol, days = 30) {
  const data = [];
  const basePrice = 100 + Math.random() * 400;
  let currentPrice = basePrice;
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    
    const change = (Math.random() - 0.5) * 20;
    currentPrice = Math.max(10, currentPrice + change);
    
    data.push({
      date: date.toISOString().split('T')[0],
      price: Number(currentPrice.toFixed(2)),
      volume: Math.floor(1000000 + Math.random() * 9000000)
    });
  }
  
  return data;
}

// Stock Span Calculator using Monotonic Stack
function calculateStockSpan(prices) {
  const result = [];
  const stack = [];
  
  for (let i = 0; i < prices.length; i++) {
    while (stack.length > 0 && prices[stack[stack.length - 1]].price <= prices[i].price) {
      stack.pop();
    }
    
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
function findMaxProfit(prices) {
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
function calculateMovingAverages(prices, windowSize = 5) {
  const result = [];
  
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
    
    let sum = 0;
    for (let j = i - windowSize + 1; j <= i; j++) {
      sum += prices[j].price;
    }
    const sma = sum / windowSize;
    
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
function detectTrends(prices, windowSize = 3) {
  const result = [];
  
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
    
    let trend, strength;
    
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

// API Routes
app.get('/api/prices/:symbol', (req, res) => {
  const { symbol } = req.params;
  const { days = 30 } = req.query;
  
  try {
    const stockData = generateMockStockData(symbol, parseInt(days));
    res.json({ success: true, data: stockData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/span/:symbol', (req, res) => {
  const { symbol } = req.params;
  const { days = 30 } = req.query;
  
  try {
    const stockData = generateMockStockData(symbol, parseInt(days));
    const spanData = calculateStockSpan(stockData);
    res.json({ success: true, data: spanData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/profit/:symbol', (req, res) => {
  const { symbol } = req.params;
  const { days = 30 } = req.query;
  
  try {
    const stockData = generateMockStockData(symbol, parseInt(days));
    const profitData = findMaxProfit(stockData);
    res.json({ success: true, data: profitData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/moving-average/:symbol', (req, res) => {
  const { symbol } = req.params;
  const { days = 30, window = 5 } = req.query;
  
  try {
    const stockData = generateMockStockData(symbol, parseInt(days));
    const movingAverageData = calculateMovingAverages(stockData, parseInt(window));
    res.json({ success: true, data: movingAverageData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/trends/:symbol', (req, res) => {
  const { symbol } = req.params;
  const { days = 30, window = 3 } = req.query;
  
  try {
    const stockData = generateMockStockData(symbol, parseInt(days));
    const trendData = detectTrends(stockData, parseInt(window));
    res.json({ success: true, data: trendData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Comprehensive analysis endpoint
app.get('/api/analysis/:symbol', (req, res) => {
  const { symbol } = req.params;
  const { days = 30, window = 5, trendWindow = 3 } = req.query;
  
  try {
    const stockData = generateMockStockData(symbol, parseInt(days));
    
    const analysis = {
      prices: stockData,
      stockSpan: calculateStockSpan(stockData),
      maxProfit: findMaxProfit(stockData),
      movingAverages: calculateMovingAverages(stockData, parseInt(window)),
      trends: detectTrends(stockData, parseInt(trendWindow))
    };
    
    res.json({ success: true, data: analysis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, 'dist')));

// Catch all handler: send back React's index.html file
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Stock Analysis API Server running on port ${PORT}`);
  console.log(`📊 Available endpoints:`);
  console.log(`   GET /api/prices/:symbol?days=30`);
  console.log(`   GET /api/span/:symbol?days=30`);
  console.log(`   GET /api/profit/:symbol?days=30`);
  console.log(`   GET /api/moving-average/:symbol?days=30&window=5`);
  console.log(`   GET /api/trends/:symbol?days=30&window=3`);
  console.log(`   GET /api/analysis/:symbol?days=30&window=5&trendWindow=3`);
});