'use client';

import { formatNumber } from '../../lib/utils/calculations';

export default function ConsumptionRate({ plant, historicalData = [] }) {
  // Mock historical data if not provided
  const mockData = historicalData.length > 0 ? historicalData : [
    { date: '2024-11-01', coal: plant.coal_consumption_rate_mt_per_day * 0.95, limestone: plant.limestone_consumption_rate_mt_per_day * 0.97 },
    { date: '2024-11-02', coal: plant.coal_consumption_rate_mt_per_day * 1.02, limestone: plant.limestone_consumption_rate_mt_per_day * 0.99 },
    { date: '2024-11-03', coal: plant.coal_consumption_rate_mt_per_day * 0.98, limestone: plant.limestone_consumption_rate_mt_per_day * 1.01 },
    { date: '2024-11-04', coal: plant.coal_consumption_rate_mt_per_day * 1.05, limestone: plant.limestone_consumption_rate_mt_per_day * 1.03 },
    { date: '2024-11-05', coal: plant.coal_consumption_rate_mt_per_day, limestone: plant.limestone_consumption_rate_mt_per_day },
  ];

  const avgCoal = mockData.reduce((sum, d) => sum + d.coal, 0) / mockData.length;
  const avgLimestone = mockData.reduce((sum, d) => sum + d.limestone, 0) / mockData.length;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Consumption Rate Analysis</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="p-4 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Coking Coal</h4>
          <p className="text-2xl font-bold text-blue-700">
            {formatNumber(plant.coal_consumption_rate_mt_per_day)} MT/day
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Avg (5d): {formatNumber(avgCoal)} MT/day
          </p>
        </div>

        <div className="p-4 bg-green-50 rounded-lg">
          <h4 className="text-sm font-medium text-green-900 mb-2">Limestone</h4>
          <p className="text-2xl font-bold text-green-700">
            {formatNumber(plant.limestone_consumption_rate_mt_per_day)} MT/day
          </p>
          <p className="text-xs text-green-600 mt-1">
            Avg (5d): {formatNumber(avgLimestone)} MT/day
          </p>
        </div>
      </div>

      {/* Simple bar chart visualization */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Recent Consumption (Last 5 Days)</h4>
        <div className="space-y-3">
          {mockData.map((day, idx) => (
            <div key={idx}>
              <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                <span>{new Date(day.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</span>
                <span>{formatNumber(day.coal + day.limestone)} MT total</span>
              </div>
              <div className="flex space-x-1 h-6">
                <div
                  className="bg-blue-500 rounded"
                  style={{ width: `${(day.coal / (plant.coal_consumption_rate_mt_per_day * 2)) * 100}%` }}
                  title={`Coal: ${formatNumber(day.coal)} MT`}
                ></div>
                <div
                  className="bg-green-500 rounded"
                  style={{ width: `${(day.limestone / (plant.limestone_consumption_rate_mt_per_day * 2)) * 100}%` }}
                  title={`Limestone: ${formatNumber(day.limestone)} MT`}
                ></div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center space-x-4 text-xs">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>
            <span className="text-gray-600">Coking Coal</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
            <span className="text-gray-600">Limestone</span>
          </div>
        </div>
      </div>
    </div>
  );
}