import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StockSpan from './pages/StockSpan';
import ProfitAnalysis from './pages/ProfitAnalysis';
import MovingAverage from './pages/MovingAverage';
import Trends from './pages/Trends';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="stock-span" element={<StockSpan />} />
          <Route path="profit-analysis" element={<ProfitAnalysis />} />
          <Route path="moving-average" element={<MovingAverage />} />
          <Route path="trends" element={<Trends />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;