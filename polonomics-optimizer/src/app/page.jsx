// We'll use our shared client from the 'lib' folder
import { supabase } from '../../lib/supabaseClient';
// We can use icons for a nicer UI
import { Anchor, Train, Factory } from 'lucide-react';

/*
  This is an async Server Component. 
  Next.js will fetch the data on the server before sending the page.
*/
async function getPortData() {
  const { data, error } = await supabase.from('ports').select('*');
  if (error) console.error('Error fetching ports:', error.message);
  return data || [];
}

async function getRailData() {
  // We also fetch the related plant's name
  const { data, error } = await supabase
    .from('rakes')
    .select('*, plants(name)');
  if (error) console.error('Error fetching rakes:', error.message);
  return data || [];
}

async function getPlantData() {
  const { data, error } = await supabase.from('plants').select('*');
  if (error) console.error('Error fetching plants:', error.message);
  return data || [];
}

export default async function DashboardPage() {
  // Fetch all data in parallel
  const [ports, rakes, plants] = await Promise.all([
    getPortData(),
    getRailData(),
    getPlantData(),
  ]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* This is how Tailwind colors are applied:
        - bg-white (for the card background)
        - text-blue-700 (for the icon)
        - text-gray-900 (for the title)
        - text-gray-500 (for the description)
        These utilities pull from the @theme variables in your css.
      */}

      {/* Column 1: Port Operations User View */}
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex items-center space-x-3 mb-4">
          <Anchor className="h-6 w-6 text-blue-700" />
          <h2 className="text-xl font-semibold text-gray-900">
            Port Operations
          </h2>
        </div>
        <h3 className="font-semibold text-gray-800 mb-2">Port Status</h3>
        <ul className="space-y-3">
          {ports.map((port) => (
            <li
              key={port.id}
              className="p-3 bg-gray-50 rounded-md border border-gray-200"
            >
              <strong className="text-gray-900">{port.name}</strong>
              <div className="text-sm text-gray-600">
                {port.current_stock_tons.toLocaleString()} tons stock
              </div>
              <div className="text-sm text-gray-600">
                {port.berth_availability} berths available
              </div>
            </li>
          ))}
          {ports.length === 0 && (
            <p className="text-sm text-gray-500">No port data available.</p>
          )}
        </ul>
      </div>

      {/* Column 2: Rail Logistics User View */}
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex items-center space-x-3 mb-4">
          <Train className="h-6 w-6 text-green-700" />
          <h2 className="text-xl font-semibold text-gray-900">Rail Logistics</h2>
        </div>
        <h3 className="font-semibold text-gray-800 mb-2">In-Transit Rakes</h3>
        <ul className="space-y-3">
          {rakes
            .filter((r) => r.status === 'in_transit')
            .map((rake) => (
              <li
                key={rake.id}
                className="p-3 bg-gray-50 rounded-md border border-gray-200"
              >
                <strong className="text-gray-900">{rake.rake_name}</strong>
                <div className="text-sm text-gray-600">
                  Status: <span className="font-medium text-green-600">{rake.status}</span>
                </div>
                <div className="text-sm text-gray-600">
                  To: {rake.plants?.name || 'N/A'}
                </div>
              </li>
            ))}
          {rakes.filter((r) => r.status === 'in_transit').length === 0 && (
            <p className="text-sm text-gray-500">
              No rakes currently in transit.
            </p>
          )}
        </ul>
      </div>

      {/* Column 3: Plant Logistics User View */}
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex items-center space-x-3 mb-4">
          <Factory className="h-6 w-6 text-purple-700" />
          <h2 className="text-xl font-semibold text-gray-900">Plant Logistics</h2>
        </div>
        <h3 className="font-semibold text-gray-800 mb-2">Plant Inventory</h3>
        <ul className="space-y-3">
          {plants.map((plant) => (
            <li
              key={plant.id}
              className="p-3 bg-gray-50 rounded-md border border-gray-200"
            >
              <strong className="text-gray-900">{plant.name}</strong>
              <div className="text-sm text-gray-600">
                {plant.current_inventory_tons.toLocaleString()} tons on hand
              </div>
            </li>
          ))}
          {plants.length === 0 && (
            <p className="text-sm text-gray-500">No plant data available.</p>
          )}
        </ul>
      </div>
    </div>
  );
}


