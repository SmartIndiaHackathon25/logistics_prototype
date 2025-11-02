'use client';

import { useMemo } from 'react';

export default function BerthAvailability({ berths, schedules }) {
  const berthStatus = useMemo(() => {
    const now = new Date();
    
    return berths.map(berth => {
      const currentSchedule = schedules.find(s => 
        s.berth_id === berth.id &&
        s.schedule_status === 'berthed' &&
        new Date(s.atb) <= now &&
        (!s.atd || new Date(s.atd) >= now)
      );

      const upcomingSchedules = schedules
        .filter(s => 
          s.berth_id === berth.id &&
          new Date(s.etb) > now
        )
        .sort((a, b) => new Date(a.etb) - new Date(b.etb));

      return {
        ...berth,
        isOccupied: !!currentSchedule,
        currentVessel: currentSchedule?.vessel,
        nextSchedule: upcomingSchedules[0],
        upcomingCount: upcomingSchedules.length,
      };
    });
  }, [berths, schedules]);

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Berth Availability</h3>
      </div>

      <div className="divide-y divide-gray-200">
        {berthStatus.map((berth) => (
          <div key={berth.id} className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-md font-semibold text-gray-900">
                  {berth.berth_name}
                </h4>
                <p className="text-sm text-gray-500">
                  {berth.max_vessel_size} | Draft: {berth.max_draft_meters}m
                </p>
              </div>
              <div className="flex items-center space-x-3">
                {berth.isOccupied ? (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Occupied
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Available
                  </span>
                )}
                {!berth.is_operational && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    Non-Operational
                  </span>
                )}
              </div>
            </div>

            {berth.isOccupied && berth.currentVessel && (
              <div className="mt-3 p-3 bg-red-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900">
                  Current: {berth.currentVessel.vessel_name}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Type: {berth.currentVessel.vessel_type}
                </p>
              </div>
            )}

            {berth.upcomingCount > 0 && (
              <div className="mt-3">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">{berth.upcomingCount}</span> upcoming schedule(s)
                </p>
                {berth.nextSchedule && (
                  <p className="text-xs text-gray-500 mt-1">
                    Next: {berth.nextSchedule.vessel?.vessel_name} on{' '}
                    {new Date(berth.nextSchedule.etb).toLocaleDateString('en-IN')}
                  </p>
                )}
              </div>
            )}

            {!berth.isOccupied && berth.upcomingCount === 0 && berth.is_operational && (
              <p className="mt-3 text-sm text-green-600">
                ✓ Ready for scheduling
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}