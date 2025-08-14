import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StockSelector from '../components/StockSelector';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateMockStockData } from '../utils/mockData';
import { calculateMovingAverages } from '../utils/stockAlgorithms';
import { StockPrice, MovingAverage } from '../types/stock';

export default function MovingAveragePage() {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [days, setDays] = useState(30);
  const [windowSize, setWindowSize] = useState(5);
  const [loading, setLoading] = useState(true);
  const [stockData, setStockData] = useState<StockPrice[]>([]);
  const [movingAverages, setMovingAverages] = useState<MovingAverage[]>([]);

  useEffect(() => {
    loadStockData();
  }, [selectedStock, days, windowSize]);

  const loadStockData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const data = generateMockStockData(selectedStock, days);
      const averages = calculateMovingAverages(data, windowSize);
      
      setStockData(data);
      setMovingAverages(averages);
    } catch (error) {
      console.error('Error loading moving average data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Calculating moving averages using sliding window..." />;
  }

  const validAverages = movingAverages.filter(ma => ma.sma > 0);
  const avgSMA = validAverages.length > 0 ? validAverages.reduce((sum, ma) => sum + ma.sma, 0) / validAverages.length : 0;
  const avgWMA = validAverages.length > 0 ? validAverages.reduce((sum, ma) => sum + ma.wma, 0) / validAverages.length : 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Moving Average Analysis</h1>
        <p className="text-gray-600">Using Sliding Window technique to calculate Simple and Weighted Moving Averages</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <StockSelector
          selectedStock={selectedStock}
          onStockChange={setSelectedStock}
          days={days}
          onDaysChange={setDays}
        />
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <label htmlFor="windowSize" className="block text-sm font-medium text-gray-700 mb-2">
            Window Size (Days)
          </label>
          <select
            id="windowSize"
            value={windowSize}
            onChange={(e) => setWindowSize(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={3}>3 Days</option>
            <option value={5}>5 Days</option>
            <option value={7}>7 Days</option>
            <option value={10}>10 Days</option>
            <option value={14}>14 Days</option>
            <option value={20}>20 Days</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Avg SMA</h3>
          <p className="text-3xl font-bold text-blue-600">${avgSMA.toFixed(2)}</p>
          <p className="text-sm text-gray-600">Simple Moving Average</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Avg WMA</h3>
          <p className="text-3xl font-bold text-purple-600">${avgWMA.toFixed(2)}</p>
          <p className="text-sm text-gray-600">Weighted Moving Average</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Window Size</h3>
          <p className="text-3xl font-bold text-green-600">{windowSize}</p>
          <p className="text-sm text-gray-600">days per calculation</p>
        </div>
      </div>

      {/* Charts */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Moving Averages vs Stock Price</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={movingAverages}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(date) => new Date(date).toLocaleDateString()}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                domain={['dataMin - 10', 'dataMax + 10']}
              />
              <Tooltip
                labelFormatter={(date) => new Date(date).toLocaleDateString()}
                formatter={(value: number, name: string) => {
                  const label = name === 'price' ? 'Stock Price' : 
                               name === 'sma' ? 'Simple MA' : 'Weighted MA';
                  return [`$${Number(value).toFixed(2)}`, label];
                }}
              />
              
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="price"
                dot={false}
              />
              
              <Line 
                type="monotone" 
                dataKey="sma" 
                stroke="#10B981" 
                strokeWidth={2}
                strokeDasharray="5 5"
                name="sma"
                dot={false}
                connectNulls={false}
              />
              
              <Line 
                type="monotone" 
                dataKey="wma" 
                stroke="#8B5CF6" 
                strokeWidth={2}
                strokeDasharray="10 5"
                name="wma"
                dot={false}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="flex justify-center mt-4 space-x-6">
          <div className="flex items-center">
            <div className="w-4 h-0.5 bg-blue-500 mr-2"></div>
            <span className="text-sm text-gray-600">Stock Price</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-0.5 bg-green-500 border-dashed border-t mr-2"></div>
            <span className="text-sm text-gray-600">Simple MA</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-0.5 bg-purple-500 border-dashed border-t mr-2"></div>
            <span className="text-sm text-gray-600">Weighted MA</span>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Moving Average Data</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SMA</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">WMA</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SMA vs Price</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {movingAverages.slice().reverse().slice(0, 10).map((item, index) => {
                const smaDiff = item.sma > 0 ? item.price - item.sma : 0;
                const smaDiffPercent = item.sma > 0 ? (smaDiff / item.sma) * 100 : 0;
                
                return (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(item.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${item.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.sma > 0 ? `$${item.sma.toFixed(2)}` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.wma > 0 ? `$${item.wma.toFixed(2)}` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {item.sma > 0 ? (
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          smaDiff > 0 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {smaDiff > 0 ? '+' : ''}{smaDiffPercent.toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">N/A</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Algorithm Explanation */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-purple-900 mb-3">Sliding Window Algorithm</h3>
        <p className="text-purple-800 text-sm mb-3">
          Moving averages use a sliding window technique to calculate averages over a fixed period. 
          The Simple Moving Average (SMA) gives equal weight to all prices, while the Weighted Moving Average (WMA) 
          gives more weight to recent prices.
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded p-4">
            <h4 className="font-medium text-gray-900 mb-2">Simple Moving Average</h4>
            <code className="text-sm text-gray-800">
              {`SMA = (P1 + P2 + ... + Pn) / n
where P = price, n = window size`}
            </code>
          </div>
          <div className="bg-white rounded p-4">
            <h4 className="font-medium text-gray-900 mb-2">Weighted Moving Average</h4>
            <code className="text-sm text-gray-800">
              {`WMA = (P1×1 + P2×2 + ... + Pn×n) / (1+2+...+n)
Recent prices have higher weights`}
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}