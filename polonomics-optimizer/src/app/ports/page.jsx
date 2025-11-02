'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';
import { useBerths, usePortInventory } from '../../../hooks/usePorts';
import { useVesselSchedules } from '../../../hooks/useVessels';
import StockyardMonitor from '../../../components/ports/StockyardMonitor';
import BerthSchedule from '../../../components/vessels/BerthSchedule';
import { formatNumber, calculatePercentage } from '../../../lib/utils/calculations';
import { PORT_DETAILS } from '../../../lib/constants/ports';

export default function PortDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [port, setPort] = useState(null);
  const [loading, setLoading] = useState(true);

  const { berths } = useBerths(port?.id);
  const { inventory } = usePortInventory(port?.id);
  const { schedules } = useVesselSchedules();

  useEffect(() => {
    if (params.portCode) {
      fetchPortDetails();
    }
  }, [params.portCode]);

  const fetchPortDetails = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('ports')
        .select('*')
        .eq('port_code', params.portCode)
        .single();

      if (error) throw error;
      setPort(data);
    } catch (error) {
      console.error('Error fetching port details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading port details...</p>
        </div>
      </div>
    );
  }

  if (!port) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">Port not found</p>
          <button
            onClick={() => router.push('/ports')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Ports
          </button>
        </div>
      </div>
    );
  }

  const portSchedules = schedules.filter(s => s.discharge_port_id === port.id);
  const stockUtilization = calculatePercentage(port.current_stock_mt, port.stockyard_capacity_mt);
  const portDetails = PORT_DETAILS[port.port_code] || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <button
          onClick={() => router.push('/ports')}
          className="text-blue-600 hover:text-blue-800 flex items-center"
        >
          ← Back to Ports
        </button>
      </div>

      {/* Port Header */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{port.port_name}</h1>
            <p className="text-gray-600 mt-1">Code: {port.port_code}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${
            port.port_type === 'riverine' 
              ? 'bg-blue-100 text-blue-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {port.port_type}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mt-6">
          <div>
            <p className="text-sm text-gray-600">Total Berths</p>
            <p className="text-2xl font-bold text-gray-900">{port.total_berths}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Max Draft</p>
            <p className="text-2xl font-bold text-gray-900">{port.max_draft_meters}m</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Current Stock</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatNumber(port.current_stock_mt)} MT
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Capacity</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatNumber(port.stockyard_capacity_mt)} MT
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Utilization</p>
            <p className={`text-2xl font-bold ${
              stockUtilization >= 90 ? 'text-red-600' :
              stockUtilization >= 70 ? 'text-yellow-600' :
              'text-green-600'
            }`}>
              {formatNumber(stockUtilization, 1)}%
            </p>
          </div>
        </div>

        {port.has_tidal_restriction && (
          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-sm text-orange-800">
              ⚠️ This port has tidal restrictions. Vessel movements must be scheduled during high tide windows.
            </p>
          </div>
        )}
      </div>

      {/* Stockyard Inventory */}
      <div className="mb-6">
        <StockyardMonitor inventory={inventory} />
      </div>

      {/* Berth Schedule */}
      <div>
        <BerthSchedule schedules={portSchedules} berths={berths} />
      </div>
    </div>
  );
}