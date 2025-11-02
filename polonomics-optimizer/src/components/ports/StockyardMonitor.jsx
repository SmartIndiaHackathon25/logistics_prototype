'use client';

import { formatNumber } from '../../lib/utils/calculations';
import { calculateDaysDifference, formatDate } from '../../lib/utils/dateHelpers';

export default function StockyardMonitor({ inventory }) {
  const groupByMaterial = (items) => {
    return items.reduce((acc, item) => {
      const material = item.material_type || 'Unknown';
      if (!acc[material]) {
        acc[material] = [];
      }
      acc[material].push(item);
      return acc;
    }, {});
  };

  const groupedInventory = groupByMaterial(inventory);

  const getAgeColor = (days) => {
    if (days > 30) return 'text-red-600';
    if (days > 15) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStatusBadge = (status) => {
    const badges = {
      available: 'bg-green-100 text-green-800',
      allocated: 'bg-blue-100 text-blue-800',
      dispatched: 'bg-gray-100 text-gray-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Stockyard Inventory</h3>
      </div>

      {inventory.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          No inventory data available
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {Object.entries(groupedInventory).map(([material, items]) => (
            <div key={material} className="p-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">
                {material}
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({items.length} batches, {formatNumber(items.reduce((sum, item) => sum + (item.quantity_mt || 0), 0))} MT)
                </span>
              </h4>

              <div className="space-y-3">
                {items.map((item) => {
                  const age = calculateDaysDifference(item.arrival_date, new Date());
                  
                  return (
                    <div
                      key={item.id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadge(item.status)}`}>
                              {item.status}
                            </span>
                            {item.allocated_plant && (
                              <span className="text-sm text-gray-600">
                                → {item.allocated_plant.plant_name}
                              </span>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <div>
                              <span className="text-gray-600">Quantity:</span>
                              <span className="ml-2 font-medium text-gray-900">
                                {formatNumber(item.quantity_mt)} MT
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">Arrived:</span>
                              <span className="ml-2 font-medium text-gray-900">
                                {formatDate(item.arrival_date)}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">Age:</span>
                              <span className={`ml-2 font-medium ${getAgeColor(age)}`}>
                                {age} days
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">Quality:</span>
                              <span className="ml-2 font-medium text-gray-900">
                                {item.quality_specification?.grade || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}