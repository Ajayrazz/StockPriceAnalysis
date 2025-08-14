import React from 'react';
import { popularStocks } from '../utils/mockData';

interface StockSelectorProps {
  selectedStock: string;
  onStockChange: (stock: string) => void;
  days: number;
  onDaysChange: (days: number) => void;
}

export default function StockSelector({ selectedStock, onStockChange, days, onDaysChange }: StockSelectorProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex-1">
          <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-2">
            Select Stock
          </label>
          <select
            id="stock"
            value={selectedStock}
            onChange={(e) => onStockChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {popularStocks.map((stock) => (
              <option key={stock.symbol} value={stock.symbol}>
                {stock.symbol} - {stock.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label htmlFor="days" className="block text-sm font-medium text-gray-700 mb-2">
            Time Period (Days)
          </label>
          <select
            id="days"
            value={days}
            onChange={(e) => onDaysChange(Number(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={7}>7 Days</option>
            <option value={14}>14 Days</option>
            <option value={30}>30 Days</option>
            <option value={60}>60 Days</option>
            <option value={90}>90 Days</option>
          </select>
        </div>
      </div>
    </div>
  );
}