import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export const usePorts = () => {
  const [ports, setPorts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPorts();
  }, []);

  const fetchPorts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('ports')
        .select('*')
        .order('port_name');

      if (error) throw error;
      setPorts(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching ports:', err);
    } finally {
      setLoading(false);
    }
  };

  const updatePortStock = async (portId, stockChange) => {
    try {
      const { data, error } = await supabase.rpc('update_port_stock', {
        port_id: portId,
        stock_change: stockChange,
      });

      if (error) throw error;
      await fetchPorts();
      return { success: true, data };
    } catch (err) {
      console.error('Error updating port stock:', err);
      return { success: false, error: err.message };
    }
  };

  return {
    ports,
    loading,
    error,
    fetchPorts,
    updatePortStock,
  };
};

export const useBerths = (portId = null) => {
  const [berths, setBerths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBerths();
  }, [portId]);

  const fetchBerths = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('berths')
        .select(`
          *,
          port:ports(*)
        `);

      if (portId) {
        query = query.eq('port_id', portId);
      }

      const { data, error } = await query.order('berth_number');

      if (error) throw error;
      setBerths(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching berths:', err);
    } finally {
      setLoading(false);
    }
  };

  return {
    berths,
    loading,
    error,
    fetchBerths,
  };
};

export const usePortInventory = (portId = null) => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInventory();
  }, [portId]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('port_stock_inventory')
        .select(`
          *,
          port:ports(*),
          allocated_plant:plants(*)
        `);

      if (portId) {
        query = query.eq('port_id', portId);
      }

      const { data, error } = await query
        .order('arrival_date', { ascending: false });

      if (error) throw error;
      setInventory(data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  return {
    inventory,
    loading,
    error,
    fetchInventory,
  };
};