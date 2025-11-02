'use client';

import { formatDateTime } from '../../lib/utils/dateHelpers';
import { getStatusColor } from '../../lib/utils/calculations';

export default function BerthSchedule({ schedules, berths }) {
  const getBerthSchedules = (berthId) => {
    return schedules
      .filter(s => s.berth_id === berthId)
      .sort((a, b) => new Date(a.etb) - new Date(b.etb));
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Berth Schedule</h3>
      </div>
      
      <div className="divide-y divide-gray-200">
        {berths.map((berth) => {
          const berthSchedules = getBerthSchedules(berth.id);
          
          return (
            <div key={berth.id} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-md font-semibold text-gray-900">
                    {berth.berth_name} ({berth.berth_number})
                  </h4>
                  <p className="text-sm text-gray-500">
                    Max: {berth.max_vessel_size} | Draft: {berth.max_draft_meters}m
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  berth.is_operational
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {berth.is_operational ? 'Operational' : 'Non-Operational'}
                </span>
              </div>

              {berthSchedules.length > 0 ? (
                <div className="space-y-3">
                  {berthSchedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900">
                            {schedule.vessel?.vessel_name || 'Unknown Vessel'}
                          </h5>
                          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="text-gray-600">ETB:</span>
                              <span className="ml-2 text-gray-900">
                                {formatDateTime(schedule.etb)}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">ETD:</span>
                              <span className="ml-2 text-gray-900">
                                {formatDateTime(schedule.etd)}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">Cargo:</span>
                              <span className="ml-2 text-gray-900">
                                {schedule.cargo_quantity_mt?.toLocaleString()} MT
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">Type:</span>
                              <span className="ml-2 text-gray-900">
                                {schedule.cargo_type}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(schedule.schedule_status)}`}>
                          {schedule.schedule_status?.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500 text-sm">
                  No scheduled vessels
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}