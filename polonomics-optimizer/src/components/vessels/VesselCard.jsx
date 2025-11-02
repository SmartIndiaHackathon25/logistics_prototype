import { getStatusColor } from '../../lib/utils/calculations';
import { formatDateTime } from '../../lib/utils/dateHelpers';

export default function VesselCard({ vessel, schedule, onClick }) {
  return (
    <div
      onClick={() => onClick && onClick(vessel)}
      className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 cursor-pointer border border-gray-200"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{vessel.vessel_name}</h3>
          <p className="text-sm text-gray-500">IMO: {vessel.imo_number || 'N/A'}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(vessel.status)}`}>
          {vessel.status.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Type:</span>
          <span className="font-medium text-gray-900">{vessel.vessel_type}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Capacity:</span>
          <span className="font-medium text-gray-900">
            {vessel.dwt_capacity_mt?.toLocaleString()} MT
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Draft:</span>
          <span className="font-medium text-gray-900">{vessel.draft_meters}m</span>
        </div>
        {schedule && schedule.discharge_port && (
          <>
            <div className="border-t border-gray-200 my-2 pt-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Port:</span>
                <span className="font-medium text-gray-900">
                  {schedule.discharge_port.port_name}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">ETA:</span>
                <span className="font-medium text-gray-900">
                  {formatDateTime(schedule.eta_discharge_port)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Cargo:</span>
                <span className="font-medium text-gray-900">
                  {schedule.cargo_quantity_mt?.toLocaleString()} MT
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}