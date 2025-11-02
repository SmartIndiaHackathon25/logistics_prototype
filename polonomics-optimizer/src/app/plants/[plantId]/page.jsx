'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../lib/supabaseClient';
import { useDispatches } from '../../../hooks/useRailway';
import InventoryChart from '../../../components/plants/InventoryChart';
import ConsumptionRate from '../../../components/plants/ConsumptionRate';
import { formatDateTime } from '../../../lib/utils/dateHelpers';
import { getStatusColor, formatNumber } from '../../../lib/utils/calculations';
import { PLANT_DETAILS, PRIORITY_LEVELS } from '../../../lib/constants/plants';

export default function PlantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const { dispatches } = useDispatches();

  useEffect(() => {
    if (params.plantId) {
      fetchPlantDetails();
    }
  }, [params.plantId]);

  const fetchPlantDetails = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('plants')
        .select('*')
        .eq('id', params.plantId)
        .single();

      if (error) throw error;
      setPlant(data);
    } catch (error) {
      console.error('Error fetching plant details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading plant details...</p>
        </div>
      </div>
    );
  }

  if (!plant) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">Plant not found</p>
          <button
            onClick={() => router.push('/plants')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Plants
          </button>
        </div>
      </div>
    );
  }

  const plantDispatches = dispatches.filter(d => d.destination_plant_id === plant.id);
  const incomingDispatches = plantDispatches.filter(d => 
    ['planned', 'loading', 'in_transit'].includes(d.dispatch_status)
  );

  const plantDetails = PLANT_DETAILS[plant.plant_code] || {};
  const priority = PRIORITY_LEVELS[plant.priority_level] || PRIORITY_LEVELS[3];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <button
          onClick={() => router.push('/plants')}
          className="text-blue-600 hover:text-blue-800 flex items-center"
        >
          ← Back to Plants
        </button>
      </div>

      {/* Plant Header */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{plant.plant_name}</h1>
            <p className="text-gray-600 mt-1">{plant.location}</p>
            <p className="text-sm text-gray-500 mt-1">Code: {plant.plant_code}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium bg-${priority.color}-100 text-${priority.color}-800`}>
            Priority: {priority.label}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
          <div>
            <p className="text-sm text-gray-600">Total Sidings</p>
            <p className="text-2xl font-bold text-gray-900">{plant.total_sidings}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Available Sidings</p>
            <p className="text-2xl font-bold text-green-600">{plant.available_sidings}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Unloading Rate</p>
            <p className="text-2xl font-bold text-gray-900">
              {plant.unloading_rate_wagons_per_hour} wagons/hr
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Incoming Dispatches</p>
            <p className="text-2xl font-bold text-blue-600">{incomingDispatches.length}</p>
          </div>
        </div>
      </div>

      {/* Inventory and Consumption */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <InventoryChart plant={plant} />
        <ConsumptionRate plant={plant} />
      </div>

      {/* Incoming Dispatches */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Incoming Dispatches</h2>
        </div>

        {incomingDispatches.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No incoming dispatches
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {incomingDispatches.map((dispatch) => (
              <div key={dispatch.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {dispatch.rake?.rake_number || 'N/A'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      From: {dispatch.source_port?.port_name || 'Unknown'}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(dispatch.dispatch_status)}`}>
                    {dispatch.dispatch_status?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Material</p>
                    <p className="font-medium text-gray-900">{dispatch.material_type}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Quantity</p>
                    <p className="font-medium text-gray-900">
                      {formatNumber(dispatch.quantity_mt)} MT
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">ETA</p>
                    <p className="font-medium text-gray-900">
                      {formatDateTime(dispatch.eta_plant)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Distance</p>
                    <p className="font-medium text-gray-900">
                      {formatNumber(dispatch.distance_km)} km
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}