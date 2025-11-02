'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';
import { formatDateTime } from '../../../lib/utils/dateHelpers';
import { getStatusColor, formatCurrency, formatNumber } from '../../../lib/utils/calculations';

export default function VesselDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [vessel, setVessel] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchVesselDetails();
    }
  }, [params.id]);

  const fetchVesselDetails = async () => {
    try {
      setLoading(true);

      const { data: vesselData, error: vesselError } = await supabase
        .from('vessels')
        .select('*')
        .eq('id', params.id)
        .single();

      if (vesselError) throw vesselError;

      const { data: schedulesData, error: schedulesError } = await supabase
        .from('vessel_schedules')
        .select(`
          *,
          discharge_port:ports(*),
          berth:berths(*)
        `)
        .eq('vessel_id', params.id)
        .order('eta_discharge_port', { ascending: false });

      if (schedulesError) throw schedulesError;

      setVessel(vesselData);
      setSchedules(schedulesData || []);
    } catch (error) {
      console.error('Error fetching vessel details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading vessel details...</p>
        </div>
      </div>
    );
  }

  if (!vessel) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">Vessel not found</p>
          <button
            onClick={() => router.push('/vessels')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Vessels
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <button
          onClick={() => router.push('/vessels')}
          className="text-blue-600 hover:text-blue-800 flex items-center"
        >
          ← Back to Vessels
        </button>
      </div>

      {/* Vessel Header */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{vessel.vessel_name}</h1>
            <p className="text-gray-600 mt-1">IMO: {vessel.imo_number || 'N/A'}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(vessel.status)}`}>
            {vessel.status?.replace('_', ' ').toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
          <div>
            <p className="text-sm text-gray-600">Vessel Type</p>
            <p className="text-lg font-semibold text-gray-900">{vessel.vessel_type}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">DWT Capacity</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatNumber(vessel.dwt_capacity_mt)} MT
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Draft</p>
            <p className="text-lg font-semibold text-gray-900">{vessel.draft_meters}m</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Discharge Rate</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatNumber(vessel.discharge_rate_mt_per_day)} MT/day
            </p>
          </div>
        </div>
      </div>

      {/* Schedule History */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Schedule History</h2>
        </div>

        {schedules.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No schedule history available
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {schedules.map((schedule) => (
              <div key={schedule.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {schedule.discharge_port?.port_name || 'Unknown Port'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Voyage: {schedule.voyage_number || 'N/A'}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(schedule.schedule_status)}`}>
                    {schedule.schedule_status?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">ETA</p>
                    <p className="font-medium text-gray-900">
                      {formatDateTime(schedule.eta_discharge_port)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">ETB</p>
                    <p className="font-medium text-gray-900">
                      {formatDateTime(schedule.etb)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Cargo</p>
                    <p className="font-medium text-gray-900">
                      {formatNumber(schedule.cargo_quantity_mt)} MT
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Type</p>
                    <p className="font-medium text-gray-900">{schedule.cargo_type}</p>
                  </div>
                </div>

                {schedule.demurrage_cost_usd > 0 && (
                  <div className="mt-4 p-3 bg-red-50 rounded-lg">
                    <p className="text-sm text-red-800">
                      Demurrage Cost: {formatCurrency(schedule.demurrage_cost_usd)}
                      {' '}({formatNumber(schedule.demurrage_hours, 1)} hours)
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}