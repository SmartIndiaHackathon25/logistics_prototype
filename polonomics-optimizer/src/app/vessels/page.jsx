'use client';

import { useState } from 'react';
import { useVessels, useVesselSchedules } from '../../hooks/useVessels';
import VesselCard from '../../components/vessels/VesselCard';
import VesselGanttChart from '../../components/vessels/VesselGanttChart';
import DataTable from '../../components/shared/DataTable';
import { formatDateTime } from '../../lib/utils/dateHelpers';
import { getStatusColor } from '../../lib/utils/calculations';

export default function VesselsPage() {
  const { vessels, loading: vesselsLoading } = useVessels();
  const { schedules, loading: schedulesLoading } = useVesselSchedules();
  const [viewMode, setViewMode] = useState('cards'); // 'cards', 'table', 'gantt'

  const loading = vesselsLoading || schedulesLoading;

  const columns = [
    {
      key: 'vessel_name',
      label: 'Vessel Name',
      sortable: true,
    },
    {
      key: 'imo_number',
      label: 'IMO Number',
      sortable: true,
    },
    {
      key: 'vessel_type',
      label: 'Type',
      sortable: true,
    },
    {
      key: 'dwt_capacity_mt',
      label: 'Capacity (MT)',
      sortable: true,
      render: (value) => value?.toLocaleString() || 'N/A',
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(value)}`}>
          {value?.replace('_', ' ').toUpperCase()}
        </span>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading vessels...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Vessel Management</h1>
            <p className="mt-2 text-gray-600">
              Manage and track all vessel operations
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'cards'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              Cards
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode('gantt')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'gantt'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              Timeline
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Vessels</p>
          <p className="text-2xl font-bold text-gray-900">{vessels.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">In Transit</p>
          <p className="text-2xl font-bold text-yellow-600">
            {vessels.filter(v => v.status === 'in_transit').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Berthed</p>
          <p className="text-2xl font-bold text-green-600">
            {vessels.filter(v => v.status === 'berthed').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Scheduled</p>
          <p className="text-2xl font-bold text-blue-600">
            {schedules.length}
          </p>
        </div>
      </div>

      {/* View Modes */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vessels.map((vessel) => {
            const schedule = schedules.find(s => s.vessel_id === vessel.id);
            return (
              <VesselCard
                key={vessel.id}
                vessel={vessel}
                schedule={schedule}
                onClick={() => {}}
              />
            );
          })}
        </div>
      )}

      {viewMode === 'table' && (
        <DataTable
          columns={columns}
          data={vessels}
          onRowClick={(vessel) => console.log('Vessel clicked:', vessel)}
        />
      )}

      {viewMode === 'gantt' && (
        <VesselGanttChart schedules={schedules} />
      )}
    </div>
  );
}