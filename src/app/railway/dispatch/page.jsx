'use client';

import { useState } from 'react';
import { useRailway, useDispatches } from '../../../hooks/useRailway';
import { usePorts } from '../../../hooks/usePorts';
import { usePlants } from '../../../hooks/usePlants';
import { supabase } from '../../../lib/supabaseClient';
import { formatNumber } from '../../../lib/utils/calculations';

export default function DispatchPlanningPage() {
  const { rakes } = useRailway();
  const { dispatches, addDispatch, fetchDispatches } = useDispatches();
  const { ports } = usePorts();
  const { plants } = usePlants();

  const [formData, setFormData] = useState({
    rake_id: '',
    source_port_id: '',
    destination_plant_id: '',
    material_type: 'Coking Coal',
    quantity_mt: '',
    distance_km: '',
    estimated_transit_hours: '',
    priority_level: 3,
  });

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const availableRakes = rakes.filter(r => r.status === 'available');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      // Calculate railway freight (simplified)
      const railway_freight_usd = (parseFloat(formData.quantity_mt) * parseFloat(formData.distance_km) / 100) * 1.8;

      const dispatchData = {
        ...formData,
        quantity_mt: parseFloat(formData.quantity_mt),
        distance_km: parseFloat(formData.distance_km),
        estimated_transit_hours: parseFloat(formData.estimated_transit_hours),
        railway_freight_usd,
        dispatch_status: 'planned',
        loading_start_time: new Date().toISOString(),
        dispatch_time: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
        eta_plant: new Date(Date.now() + (parseFloat(formData.estimated_transit_hours) * 60 * 60 * 1000)).toISOString(),
      };

      const result = await addDispatch(dispatchData);

      if (result.success) {
        setMessage({ type: 'success', text: 'Dispatch created successfully!' });
        setFormData({
          rake_id: '',
          source_port_id: '',
          destination_plant_id: '',
          material_type: 'Coking Coal',
          quantity_mt: '',
          distance_km: '',
          estimated_transit_hours: '',
          priority_level: 3,
        });
        
        // Update rake status
        await supabase
          .from('railway_rakes')
          .update({ status: 'loading' })
          .eq('id', formData.rake_id);

        fetchDispatches();
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to create dispatch' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dispatch Planning</h1>
        <p className="mt-2 text-gray-600">Create new railway dispatch schedules</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">New Dispatch</h2>

            {message.text && (
              <div className={`mb-4 p-4 rounded-lg ${
                message.type === 'success' 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Rake *
                </label>
                <select
                  name="rake_id"
                  value={formData.rake_id}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a rake</option>
                  {availableRakes.map(rake => (
                    <option key={rake.id} value={rake.id}>
                      {rake.rake_number} - {rake.rake_type} ({formatNumber(rake.capacity_mt)} MT)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Source Port *
                  </label>
                  <select
                    name="source_port_id"
                    value={formData.source_port_id}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select port</option>
                    {ports.map(port => (
                      <option key={port.id} value={port.id}>
                        {port.port_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Destination Plant *
                  </label>
                  <select
                    name="destination_plant_id"
                    value={formData.destination_plant_id}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select plant</option>
                    {plants.map(plant => (
                      <option key={plant.id} value={plant.id}>
                        {plant.plant_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Material Type *
                </label>
                <select
                  name="material_type"
                  value={formData.material_type}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Coking Coal">Coking Coal</option>
                  <option value="Limestone">Limestone</option>
                  <option value="Iron Ore">Iron Ore</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity (MT) *
                  </label>
                  <input
                    type="number"
                    name="quantity_mt"
                    value={formData.quantity_mt}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Distance (km) *
                  </label>
                  <input
                    type="number"
                    name="distance_km"
                    value={formData.distance_km}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transit Time (hrs) *
                  </label>
                  <input
                    type="number"
                    name="estimated_transit_hours"
                    value={formData.estimated_transit_hours}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.5"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority Level
                </label>
                <select
                  name="priority_level"
                  value={formData.priority_level}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="1">1 - Critical</option>
                  <option value="2">2 - High</option>
                  <option value="3">3 - Medium</option>
                  <option value="4">4 - Low</option>
                  <option value="5">5 - Normal</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting || availableRakes.length === 0}
                className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? 'Creating Dispatch...' : 'Create Dispatch'}
              </button>
            </form>
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Available Rakes:</span>
                <span className="font-semibold text-gray-900">{availableRakes.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Active Dispatches:</span>
                <span className="font-semibold text-gray-900">
                  {dispatches.filter(d => ['planned', 'loading', 'in_transit'].includes(d.dispatch_status)).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Ports:</span>
                <span className="font-semibold text-gray-900">{ports.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Plants:</span>
                <span className="font-semibold text-gray-900">{plants.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">💡 Tip</h4>
            <p className="text-sm text-blue-800">
              Priority Level 1 (Critical) is automatically assigned to plants with inventory below safety stock levels.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}