'use client';

import { useMemo } from 'react';
import { formatDate } from '../../lib/utils/dateHelpers';

export default function VesselGanttChart({ schedules }) {
  const ganttData = useMemo(() => {
    if (!schedules || schedules.length === 0) return null;

    // Get date range
    const dates = schedules.flatMap(s => [
      new Date(s.eta_discharge_port),
      new Date(s.etd || s.eta_discharge_port)
    ]);
    
    const minDate = new Date(Math.min(...dates));
    const maxDate = new Date(Math.max(...dates));
    
    // Generate date columns (next 30 days from min date)
    const dateColumns = [];
    const currentDate = new Date(minDate);
    for (let i = 0; i < 30; i++) {
      dateColumns.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return { dateColumns, minDate, maxDate };
  }, [schedules]);

  if (!ganttData || schedules.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
        No schedule data available
      </div>
    );
  }

  const { dateColumns } = ganttData;

  const getBarPosition = (schedule) => {
    const eta = new Date(schedule.eta_discharge_port);
    const etd = new Date(schedule.etd || schedule.eta_discharge_port);
    
    const daysSinceStart = Math.floor((eta - dateColumns[0]) / (1000 * 60 * 60 * 24));
    const duration = Math.max(1, Math.ceil((etd - eta) / (1000 * 60 * 60 * 24)));
    
    return {
      left: `${(daysSinceStart / 30) * 100}%`,
      width: `${(duration / 30) * 100}%`,
    };
  };

  const getPortColor = (portCode) => {
    const colors = {
      HAL: 'bg-blue-500',
      PAR: 'bg-green-500',
      VIZ: 'bg-purple-500',
    };
    return colors[portCode] || 'bg-gray-500';
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Vessel Timeline (Next 30 Days)</h3>
      </div>
      
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Date headers */}
          <div className="flex border-b border-gray-200 bg-gray-50">
            <div className="w-48 px-4 py-2 font-medium text-sm text-gray-700 border-r border-gray-200">
              Vessel
            </div>
            <div className="flex-1 flex">
              {dateColumns.map((date, idx) => (
                <div
                  key={idx}
                  className="flex-1 px-1 py-2 text-center text-xs text-gray-600 border-r border-gray-100"
                >
                  {date.getDate()}
                  {date.getDate() === 1 && (
                    <div className="font-medium">{date.toLocaleDateString('en-IN', { month: 'short' })}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Vessel rows */}
          {schedules.map((schedule) => (
            <div key={schedule.id} className="flex border-b border-gray-200 hover:bg-gray-50">
              <div className="w-48 px-4 py-3 border-r border-gray-200">
                <div className="font-medium text-sm text-gray-900">
                  {schedule.vessel?.vessel_name || 'Unknown'}
                </div>
                <div className="text-xs text-gray-500">
                  {schedule.discharge_port?.port_code}
                </div>
              </div>
              <div className="flex-1 relative h-12">
                <div
                  className={`absolute top-2 h-8 ${getPortColor(schedule.discharge_port?.port_code)} rounded opacity-80 hover:opacity-100 transition-opacity`}
                  style={getBarPosition(schedule)}
                  title={`${schedule.vessel?.vessel_name} - ${formatDate(schedule.eta_discharge_port)} to ${formatDate(schedule.etd)}`}
                >
                  <div className="px-2 py-1 text-white text-xs truncate">
                    {schedule.cargo_quantity_mt?.toLocaleString()} MT
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex space-x-4">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
          <span className="text-xs text-gray-600">Haldia</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
          <span className="text-xs text-gray-600">Paradeep</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-purple-500 rounded mr-2"></div>
          <span className="text-xs text-gray-600">Visakhapatnam</span>
        </div>
      </div>
    </div>
  );
}