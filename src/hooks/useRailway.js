import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export const useRailway = () => {
  const [rakes, setRakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRakes();
  }, []);

  const fetchRakes = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('railway_rakes')
        .select('*')
        .order('rake_number');

      if (error) throw error;
      setRakes(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching rakes:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateRakeStatus = async (rakeId, status) => {
    try {
      const { data, error } = await supabase
        .from('railway_rakes')
        .update({ status })
        .eq('id', rakeId)
        .select();

      if (error) throw error;
      await fetchRakes();
      return { success: true, data };
    } catch (err) {
      console.error('Error updating rake status:', err);
      return { success: false, error: err.message };
    }
  };

  return {
    rakes,
    loading,
    error,
    fetchRakes,
    updateRakeStatus,
  };
};

export const useDispatches = () => {
  const [dispatches, setDispatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDispatches();
  }, []);

  const fetchDispatches = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('railway_dispatches')
        .select(`
          *,
          rake:railway_rakes(*),
          source_port:ports(*),
          destination_plant:plants(*)
        `)
        .order('dispatch_time', { ascending: false });

      if (error) throw error;
      setDispatches(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching dispatches:', err);
    } finally {
      setLoading(false);
    }
  };

  const addDispatch = async (dispatchData) => {
    try {
      const { data, error } = await supabase
        .from('railway_dispatches')
        .insert([dispatchData])
        .select();

      if (error) throw error;
      await fetchDispatches();
      return { success: true, data };
    } catch (err) {
      console.error('Error adding dispatch:', err);
      return { success: false, error: err.message };
    }
  };

  const updateDispatch = async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('railway_dispatches')
        .update(updates)
        .eq('id', id)
        .select();

      if (error) throw error;
      await fetchDispatches();
      return { success: true, data };
    } catch (err) {
      console.error('Error updating dispatch:', err);
      return { success: false, error: err.message };
    }
  };

  return {
    dispatches,
    loading,
    error,
    fetchDispatches,
    addDispatch,
    updateDispatch,
  };
};