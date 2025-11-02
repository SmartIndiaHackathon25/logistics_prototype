'use client';

import { formatNumber, calculateInventoryDays } from '../../lib/utils/calculations';

export default function InventoryChart({ plant }) {
  const coalDays = calculateInventoryDays(
    plant.coal_inventory_mt,
    plant.coal_consumption_rate_mt_per_day
  );
  
  const limestoneDays = calculateInventoryDays(
    plant.limestone_inventory_mt,
    plant.limestone_consumption_rate_mt_per_day
  );

  const getStatusColor = (days, safetyDays) => {
    if (days < safetyDays * 0.5) return 'bg-red-500';
    if (days < safetyDays) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getTextColor = (days, safetyDays) => {
    if (days < safetyDays * 0.5) return 'text-red-600';
    if (days < safetyDays) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getPercentage = (days, safetyDays) => {
    return Math.min((days / (safetyDays * 2)) * 100, 100);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Inventory Status</h3>

      <div className="space-y-6">
        {/* Coking Coal */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-md font-medium text-gray-900">Coking Coal</h4>
            <span className={`font-semibold ${getTextColor(coalDays, plant.coal_safety_stock_days)}`}>
              {formatNumber(coalDays, 1)} days
            </span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
            <div
              className={`h-4 rounded-full transition-all ${getStatusColor(coalDays, plant.coal_safety_stock_days)}`}
              style={{ width: `${getPercentage(coalDays, plant.coal_safety_stock_days)}%` }}
            ></div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm mt-3">
            <div>
              <span className="text-gray-600">Current Stock:</span>
              <p className="font-medium text-gray-900">
                {formatNumber(plant.coal_inventory_mt)} MT
              </p>
            </div>
            <div>
              <span className="text-gray-600">Daily Consumption:</span>
              <p className="font-medium text-gray-900">
                {formatNumber(plant.coal_consumption_rate_mt_per_day)} MT/day
              </p>
            </div>
            <div>
              <span className="text-gray-600">Safety Stock:</span>
              <p className="font-medium text-gray-900">
                {plant.coal_safety_stock_days} days
              </p>
            </div>
          </div>

          {coalDays < plant.coal_safety_stock_days && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ Below safety stock level. Immediate replenishment recommended.
              </p>
            </div>
          )}
        </div>

        {/* Limestone */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-md font-medium text-gray-900">Limestone</h4>
            <span className={`font-semibold ${getTextColor(limestoneDays, plant.limestone_safety_stock_days)}`}>
              {formatNumber(limestoneDays, 1)} days
            </span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
            <div
              className={`h-4 rounded-full transition-all ${getStatusColor(limestoneDays, plant.limestone_safety_stock_days)}`}
              style={{ width: `${getPercentage(limestoneDays, plant.limestone_safety_stock_days)}%` }}
            ></div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm mt-3">
            <div>
              <span className="text-gray-600">Current Stock:</span>
              <p className="font-medium text-gray-900">
                {formatNumber(plant.limestone_inventory_mt)} MT
              </p>
            </div>
            <div>
              <span className="text-gray-600">Daily Consumption:</span>
              <p className="font-medium text-gray-900">
                {formatNumber(plant.limestone_consumption_rate_mt_per_day)} MT/day
              </p>
            </div>
            <div>
              <span className="text-gray-600">Safety Stock:</span>
              <p className="font-medium text-gray-900">
                {plant.limestone_safety_stock_days} days
              </p>
            </div>
          </div>

          {limestoneDays < plant.limestone_safety_stock_days && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ Below safety stock level. Immediate replenishment recommended.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}