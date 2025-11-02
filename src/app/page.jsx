'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import KPICard from '../components/shared/KPICard';
import { formatCurrency, formatNumber } from '../lib/utils/calculations';
import Link from 'next/link';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalVessels: 0,
    vesselsInTransit: 0,
    vesselsBerthed: 0,
    totalPorts: 0,
    totalRakes: 0,
    rakesInTransit: 0,
    totalPlants: 0,
    criticalPlants: 0,
    totalDemurrageCost: 0,
    activeDispatches: 0,
  });

  const [recentAlerts, setRecentAlerts] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch vessels data
      const { data: vessels } = await supabase
        .from('vessels')
        .select('status');

      // Fetch vessel schedules for demurrage
      const { data: schedules } = await supabase
        .from('vessel_schedules')
        .select('demurrage_cost_usd, schedule_status');

      // Fetch ports
      const { data: ports } = await supabase
        .from('ports')
        .select('id');

      // Fetch rakes
      const { data: rakes } = await supabase
        .from('railway_rakes')
        .select('status');

      // Fetch plants
      const { data: plants } = await supabase
        .from('plants')
        .select(`
          coal_inventory_mt,
          limestone_inventory_mt,
          coal_consumption_rate_mt_per_day,
          limestone_consumption_rate_mt_per_day,
          coal_safety_stock_days,
          limestone_safety_stock_days
        `);

      // Fetch dispatches
      const { data: dispatches } = await supabase
        .from('railway_dispatches')
        .select('dispatch_status');

      // Fetch recent alerts
      const { data: alerts } = await supabase
        .from('system_alerts')
        .select('*')
        .eq('is_acknowledged', false)
        .order('created_at', { ascending: false })
        .limit(5);

      // Calculate metrics
      const vesselsInTransit = vessels?.filter(v => v.status === 'in_transit').length || 0;
      const vesselsBerthed = vessels?.filter(v => v.status === 'berthed').length || 0;
      const rakesInTransit = rakes?.filter(r => r.status === 'in_transit').length || 0;
      const activeDispatches = dispatches?.filter(d => 
        ['planned', 'loading', 'in_transit'].includes(d.dispatch_status)
      ).length || 0;

      const totalDemurrage = schedules?.reduce((sum, s) => sum + (s.demurrage_cost_usd || 0), 0) || 0;

      // Calculate critical plants
      const criticalPlants = plants?.filter(p => {
        const coalDays = p.coal_inventory_mt / p.coal_consumption_rate_mt_per_day;
        const limestoneDays = p.limestone_inventory_mt / p.limestone_consumption_rate_mt_per_day;
        return coalDays < p.coal_safety_stock_days || limestoneDays < p.limestone_safety_stock_days;
      }).length || 0;

      setDashboardData({
        totalVessels: vessels?.length || 0,
        vesselsInTransit,
        vesselsBerthed,
        totalPorts: ports?.length || 0,
        totalRakes: rakes?.length || 0,
        rakesInTransit,
        totalPlants: plants?.length || 0,
        criticalPlants,
        totalDemurrageCost: totalDemurrage,
        activeDispatches,
      });

      setRecentAlerts(alerts || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Logistics Dashboard</h1>
        <p className="mt-2 text-gray-600">Real-time overview of supply chain operations</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Active Vessels"
          value={dashboardData.totalVessels}
          unit="vessels"
          icon="🚢"
          color="blue"
          trend={{
            value: `${dashboardData.vesselsInTransit} in transit`,
            label: '',
            direction: 'up',
            positive: true,
          }}
        />
        <KPICard
          title="Vessels Berthed"
          value={dashboardData.vesselsBerthed}
          unit="vessels"
          icon="⚓"
          color="green"
        />
        <KPICard
          title="Railway Rakes"
          value={dashboardData.totalRakes}
          unit="rakes"
          icon="🚂"
          color="purple"
          trend={{
            value: `${dashboardData.rakesInTransit} in transit`,
            label: '',
            direction: 'up',
            positive: true,
          }}
        />
        <KPICard
          title="Active Dispatches"
          value={dashboardData.activeDispatches}
          unit="dispatches"
          icon="📦"
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Total Demurrage"
          value={formatCurrency(dashboardData.totalDemurrageCost)}
          icon="💰"
          color="red"
        />
        <KPICard
          title="Operational Ports"
          value={dashboardData.totalPorts}
          unit="ports"
          icon="🏗️"
          color="blue"
        />
        <KPICard
          title="Steel Plants"
          value={dashboardData.totalPlants}
          unit="plants"
          icon="🏭"
          color="green"
        />
        <KPICard
          title="Critical Inventory"
          value={dashboardData.criticalPlants}
          unit="plants"
          icon="⚠️"
          color={dashboardData.criticalPlants > 0 ? 'red' : 'green'}
        />
      </div>

      {/* Recent Alerts */}
      {recentAlerts.length > 0 && (
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Alerts</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-start">
                  <span className={`flex-shrink-0 inline-block px-2 py-1 text-xs font-medium rounded ${
                    alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                    alert.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                    alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {alert.severity}
                  </span>
                  <div className="ml-3 flex-1">
                    <p className="text-sm text-gray-900">{alert.alert_message}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(alert.created_at).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/vessels">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-blue-500 rounded-lg p-3 text-white text-2xl">
                🚢
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Vessel Management</h3>
                <p className="text-sm text-gray-600">View and manage vessel schedules</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/ports">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-green-500 rounded-lg p-3 text-white text-2xl">
                ⚓
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Port Operations</h3>
                <p className="text-sm text-gray-600">Monitor port activities and inventory</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/railway">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-purple-500 rounded-lg p-3 text-white text-2xl">
                🚂
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Railway Dispatch</h3>
                <p className="text-sm text-gray-600">Track rake movements and dispatch</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/plants">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-orange-500 rounded-lg p-3 text-white text-2xl">
                🏭
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Plant Inventory</h3>
                <p className="text-sm text-gray-600">Monitor plant stock levels</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/optimizer">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-yellow-500 rounded-lg p-3 text-white text-2xl">
                ⚡
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">Optimizer Engine</h3>
                <p className="text-sm text-gray-600">Run optimization scenarios</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/scenarios">
          <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center">
              <div className="flex-shrink-0 bg-pink-500 rounded-lg p-3 text-white text-2xl">
                🎯
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900">What-If Analysis</h3>
                <p className="text-sm text-gray-600">Simulate alternative scenarios</p>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}