import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export const useVessels = () => {
  const [vessels, setVessels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVessels();
  }, []);

  const fetchVessels = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('vessels')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVessels(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching vessels:', err);
    } finally {
      setLoading(false);
    }
  };

  const addVessel = async (vesselData) => {
    try {
      const { data, error } = await supabase
        .from('vessels')
        .insert([vesselData])
        .select();

      if (error) throw error;
      await fetchVessels();
      return { success: true, data };
    } catch (err) {
      console.error('Error adding vessel:', err);
      return { success: false, error: err.message };
    }
  };

  const updateVessel = async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('vessels')
        .update(updates)
        .eq('id', id)
        .select();

      if (error) throw error;
      await fetchVessels();
      return { success: true, data };
    } catch (err) {
      console.error('Error updating vessel:', err);
      return { success: false, error: err.message };
    }
  };

  const deleteVessel = async (id) => {
    try {
      const { error } = await supabase
        .from('vessels')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchVessels();
      return { success: true };
    } catch (err) {
      console.error('Error deleting vessel:', err);
      return { success: false, error: err.message };
    }
  };

  return {
    vessels,
    loading,
    error,
    fetchVessels,
    addVessel,
    updateVessel,
    deleteVessel,
  };
};

export const useVesselSchedules = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('vessel_schedules')
        .select(`
          *,
          vessel:vessels(*),
          discharge_port:ports(*),
          berth:berths(*)
        `)
        .order('eta_discharge_port', { ascending: true });

      if (error) throw error;
      setSchedules(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  const addSchedule = async (scheduleData) => {
    try {
      const { data, error } = await supabase
        .from('vessel_schedules')
        .insert([scheduleData])
        .select();

      if (error) throw error;
      await fetchSchedules();
      return { success: true, data };
    } catch (err) {
      console.error('Error adding schedule:', err);
      return { success: false, error: err.message };
    }
  };

  const updateSchedule = async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('vessel_schedules')
        .update(updates)
        .eq('id', id)
        .select();

      if (error) throw error;
      await fetchSchedules();
      return { success: true, data };
    } catch (err) {
      console.error('Error updating schedule:', err);
      return { success: false, error: err.message };
    }
  };

  return {
    schedules,
    loading,
    error,
    fetchSchedules,
    addSchedule,
    updateSchedule,
  };
};