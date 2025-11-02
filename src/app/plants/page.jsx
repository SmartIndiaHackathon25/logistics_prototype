'use client';

import { usePlants } from '../../hooks/usePlants';
import { useRouter } from 'next/navigation';
import { formatNumber, calculateInventoryDays } from '../../lib/utils/calculations';
import { PLANT_DETAILS, PRIORITY_LEVELS } from '../../lib/constants/plants';

export default function PlantsPage() {
  const { plants, loading } = usePlants();
  const router = useRouter();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading plants...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Steel Plants</h1>
        <p className="mt-2 text-gray-600">Monitor inventory levels and consumption rates</p>
      </div>

      {/* Plant Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {plants.map((plant) => {
          const coalDays = calculateInventoryDays(
            plant.coal_inventory_mt,
            plant.coal_consumption_rate_mt_per_day
          );
          const limestoneDays = calculateInventoryDays(
            plant.limestone_inventory_mt,
            plant.limestone_consumption_rate_mt_per_day
          );

          const coalCritical = coalDays < plant.coal_safety_stock_days;
          const limestoneCritical = limestoneDays < plant.limestone_safety_stock_days;
          const isCritical = coalCritical || limestoneCritical;

          const plantDetails = PLANT_DETAILS[plant.plant_code] || {};
          const priority = PRIORITY_LEVELS[plant.priority_level] || PRIORITY_LEVELS[3];

          return (
            <div
              key={plant.id}
              onClick={() => router.push(`/plants/${plant.id}`)}
              className={`bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 cursor-pointer border-2 ${
                isCritical ? 'border-red-300' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{plant.plant_name}</h3>
                  <p className="text-sm text-gray-600">{plant.location}</p>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium bg-${priority.color}-100 text-${priority.color}-800`}>
                    {priority.label}
                  </span>
                  {isCritical && (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      ⚠️ Critical
                    </span>
                  )}
                </div>
              </div>

              {/* Coking Coal */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Coking Coal</span>
                  <span className={`text-sm font-semibold ${
                    coalCritical ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {formatNumber(coalDays, 1)} days
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      coalCritical ? 'bg-red-500' : 'bg-green-500'
                    }`}
                    style={{ 
                      width: `${Math.min((coalDays / (plant.coal_safety_stock_days * 2)) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
                <div className="flex justify-between mt-1 text-xs text-gray-500">
                  <span>{formatNumber(plant.coal_inventory_mt)} MT</span>
                  <span>{formatNumber(plant.coal_consumption_rate_mt_per_day)} MT/day</span>
                </div>
              </div>

              {/* Limestone */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Limestone</span>
                  <span className={`text-sm font-semibold ${
                    limestoneCritical ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {formatNumber(limestoneDays, 1)} days</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      limestoneCritical ? 'bg-red-500' : 'bg-green-500'
                    }`}
                    style={{ 
                      width: `${Math.min((limestoneDays / (plant.limestone_safety_stock_days * 2)) * 100, 100)}%` 
                    }}
                  ></div>
                </div>
                <div className="flex justify-between mt-1 text-xs text-gray-500">
                  <span>{formatNumber(plant.limestone_inventory_mt)} MT</span>
                  <span>{formatNumber(plant.limestone_consumption_rate_mt_per_day)} MT/day</span>
                </div>
              </div>

              {/* Sidings */}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Available Sidings:</span>
                  <span className="font-medium text-gray-900">
                    {plant.available_sidings} / {plant.total_sidings}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}