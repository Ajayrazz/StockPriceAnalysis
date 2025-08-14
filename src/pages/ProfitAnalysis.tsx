import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, ReferenceLine } from 'recharts';
import StockSelector from '../components/StockSelector';
import LoadingSpinner from '../components/LoadingSpinner';
import { generateMockStockData } from '../utils/mockData';
import { findMaxProfit } from '../utils/stockAlgorithms';
import { StockPrice, ProfitAnalysis } from '../types/stock';

export default function ProfitAnalysisPage() {
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [stockData, setStockData] = useState<StockPrice[]>([]);
  const [profitAnalysis, setProfitAnalysis] = useState<ProfitAnalysis | null>(null);

  useEffect(() => {
    loadStockData();
  }, [selectedStock, days]);

  const loadStockData = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const data = generateMockStockData(selectedStock, days);
      const analysis = findMaxProfit(data);
      
      setStockData(data);
      setProfitAnalysis(analysis);
    } catch (error) {
      console.error('Error loading profit analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Analyzing profit opportunities using greedy algorithm..." />;
  }

  const chartData = stockData.map(item => ({
    ...item,
    isBuyPoint: profitAnalysis && item.date === profitAnalysis.buyDate,
    isSellPoint: profitAnalysis && item.date === profitAnalysis.sellDate
  }));

  const profitMargin = profitAnalysis && profitAnalysis.buyPrice > 0 
    ? (profitAnalysis.profit / profitAnalysis.buyPrice) * 100 
    : 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Profit Analysis</h1>
        <p className="text-gray-600">Using Greedy Linear Scan to find optimal buy and sell points for maximum profit</p>
      </div>

      <StockSelector
        selectedStock={selectedStock}
        onStockChange={setSelectedStock}
        days={days}
        onDaysChange={setDays}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Max Profit</h3>
          <p className="text-3xl font-bold text-green-600">
            ${profitAnalysis?.profit.toFixed(2) || '0.00'}
          </p>
          <p className="text-sm text-gray-600">potential earnings</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Profit Margin</h3>
          <p className="text-3xl font-bold text-blue-600">{profitMargin.toFixed(1)}%</p>
          <p className="text-sm text-gray-600">return on investment</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Buy Price</h3>
          <p className="text-3xl font-bold text-orange-600">
            ${profitAnalysis?.buyPrice.toFixed(2) || '0.00'}
          </p>
          <p className="text-sm text-gray-600">optimal entry</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Sell Price</h3>
          <p className="text-3xl font-bold text-purple-600">
            ${profitAnalysis?.sellPrice.toFixed(2) || '0.00'}
          </p>
          <p className="text-sm text-gray-600">optimal exit</p>
        </div>
      </div>

      {/* Buy/Sell Chart */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Buy & Sell Points Visualization</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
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
                  if (name === 'price') return [`$${value.toFixed(2)}`, 'Stock Price'];
                  return [value, name];
                }}
              />
              
              {/* Buy point reference line */}
              {profitAnalysis && (
                <ReferenceLine 
                  x={profitAnalysis.buyDate} 
                  stroke="#F59E0B" 
                  strokeDasharray="5 5"
                  label={{ value: "Buy", position: "top" }}
                />
              )}
              
              {/* Sell point reference line */}
              {profitAnalysis && (
                <ReferenceLine 
                  x={profitAnalysis.sellDate} 
                  stroke="#8B5CF6" 
                  strokeDasharray="5 5"
                  label={{ value: "Sell", position: "top" }}
                />
              )}
              
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="#3B82F6" 
                strokeWidth={2}
                dot={(props) => {
                  const { payload } = props;
                  if (payload?.isBuyPoint) {
                    return <circle {...props} fill="#F59E0B" stroke="#F59E0B" strokeWidth={2} r={6} />;
                  }
                  if (payload?.isSellPoint) {
                    return <circle {...props} fill="#8B5CF6" stroke="#8B5CF6" strokeWidth={2} r={6} />;
                  }
                  return <circle {...props} fill="#3B82F6" stroke="#3B82F6" strokeWidth={2} r={3} />;
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Profit Breakdown */}
      {profitAnalysis && profitAnalysis.profit > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Transaction Details</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">Buy Transaction</p>
                  <p className="text-xs text-gray-600">{new Date(profitAnalysis.buyDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-orange-600">-${profitAnalysis.buyPrice.toFixed(2)}</p>
                  <p className="text-xs text-gray-600">Entry Point</p>
                </div>
              </div>
              
              <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">Sell Transaction</p>
                  <p className="text-xs text-gray-600">{new Date(profitAnalysis.sellDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-purple-600">+${profitAnalysis.sellPrice.toFixed(2)}</p>
                  <p className="text-xs text-gray-600">Exit Point</p>
                </div>
              </div>
              
              <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg border-2 border-green-200">
                <div>
                  <p className="text-sm font-medium text-gray-900">Net Profit</p>
                  <p className="text-xs text-gray-600">Total Return</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-green-600">+${profitAnalysis.profit.toFixed(2)}</p>
                  <p className="text-xs text-green-600">{profitMargin.toFixed(1)}% ROI</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Profit Analysis</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stockData.map((item, index) => ({
                  date: item.date,
                  dailyChange: index > 0 ? item.price - stockData[index - 1].price : 0
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(date) => new Date(date).toLocaleDateString()}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    labelFormatter={(date) => new Date(date).toLocaleDateString()}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Daily Change']}
                  />
                  <Bar 
                    dataKey="dailyChange" 
                    fill={(entry) => entry > 0 ? '#10B981' : '#EF4444'}
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Algorithm Explanation */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-green-900 mb-3">Greedy Linear Scan Algorithm</h3>
        <p className="text-green-800 text-sm mb-3">
          This algorithm finds the maximum profit by maintaining the minimum price seen so far and calculating 
          the profit if we sell at each day. It runs in O(n) time with O(1) space complexity.
        </p>
        <div className="bg-white rounded p-4">
          <code className="text-sm text-gray-800">
            {`// Track minimum price and maximum profit
let minPrice = prices[0], maxProfit = 0, buyDay = 0, sellDay = 0;

for (let i = 1; i < prices.length; i++) {
  let profit = prices[i] - minPrice;
  if (profit > maxProfit) {
    maxProfit = profit;
    sellDay = i;
  }
  if (prices[i] < minPrice) {
    minPrice = prices[i];
    buyDay = i;
  }
}`}
          </code>
        </div>
      </div>
    </div>
  );
}