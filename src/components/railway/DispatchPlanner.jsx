'use client';

import { formatDateTime, getRelativeTime } from '../../lib/utils/dateHelpers';
import { getStatusColor, formatNumber } from '../../lib/utils/calculations';

export default function DispatchPlanner({ dispatches, onDispatchClick }) {
  const sortedDispatches = [...dispatches].sort((a, b) => {
    const statusPriority = {
      planned: 1,
      loading: 2,
      in_transit: 3,
      arrived: 4,
      unloading: 5,
      completed: 6,
      delayed: 0,
    };
    
    return (statusPriority[a.dispatch_status] || 99) - (statusPriority[b.dispatch_status] || 99);
  });

  const getPriorityBadge = (priority) => {
    const badges = {
      1: 'bg-red-100 text-red-800',
      2: 'bg-orange-100 text-orange-800',
      3: 'bg-yellow-100 text-yellow-800',
      4: 'bg-blue-100 text-blue-800',
      5: 'bg-gray-100 text-gray-800',
    };
    return badges[priority] || badges[5];
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      1: 'Critical',
      2: 'High',
      3: 'Medium',
      4: 'Low',
      5: 'Normal',
    };
    return labels[priority] || 'Normal';
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Dispatch Schedule</h3>
      </div>

      {dispatches.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          No dispatch records available
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {sortedDispatches.map((dispatch) => (
            <div
              key={dispatch.id}
              onClick={() => onDispatchClick && onDispatchClick(dispatch)}
              className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-md font-semibold text-gray-900">
                      {dispatch.rake?.rake_number || 'N/A'}
                    </h4>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(dispatch.dispatch_status)}`}>
                      {dispatch.dispatch_status?.replace('_', ' ').toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityBadge(dispatch.priority_level)}`}>
                      {getPriorityLabel(dispatch.priority_level)}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-600 space-x-2">
                    <span>{dispatch.source_port?.port_name || 'Unknown Port'}</span>
                    <span>→</span>
                    <span className="font-medium text-gray-900">
                      {dispatch.destination_plant?.plant_name || 'Unknown Plant'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Material:</span>
                  <p className="font-medium text-gray-900">{dispatch.material_type}</p>
                </div>
                <div>
                  <span className="text-gray-600">Quantity:</span>
                  <p className="font-medium text-gray-900">{formatNumber(dispatch.quantity_mt)} MT</p>
                </div>
                <div>
                  <span className="text-gray-600">Distance:</span>
                  <p className="font-medium text-gray-900">{formatNumber(dispatch.distance_km)} km</p>
                </div>
                <div>
                  <span className="text-gray-600">Freight Cost:</span>
                  <p className="font-medium text-gray-900">
                    ${formatNumber(dispatch.railway_freight_usd)}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                {dispatch.loading_start_time && (
                  <div>
                    <span className="text-gray-500">Loading:</span>
                    <p className="text-gray-700">{formatDateTime(dispatch.loading_start_time)}</p>
                  </div>
                )}
                {dispatch.dispatch_time && (
                  <div>
                    <span className="text-gray-500">Dispatched:</span>
                    <p className="text-gray-700">{formatDateTime(dispatch.dispatch_time)}</p>
                  </div>
                )}
                {dispatch.eta_plant && (
                  <div>
                    <span className="text-gray-500">ETA Plant:</span>
                    <p className="text-gray-700">
                      {formatDateTime(dispatch.eta_plant)}
                      <span className="ml-1 text-gray-500">
                        ({getRelativeTime(dispatch.eta_plant)})
                      </span>
                    </p>
                  </div>
                )}
                {dispatch.ata_plant && (
                  <div>
                    <span className="text-gray-500">Arrived:</span>
                    <p className="text-gray-700">{formatDateTime(dispatch.ata_plant)}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}