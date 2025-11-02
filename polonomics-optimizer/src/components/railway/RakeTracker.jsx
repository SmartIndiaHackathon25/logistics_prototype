'use client';

import { getStatusColor, formatNumber } from '../../lib/utils/calculations';

export default function RakeTracker({ rakes, onRakeClick }) {
  const groupByStatus = (rakes) => {
    return rakes.reduce((acc, rake) => {
      const status = rake.status || 'unknown';
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push(rake);
      return acc;
    }, {});
  };

  const groupedRakes = groupByStatus(rakes);

  const statusOrder = ['available', 'loading', 'in_transit', 'unloading', 'maintenance'];

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Rake Status Tracker</h3>
          <div className="text-sm text-gray-600">
            Total: {rakes.length} rakes
          </div>
        </div>
      </div>

      {rakes.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          No rake data available
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {statusOrder.map((status) => {
            const rakesInStatus = groupedRakes[status] || [];
            if (rakesInStatus.length === 0) return null;

            return (
              <div key={status} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-md font-semibold text-gray-900 capitalize">
                    {status.replace('_', ' ')}
                  </h4>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                    {rakesInStatus.length} rake{rakesInStatus.length > 1 ? 's' : ''}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {rakesInStatus.map((rake) => (
                    <div
                      key={rake.id}
                      onClick={() => onRakeClick && onRakeClick(rake)}
                      className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h5 className="font-medium text-gray-900">{rake.rake_number}</h5>
                        <span className="text-xs text-gray-500">{rake.rake_type}</span>
                      </div>
                      
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Wagons:</span>
                          <span className="text-gray-900">{rake.total_wagons}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Capacity:</span>
                          <span className="text-gray-900">{formatNumber(rake.capacity_mt)} MT</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="text-gray-900 capitalize">{rake.wagon_type}</span>
                        </div>
                        {rake.current_location && (
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <span className="text-xs text-gray-600">
                              📍 {rake.current_location}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}