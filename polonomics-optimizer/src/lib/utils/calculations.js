import { DEFAULT_COSTS } from '../constants/costs';

export const calculateDemurrage = (laytimeAllowed, laytimeUsed, rate = DEFAULT_COSTS.DEMURRAGE_RATE_PER_HOUR) => {
  if (laytimeUsed <= laytimeAllowed) return 0;
  const demurrageHours = laytimeUsed - laytimeAllowed;
  return demurrageHours * rate;
};

export const calculatePortHandlingCost = (quantity, ratePerMT) => {
  return quantity * ratePerMT;
};

export const calculateStorageCost = (quantity, days, ratePerMTPerDay = DEFAULT_COSTS.PORT_STORAGE_PER_MT_PER_DAY) => {
  return quantity * days * ratePerMTPerDay;
};

export const calculateRailwayFreight = (quantity, distanceKm, baseRate = DEFAULT_COSTS.RAILWAY_FREIGHT_BASE_PER_100KM) => {
  return quantity * (distanceKm / 100) * baseRate;
};

export const calculateTotalCost = (costs) => {
  return Object.values(costs).reduce((sum, cost) => sum + (cost || 0), 0);
};

export const calculateInventoryDays = (currentStock, consumptionRate) => {
  if (consumptionRate === 0) return Infinity;
  return currentStock / consumptionRate;
};

export const calculateRequiredRakes = (quantity, rakeCapacity) => {
  return Math.ceil(quantity / rakeCapacity);
};

export const formatCurrency = (amount, currency = 'USD') => {
  if (amount === null || amount === undefined) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatNumber = (number, decimals = 0) => {
  if (number === null || number === undefined) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(number);
};

export const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return (value / total) * 100;
};

export const getStatusColor = (status) => {
  const statusColors = {
    scheduled: 'bg-blue-100 text-blue-800',
    in_transit: 'bg-yellow-100 text-yellow-800',
    at_anchorage: 'bg-orange-100 text-orange-800',
    berthed: 'bg-purple-100 text-purple-800',
    unloading: 'bg-indigo-100 text-indigo-800',
    departed: 'bg-green-100 text-green-800',
    completed: 'bg-green-100 text-green-800',
    delayed: 'bg-red-100 text-red-800',
    planned: 'bg-gray-100 text-gray-800',
    loading: 'bg-blue-100 text-blue-800',
    arrived: 'bg-purple-100 text-purple-800',
  };
  return statusColors[status] || 'bg-gray-100 text-gray-800';
};