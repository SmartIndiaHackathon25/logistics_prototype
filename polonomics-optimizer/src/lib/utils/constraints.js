export const validateBerthCompatibility = (vessel, berth) => {
  const errors = [];

  // Check vessel size compatibility
  if (vessel.vessel_type && berth.max_vessel_size) {
    const sizeHierarchy = { Handymax: 1, Panamax: 2, Capesize: 3 };
    if (sizeHierarchy[vessel.vessel_type] > sizeHierarchy[berth.max_vessel_size]) {
      errors.push(`Vessel size ${vessel.vessel_type} exceeds berth capacity ${berth.max_vessel_size}`);
    }
  }

  // Check draft compatibility
  if (vessel.draft_meters > berth.max_draft_meters) {
    errors.push(`Vessel draft ${vessel.draft_meters}m exceeds berth max draft ${berth.max_draft_meters}m`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validatePortCapacity = (port, additionalStock) => {
  const errors = [];
  
  const newStock = (port.current_stock_mt || 0) + additionalStock;
  if (newStock > port.stockyard_capacity_mt) {
    errors.push(`Port stockyard capacity exceeded. Current: ${port.current_stock_mt}, Adding: ${additionalStock}, Capacity: ${port.stockyard_capacity_mt}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    newStockLevel: newStock,
    utilizationPercent: (newStock / port.stockyard_capacity_mt) * 100,
  };
};

export const validatePlantSidingAvailability = (plant, requiredSidings = 1) => {
  const errors = [];

  if (plant.available_sidings < requiredSidings) {
    errors.push(`Insufficient sidings at ${plant.plant_name}. Required: ${requiredSidings}, Available: ${plant.available_sidings}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateRakeAvailability = (rake) => {
  const errors = [];

  if (rake.status !== 'available') {
    errors.push(`Rake ${rake.rake_number} is not available. Current status: ${rake.status}`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateTidalWindow = (port, proposedTime) => {
  // Simplified tidal window validation
  // In production, this would check actual tide tables
  const errors = [];

  if (port.has_tidal_restriction) {
    const hour = new Date(proposedTime).getHours();
    // Assume tidal window is between 6 AM and 6 PM
    if (hour < 6 || hour > 18) {
      errors.push(`Proposed time ${proposedTime} is outside tidal window for ${port.port_name}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateSequentialDischarge = (schedules, newSchedule) => {
  const errors = [];

  // Check if Haldia is set as first discharge port
  if (newSchedule.discharge_port_code === 'HAL' && newSchedule.discharge_sequence === 1) {
    errors.push('Haldia must always be the second discharge port, not first');
  }

  // Check if sequence 2 is already occupied when trying to assign Haldia
  if (newSchedule.discharge_port_code === 'HAL' && newSchedule.discharge_sequence === 2) {
    const existingSeq2 = schedules.find(s => 
      s.vessel_id === newSchedule.vessel_id && 
      s.discharge_sequence === 2 && 
      s.id !== newSchedule.id
    );
    if (existingSeq2) {
      errors.push('Discharge sequence 2 is already occupied for this vessel');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const checkInventoryCriticalLevel = (plant, material_type) => {
  const safetyDays = material_type === 'Coking Coal' 
    ? plant.coal_safety_stock_days 
    : plant.limestone_safety_stock_days;

  const currentStock = material_type === 'Coking Coal'
    ? plant.coal_inventory_mt
    : plant.limestone_inventory_mt;

  const consumptionRate = material_type === 'Coking Coal'
    ? plant.coal_consumption_rate_mt_per_day
    : plant.limestone_consumption_rate_mt_per_day;

  const daysOfStock = currentStock / consumptionRate;

  return {
    isCritical: daysOfStock < safetyDays,
    daysOfStock,
    safetyDays,
    shortfall: Math.max(0, safetyDays - daysOfStock),
  };
};