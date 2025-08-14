import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import StockSelector from '../components/StockSelector';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateMockStockData } from '../utils/mockData';
import { detectTrends } from '../utils/stockAlgorithms';
import { StockPrice, TrendPoint } from '../types/stock';

export default function TrendsPage() {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [days, setDays] = useState(30);
  const [windowSize, setWindowSize] = useState(5);
  const [loading, setLoading] = useState(true);
  const [stockData, setStockData] = useState<StockPrice[]>([]);
  const [trendData, setTrendData] = useState<TrendPoint[]>([]);

  useEffect(() => {
    loadStockData();
  }, [selectedStock, days, windowSize]);

  const loadStockData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const data = generateMockStockData(selectedStock, days);
      const trends = detectTrends(data, windowSize);
      
      setStockData(data);
      setTrendData(trends);
    } catch (error) {
      console.error('Error loading trend data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Detecting trends using array traversal algorithms..." />;
  }

  const bullishTrends = trendData.filter(t => t.trend === 'bullish').length;
  const bearishTrends = trendData.filter(t => t.trend === 'bearish').length;
  const neutralTrends = trendData.filter(t => t.trend === 'neutral').length;

  const overallTrend = bullishTrends > bearishTrends ? 'bullish' : 
                      bearishTrends > bullishTrends ? 'bearish' : 'neutral';

  const avgBullishStrength = bullishTrends > 0 
    ? trendData.filter(t => t.trend === 'bullish').reduce((sum, t) => sum + t.strength, 0) / bullishTrends 
    : 0;

  const avgBearishStrength = bearishTrends > 0 
    ? trendData.filter(t => t.trend === 'bearish').reduce((sum, t) => sum + t.strength, 0) / bearishTrends 
    : 0;

  const chartData = trendData.map(item => ({
    ...item,
    trendValue: item.trend === 'bullish' ? 1 : item.trend === 'bearish' ? -1 : 0,
    strengthValue: item.trend === 'bullish' ? item.strength : 
                   item.trend === 'bearish' ? -item.strength : 0
  }));

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Trend Analysis</h1>
        <p className="text-gray-600">Using Array Traversal algorithms to detect bullish, bearish, and neutral market trends</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <StockSelector
          selectedStock={selectedStock}
          onStockChange={setSelectedStock}
          days={days}
          onDaysChange={setDays}
        />
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <label htmlFor="trendWindow" className="block text-sm font-medium text-gray-700 mb-2">
            Trend Window Size (Days)
          </label>
          <select
            id="trendWindow"
            value={windowSize}
            onChange={(e) => setWindowSize(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={3}>3 Days</option>
            <option value={5}>5 Days</option>
            <option value={7}>7 Days</option>
            <option value={10}>10 Days</option>
          </select>
        </div>
      </div>

      {/* Overall Trend Card */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Overall Market Sentiment</h3>
            <p className="text-3xl font-bold flex items-center">
              {overallTrend === 'bullish' && (
                <>
                  <TrendingUp className="w-8 h-8 text-green-500 mr-2" />
                  <span className="text-green-600">Bullish</span>
                </>
              )}
              {overallTrend === 'bearish' && (
                <>
                  <TrendingDown className="w-8 h-8 text-red-500 mr-2" />
                  <span className="text-red-600">Bearish</span>
                </>
              )}
              {overallTrend === 'neutral' && (
                <>
                  <Minus className="w-8 h-8 text-gray-500 mr-2" />
                  <span className="text-gray-600">Neutral</span>
                </>
              )}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Based on {windowSize}-day analysis</p>
            <p className="text-xs text-gray-500">
              {bullishTrends} bullish • {bearishTrends} bearish • {neutralTrends} neutral
            </p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Bullish Trends</p>
              <p className="text-2xl font-bold text-green-600">{bullishTrends}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Bearish Trends</p>
              <p className="text-2xl font-bold text-red-600">{bearishTrends}</p>
            </div>
            <TrendingDown className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Bull Strength</p>
              <p className="text-2xl font-bold text-green-600">{avgBullishStrength.toFixed(1)}</p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-600 font-bold text-sm">S</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Bear Strength</p>
              <p className="text-2xl font-bold text-red-600">{avgBearishStrength.toFixed(1)}</p>
            </div>
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
              <span className="text-red-600 font-bold text-sm">S</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Price with Trend Indicators</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(date) => new Date(date).toLocaleDateString()}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={(date) => new Date(date).toLocaleDateString()}
                  formatter={(value: number, name: string) => {
                    if (name === 'price') return [`$${value.toFixed(2)}`, 'Price'];
                    return [value, name];
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="price" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={(props) => {
                    const { payload } = props;
                    if (payload?.trend === 'bullish') {
                      return <circle {...props} fill="#10B981" stroke="#10B981" strokeWidth={2} r={4} />;
                    }
                    if (payload?.trend === 'bearish') {
                      return <circle {...props} fill="#EF4444" stroke="#EF4444" strokeWidth={2} r={4} />;
                    }
                    return <circle {...props} fill="#6B7280" stroke="#6B7280" strokeWidth={2} r={3} />;
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Trend Strength Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(date) => new Date(date).toLocaleDateString()}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={(date) => new Date(date).toLocaleDateString()}
                  formatter={(value: number) => [
                    `${Math.abs(value).toFixed(1)} ${value >= 0 ? 'Bullish' : 'Bearish'}`, 
                    'Strength'
                  ]}
                />
                <Area 
                  type="monotone" 
                  dataKey="strengthValue" 
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Trend Timeline */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Trend Timeline</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trend</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Strength</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Signal</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {trendData.slice().reverse().slice(0, 10).map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(item.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${item.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      item.trend === 'bullish' 
                        ? 'bg-green-100 text-green-800' 
                        : item.trend === 'bearish'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {item.trend === 'bullish' && <TrendingUp className="w-3 h-3 mr-1" />}
                      {item.trend === 'bearish' && <TrendingDown className="w-3 h-3 mr-1" />}
                      {item.trend === 'neutral' && <Minus className="w-3 h-3 mr-1" />}
                      {item.trend}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className={`h-2 rounded-full ${
                            item.trend === 'bullish' ? 'bg-green-500' : 
                            item.trend === 'bearish' ? 'bg-red-500' : 'bg-gray-500'
                          }`}
                          style={{ width: `${Math.min((item.strength / 100) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">{item.strength.toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.strength > 50 ? 'Strong' : item.strength > 20 ? 'Moderate' : 'Weak'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Algorithm Explanation */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-indigo-900 mb-3">Array Traversal Trend Detection</h3>
        <p className="text-indigo-800 text-sm mb-3">
          This algorithm analyzes price changes over a sliding window to determine trend direction and strength. 
          It counts increases vs decreases and calculates trend strength based on price volatility.
        </p>
        <div className="bg-white rounded p-4">
          <code className="text-sm text-gray-800">
            {`// Analyze price changes in window
let increases = 0, decreases = 0, totalChange = 0;
for (let i = 1; i < windowSize; i++) {
  let change = prices[i] - prices[i-1];
  totalChange += Math.abs(change);
  if (change > 0) increases++;
  else if (change < 0) decreases++;
}

let trendRatio = (increases - decreases) / (windowSize - 1);
let trend = trendRatio > 0.3 ? 'bullish' : 
            trendRatio < -0.3 ? 'bearish' : 'neutral';`}
          </code>
        </div>
      </div>
    </div>
  );
}