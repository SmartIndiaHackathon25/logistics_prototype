'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { formatCurrency, formatNumber } from '../../lib/utils/calculations';

export default function OptimizerPage() {
  const [optimizing, setOptimizing] = useState(false);
  const [results, setResults] = useState(null);
  const [parameters, setParameters] = useState({
    planning_horizon_days: 30,
    minimize_demurrage: true,
    minimize_railway_cost: true,
    prioritize_critical_plants: true,
    allow_port_congestion: false,
  });

  const handleOptimize = async () => {
    setOptimizing(true);
    
    // Simulate optimization process
    setTimeout(() => {
      // Mock optimization results
      const mockResults = {
        total_cost_usd: 2450000,
        ocean_freight_cost_usd: 850000,
        port_handling_cost_usd: 420000,
        railway_freight_cost_usd: 980000,
        demurrage_cost_usd: 125000,
        storage_cost_usd: 75000,
        
        vessels_scheduled: 24,
        rakes_allocated: 156,
        total_cargo_mt: 485000,
        
        cost_savings_vs_baseline: 340000,
        demurrage_reduction: 42,
        
        recommendations: [
          'Prioritize Bhilai plant dispatch due to critical coal inventory',
          'Schedule vessel MV Ocean Star to Paradeep instead of Haldia to avoid tidal delays',
          'Allocate 8 additional rakes to Rourkela plant for limestone delivery',
          'Delay MV Baltic Carrier by 12 hours to optimize berth utilization at Vizag',
          'Increase stockyard usage at Paradeep to buffer against railway congestion',
        ],
      };

      setResults(mockResults);
      
      // Save optimization run to database
      supabase
        .from('optimization_runs')
        .insert([{
          run_name: `Optimization Run - ${new Date().toLocaleString()}`,
          run_type: 'manual',
          planning_horizon_start: new Date().toISOString().split('T')[0],
          planning_horizon_end: new Date(Date.now() + parameters.planning_horizon_days * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          total_cost_usd: mockResults.total_cost_usd,
          ocean_freight_cost_usd: mockResults.ocean_freight_cost_usd,
          port_handling_cost_usd: mockResults.port_handling_cost_usd,
          railway_freight_cost_usd: mockResults.railway_freight_cost_usd,
          demurrage_cost_usd: mockResults.demurrage_cost_usd,
          storage_cost_usd: mockResults.storage_cost_usd,
          optimization_status: 'completed',
          execution_time_seconds: 3.5,
          solver_used: 'Mixed Integer Programming',
        }]);

      setOptimizing(false);
    }, 3500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Optimization Engine</h1>
        <p className="mt-2 text-gray-600">
          Run optimization to generate least-cost logistics plans
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Parameters */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Parameters</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Planning Horizon (days)
                </label>
                <input
                  type="number"
                  value={parameters.planning_horizon_days}
                  onChange={(e) => setParameters({ ...parameters, planning_horizon_days: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  min="1"
                  max="90"
                />
              </div>

              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={parameters.minimize_demurrage}
                    onChange={(e) => setParameters({ ...parameters, minimize_demurrage: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Minimize Demurrage</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={parameters.minimize_railway_cost}
                    onChange={(e) => setParameters({ ...parameters, minimize_railway_cost: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Minimize Railway Cost</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={parameters.prioritize_critical_plants}
                    onChange={(e) => setParameters({ ...parameters, prioritize_critical_plants: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Prioritize Critical Plants</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={parameters.allow_port_congestion}
                    onChange={(e) => setParameters({ ...parameters, allow_port_congestion: e.target.checked })}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Allow Port Congestion</span>
                </label>
              </div>

              <button
                onClick={handleOptimize}
                disabled={optimizing}
                className="w-full mt-6 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {optimizing ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Optimizing...
                  </span>
                ) : (
                  'Run Optimization'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-2">
          {!results ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <div className="text-6xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Ready to Optimize
              </h3>
              <p className="text-gray-600">
                Configure parameters and click Run Optimization to generate an optimal logistics plan
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Cost Breakdown */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Cost Breakdown</h2>
                
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Total Optimized Cost</span>
                    <span className="text-3xl font-bold text-blue-600">
                      {formatCurrency(results.total_cost_usd)}
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-green-600">
                    <span className="mr-2">💰</span>
                    <span>
                      Savings: {formatCurrency(results.cost_savings_vs_baseline)} vs baseline
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Ocean Freight:</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(results.ocean_freight_cost_usd)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Railway Freight:</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(results.railway_freight_cost_usd)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Port Handling:</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(results.port_handling_cost_usd)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Demurrage:</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(results.demurrage_cost_usd)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Storage:</span>
                    <span className="font-medium text-gray-900">
                      {formatCurrency(results.storage_cost_usd)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-600">Vessels Scheduled</p>
                  <p className="text-2xl font-bold text-gray-900">{results.vessels_scheduled}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-600">Rakes Allocated</p>
                  <p className="text-2xl font-bold text-gray-900">{results.rakes_allocated}</p>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-600">Total Cargo</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatNumber(results.total_cargo_mt)} MT
                  </p>
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                  <p className="text-sm text-gray-600">Demurrage Reduction</p>
                  <p className="text-2xl font-bold text-green-600">{results.demurrage_reduction}%</p>
                </div>
              </div>

              {/* Recommendations */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Optimization Recommendations
                </h2>
                <div className="space-y-3">
                  {results.recommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start p-3 bg-blue-50 rounded-lg">
                      <span className="flex-shrink-0 text-blue-600 font-bold mr-3">
                        {idx + 1}.
                      </span>
                      <p className="text-sm text-blue-900">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex space-x-4">
                <button className="flex-1 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">
                  Apply Optimization
                </button>
                <button className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300">
                  Export Results
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}