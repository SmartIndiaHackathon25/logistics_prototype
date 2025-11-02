'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { formatCurrency, formatNumber } from '../../lib/utils/calculations';
import { formatDateTime } from '../../lib/utils/dateHelpers';

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newScenario, setNewScenario] = useState({
    scenario_name: '',
    scenario_description: '',
    scenario_type: 'port_closure',
  });

  useEffect(() => {
    fetchScenarios();
  }, []);

  const fetchScenarios = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('scenarios')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setScenarios(data || []);
    } catch (error) {
      console.error('Error fetching scenarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateScenario = async () => {
    try {
      const { data, error } = await supabase
        .from('scenarios')
        .insert([{
          ...newScenario,
          modified_parameters: {},
          scenario_status: 'draft',
        }])
        .select();

      if (error) throw error;
      
      setShowCreateModal(false);
      setNewScenario({
        scenario_name: '',
        scenario_description: '',
        scenario_type: 'port_closure',
      });
      fetchScenarios();
    } catch (error) {
      console.error('Error creating scenario:', error);
    }
  };

  const scenarioTypes = [
    { value: 'port_closure', label: 'Port Closure', icon: '🚫', description: 'Simulate temporary port shutdown' },
    { value: 'cyclone', label: 'Cyclone Impact', icon: '🌀', description: 'Weather disruption scenario' },
    { value: 'demand_surge', label: 'Demand Surge', icon: '📈', description: 'Sudden increase in plant demand' },
    { value: 'vessel_delay', label: 'Vessel Delay', icon: '⏱️', description: 'Delayed vessel arrivals' },
    { value: 'railway_congestion', label: 'Railway Congestion', icon: '🚧', description: 'Network capacity constraints' },
    { value: 'custom', label: 'Custom Scenario', icon: '⚙️', description: 'Define custom parameters' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading scenarios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">What-If Analysis</h1>
            <p className="mt-2 text-gray-600">
              Simulate alternative scenarios and assess their impact
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
          >
            + New Scenario
          </button>
        </div>
      </div>

      {/* Scenario Types Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {scenarioTypes.map((type) => (
          <div
            key={type.value}
            onClick={() => {
              setNewScenario({ ...newScenario, scenario_type: type.value });
              setShowCreateModal(true);
            }}
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-300"
          >
            <div className="text-4xl mb-3">{type.icon}</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{type.label}</h3>
            <p className="text-sm text-gray-600">{type.description}</p>
          </div>
        ))}
      </div>

      {/* Scenarios List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Saved Scenarios</h2>
        </div>

        {scenarios.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <div className="text-5xl mb-4">🎯</div>
            <p>No scenarios created yet</p>
            <p className="text-sm mt-2">Create your first scenario to start what-if analysis</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {scenarios.map((scenario) => (
              <div key={scenario.id} className="p-6 hover:bg-gray-50 cursor-pointer">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {scenario.scenario_name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {scenario.scenario_description}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    scenario.scenario_status === 'completed' 
                      ? 'bg-green-100 text-green-800' 
                      : scenario.scenario_status === 'running'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {scenario.scenario_status}
                  </span>
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-500 mt-3">
                  <span>Created: {formatDateTime(scenario.created_at)}</span>
                  {scenario.created_by && (
                    <span>By: {scenario.created_by}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Scenario Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-lg w-full mx-4">
            <div className="flex items-center justify-between mb-6"><h3 className="text-xl font-bold text-gray-900">Create New Scenario</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Scenario Name *
                </label>
                <input
                  type="text"
                  value={newScenario.scenario_name}
                  onChange={(e) => setNewScenario({ ...newScenario, scenario_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Paradeep Cyclone October 2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Scenario Type *
                </label>
                <select
                  value={newScenario.scenario_type}
                  onChange={(e) => setNewScenario({ ...newScenario, scenario_type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {scenarioTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newScenario.scenario_description}
                  onChange={(e) => setNewScenario({ ...newScenario, scenario_description: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe the scenario parameters and assumptions..."
                />
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={handleCreateScenario}
                  disabled={!newScenario.scenario_name}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Create Scenario
                </button>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}