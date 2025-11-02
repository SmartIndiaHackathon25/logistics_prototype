export const COST_TYPES = {
  OCEAN_FREIGHT: 'ocean_freight',
  PORT_HANDLING: 'port_handling',
  RAILWAY_FREIGHT: 'railway_freight',
  DEMURRAGE: 'demurrage',
  STORAGE: 'storage',
};

export const DEFAULT_COSTS = {
  DEMURRAGE_RATE_PER_HOUR: 1500, // USD
  PORT_STORAGE_PER_MT_PER_DAY: 0.12, // USD
  RAILWAY_FREIGHT_BASE_PER_100KM: 1.8, // USD per MT
};

export const MATERIAL_TYPES = {
  COKING_COAL: 'Coking Coal',
  LIMESTONE: 'Limestone',
  IRON_ORE: 'Iron Ore',
};

export const VESSEL_STATUS = {
  SCHEDULED: 'scheduled',
  IN_TRANSIT: 'in_transit',
  AT_ANCHORAGE: 'at_anchorage',
  BERTHED: 'berthed',
  UNLOADING: 'unloading',
  DEPARTED: 'departed',
};

export const DISPATCH_STATUS = {
  PLANNED: 'planned',
  LOADING: 'loading',
  IN_TRANSIT: 'in_transit',
  ARRIVED: 'arrived',
  UNLOADING: 'unloading',
  COMPLETED: 'completed',
  DELAYED: 'delayed',
};