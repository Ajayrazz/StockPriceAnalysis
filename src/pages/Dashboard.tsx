import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Activity, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StockSelector from '../components/StockSelector';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateMockStockData } from '../utils/mockData';
import { calculateStockSpan, findMaxProfit, calculateMovingAverages, detectTrends } from '../utils/stockAlgorithms';
import { StockPrice, AnalysisResult } from '../types/stock';

export default function Dashboard() {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [stockData, setStockData] = useState<StockPrice[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    loadStockData();
  }, [selectedStock, days]);

  const loadStockData = async () => {
    setLoading(true);
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const data = generateMockStockData(selectedStock, days);
      setStockData(data);
      
      // Run all algorithms
      const stockSpan = calculateStockSpan(data);
      const maxProfit = findMaxProfit(data);
      const movingAverages = calculateMovingAverages(data);
      const trends = detectTrends(data);
      
      setAnalysis({
        stockSpan,
        maxProfit,
        movingAverages,
        trends
      });
    } catch (error) {
      console.error('Error loading stock data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading stock analysis..." />;
  }

  const currentPrice = stockData[stockData.length - 1]?.price || 0;
  const previousPrice = stockData[stockData.length - 2]?.price || 0;
  const priceChange = currentPrice - previousPrice;
  const priceChangePercent = previousPrice ? (priceChange / previousPrice) * 100 : 0;

  const bullishTrends = analysis?.trends.filter(t => t.trend === 'bullish').length || 0;
  const bearishTrends = analysis?.trends.filter(t => t.trend === 'bearish').length || 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Stock Analysis Dashboard</h1>
        <p className="text-gray-600">Comprehensive analysis using advanced data structures and algorithms</p>
      </div>

      <StockSelector
        selectedStock={selectedStock}
        onStockChange={setSelectedStock}
        days={days}
        onDaysChange={setDays}
      />

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Price</p>
              <p className="text-2xl font-bold text-gray-900">${currentPrice.toFixed(2)}</p>
              <p className={`text-sm ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
              </p>
            </div>
            {priceChange >= 0 ? (
              <TrendingUp className="w-8 h-8 text-green-500" />
            ) : (
              <TrendingDown className="w-8 h-8 text-red-500" />
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Max Profit</p>
              <p className="text-2xl font-bold text-green-600">${analysis?.maxProfit.profit.toFixed(2)}</p>
              <p className="text-sm text-gray-500">Best buy/sell scenario</p>
            </div>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Stock Span</p>
              <p className="text-2xl font-bold text-blue-600">
                {analysis?.stockSpan.reduce((sum, s) => sum + s.span, 0) / (analysis?.stockSpan.length || 1) || 0}
              </p>
              <p className="text-sm text-gray-500">Days analysis</p>
            </div>
            <BarChart3 className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Trend Analysis</p>
              <p className="text-2xl font-bold text-purple-600">
                {bullishTrends > bearishTrends ? 'Bullish' : bearishTrends > bullishTrends ? 'Bearish' : 'Neutral'}
              </p>
              <p className="text-sm text-gray-500">{bullishTrends}↑ {bearishTrends}↓</p>
            </div>
            <Activity className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Price Chart */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Movement</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stockData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(date) => new Date(date).toLocaleDateString()}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                domain={['dataMin - 5', 'dataMax + 5']}
              />
              <Tooltip
                labelFormatter={(date) => new Date(date).toLocaleDateString()}
                formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
              />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="#3B82F6" 
                strokeWidth={2}
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#1D4ED8' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Algorithm Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Stock Spans</h3>
          <div className="space-y-3">
            {analysis?.stockSpan.slice(-5).map((span, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{new Date(span.date).toLocaleDateString()}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium">${span.price.toFixed(2)}</span>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    {span.span} days
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Profit Analysis</h3>
          {analysis?.maxProfit.profit ? (
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Buy Date:</span>
                <span className="text-sm font-medium">{new Date(analysis.maxProfit.buyDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Sell Date:</span>
                <span className="text-sm font-medium">{new Date(analysis.maxProfit.sellDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Buy Price:</span>
                <span className="text-sm font-medium">${analysis.maxProfit.buyPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Sell Price:</span>
                <span className="text-sm font-medium">${analysis.maxProfit.sellPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t">
                <span className="text-sm font-semibold text-gray-900">Total Profit:</span>
                <span className="text-sm font-bold text-green-600">${analysis.maxProfit.profit.toFixed(2)}</span>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No profitable trades found in selected period</p>
          )}
        </div>
      </div>
    </div>
  );
}