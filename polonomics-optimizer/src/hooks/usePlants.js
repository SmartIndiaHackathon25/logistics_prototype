import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export const usePlants = () => {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPlants();
  }, []);

  const fetchPlants = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('plants')
        .select('*')
        .order('priority_level');

      if (error) throw error;
      setPlants(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching plants:', err);
    } finally {
      setLoading(false);
    }
  };

  const updatePlantInventory = async (plantId, materialType, quantity) => {
    try {
      const field = materialType === 'Coking Coal' 
        ? 'coal_inventory_mt' 
        : 'limestone_inventory_mt';

      const { data, error } = await supabase
        .from('plants')
        .update({ [field]: quantity })
        .eq('id', plantId)
        .select();

      if (error) throw error;
      await fetchPlants();
      return { success: true, data };
    } catch (err) {
      console.error('Error updating plant inventory:', err);
      return { success: false, error: err.message };
    }
  };

  return {
    plants,
    loading,
    error,
    fetchPlants,
    updatePlantInventory,
  };
};