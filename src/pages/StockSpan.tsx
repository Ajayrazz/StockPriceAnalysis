import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import StockSelector from '../components/StockSelector';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateMockStockData } from '../utils/mockData';
import { calculateStockSpan } from '../utils/stockAlgorithms';
import { StockPrice, StockSpan } from '../types/stock';

export default function StockSpanPage() {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [stockData, setStockData] = useState<StockPrice[]>([]);
  const [spanData, setSpanData] = useState<StockSpan[]>([]);

  useEffect(() => {
    loadStockData();
  }, [selectedStock, days]);

  const loadStockData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const data = generateMockStockData(selectedStock, days);
      const spans = calculateStockSpan(data);
      
      setStockData(data);
      setSpanData(spans);
    } catch (error) {
      console.error('Error loading stock span data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Calculating stock spans using monotonic stack..." />;
  }

  const averageSpan = spanData.reduce((sum, s) => sum + s.span, 0) / spanData.length;
  const maxSpan = Math.max(...spanData.map(s => s.span));

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Stock Span Analysis</h1>
        <p className="text-gray-600">Using Monotonic Stack algorithm to calculate consecutive days with lower prices</p>
      </div>

      <StockSelector
        selectedStock={selectedStock}
        onStockChange={setSelectedStock}
        days={days}
        onDaysChange={setDays}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Average Span</h3>
          <p className="text-3xl font-bold text-blue-600">{averageSpan.toFixed(1)}</p>
          <p className="text-sm text-gray-600">days on average</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Maximum Span</h3>
          <p className="text-3xl font-bold text-green-600">{maxSpan}</p>
          <p className="text-sm text-gray-600">longest streak</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Days</h3>
          <p className="text-3xl font-bold text-purple-600">{spanData.length}</p>
          <p className="text-sm text-gray-600">analyzed</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock Span Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={spanData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(date) => new Date(date).toLocaleDateString()}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={(date) => new Date(date).toLocaleDateString()}
                  formatter={(value: number) => [`${value} days`, 'Span']}
                />
                <Line 
                  type="monotone" 
                  dataKey="span" 
                  stroke="#10B981" 
                  strokeWidth={2}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Span Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spanData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(date) => new Date(date).toLocaleDateString()}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  labelFormatter={(date) => new Date(date).toLocaleDateString()}
                  formatter={(value: number) => [`${value} days`, 'Span']}
                />
                <Bar 
                  dataKey="span" 
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Detailed Stock Span Data</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Span</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Strength</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {spanData.slice().reverse().map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(item.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${item.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      item.span > averageSpan 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {item.span} days
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(item.span / maxSpan) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">{((item.span / maxSpan) * 100).toFixed(0)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Algorithm Explanation */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Monotonic Stack Algorithm</h3>
        <p className="text-blue-800 text-sm mb-3">
          The Stock Span problem calculates how many consecutive days before each day had a lower or equal stock price. 
          We use a monotonic decreasing stack to efficiently solve this in O(n) time complexity.
        </p>
        <div className="bg-white rounded p-4">
          <code className="text-sm text-gray-800">
            {`// For each day, find consecutive previous days with lower prices
while (stack not empty && prices[stack.top] <= current_price) {
  stack.pop(); // Remove days with lower/equal prices
}
span = stack.empty() ? current_index + 1 : current_index - stack.top;
stack.push(current_index);`}
          </code>
        </div>
      </div>
    </div>
  );
}