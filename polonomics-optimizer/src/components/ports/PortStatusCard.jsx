import { calculatePercentage, formatNumber } from '../../lib/utils/calculations';

export default function PortStatusCard({ port, onClick }) {
  const stockUtilization = calculatePercentage(port.current_stock_mt, port.stockyard_capacity_mt);
  
  const getUtilizationColor = (percentage) => {
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <div
      onClick={() => onClick && onClick(port)}
      className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 cursor-pointer border border-gray-200"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{port.port_name}</h3>
          <p className="text-sm text-gray-500">{port.port_code}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          port.port_type === 'riverine' 
            ? 'bg-blue-100 text-blue-800' 
            : 'bg-green-100 text-green-800'
        }`}>
          {port.port_type}
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Stockyard Utilization</span>
            <span className={`font-semibold ${getUtilizationColor(stockUtilization)}`}>
              {formatNumber(stockUtilization, 1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                stockUtilization >= 90
                  ? 'bg-red-500'
                  : stockUtilization >= 70
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(stockUtilization, 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Current Stock:</span>
          <span className="font-medium text-gray-900">
            {formatNumber(port.current_stock_mt)} MT
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Capacity:</span>
          <span className="font-medium text-gray-900">
            {formatNumber(port.stockyard_capacity_mt)} MT
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Total Berths:</span>
          <span className="font-medium text-gray-900">{port.total_berths}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Max Draft:</span>
          <span className="font-medium text-gray-900">{port.max_draft_meters}m</span>
        </div>
        {port.has_tidal_restriction && (
          <div className="mt-2 flex items-center text-sm text-orange-600">
            <span className="mr-2">⚠️</span>
            <span>Tidal Restrictions Apply</span>
          </div>
        )}
      </div>
    </div>
  );
}