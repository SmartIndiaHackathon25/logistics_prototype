'use client';

import { useState } from 'react';
import { useRailway, useDispatches } from '../../hooks/useRailway';
import RakeTracker from '../../components/railway/RakeTracker';
import DispatchPlanner from '../../components/railway/DispatchPlanner';
import { formatNumber } from '../../lib/utils/calculations';

export default function RailwayPage() {
  const { rakes, loading: rakesLoading } = useRailway();
  const { dispatches, loading: dispatchesLoading } = useDispatches();
  const [selectedRake, setSelectedRake] = useState(null);

  const loading = rakesLoading || dispatchesLoading;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading railway data...</p>
        </div>
      </div>
    );
  }

  const availableRakes = rakes.filter(r => r.status === 'available').length;
  const inTransitRakes = rakes.filter(r => r.status === 'in_transit').length;
  const activeDispatches = dispatches.filter(d => 
    ['planned', 'loading', 'in_transit'].includes(d.dispatch_status)
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Railway Operations</h1>
        <p className="mt-2 text-gray-600">Manage railway rakes and dispatch schedules</p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-600">Total Rakes</p>
          <p className="text-3xl font-bold text-gray-900">{rakes.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-600">Available</p>
          <p className="text-3xl font-bold text-green-600">{availableRakes}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-600">In Transit</p>
          <p className="text-3xl font-bold text-yellow-600">{inTransitRakes}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-600">Active Dispatches</p>
          <p className="text-3xl font-bold text-blue-600">{activeDispatches}</p>
        </div>
      </div>

      {/* Rake Tracker */}
      <div className="mb-8">
        <RakeTracker rakes={rakes} onRakeClick={setSelectedRake} />
      </div>

      {/* Dispatch Planner */}
      <div>
        <DispatchPlanner 
          dispatches={dispatches} 
          onDispatchClick={(dispatch) => console.log('Dispatch clicked:', dispatch)}
        />
      </div>

      {/* Selected Rake Modal (Simple) */}
      {selectedRake && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900">{selectedRake.rake_number}</h3>
              <button
                onClick={() => setSelectedRake(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Type:</span>
                <span className="font-medium text-gray-900">{selectedRake.rake_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Wagon Type:</span>
                <span className="font-medium text-gray-900 capitalize">{selectedRake.wagon_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Wagons:</span>
                <span className="font-medium text-gray-900">{selectedRake.total_wagons}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Capacity:</span>
                <span className="font-medium text-gray-900">
                  {formatNumber(selectedRake.capacity_mt)} MT
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="font-medium text-gray-900 capitalize">
                  {selectedRake.status.replace('_', ' ')}
                </span>
              </div>
              {selectedRake.current_location && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Location:</span>
                  <span className="font-medium text-gray-900">{selectedRake.current_location}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedRake(null)}
              className="mt-6 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}