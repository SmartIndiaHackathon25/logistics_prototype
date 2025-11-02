export const PORT_TYPES = {
  RIVERINE: 'riverine',
  COASTAL: 'coastal',
};

export const PORT_CODES = {
  HALDIA: 'HAL',
  PARADEEP: 'PAR',
  VISAKHAPATNAM: 'VIZ',
};

export const BERTH_SIZES = {
  HANDYMAX: 'Handymax',
  PANAMAX: 'Panamax',
  CAPESIZE: 'Capesize',
};

export const PORT_DETAILS = {
  HAL: {
    name: 'Haldia',
    hasTidalRestriction: true,
    maxDraft: 8.5,
    color: '#3b82f6',
  },
  PAR: {
    name: 'Paradeep',
    hasTidalRestriction: false,
    maxDraft: 14.0,
    color: '#10b981',
  },
  VIZ: {
    name: 'Visakhapatnam',
    hasTidalRestriction: false,
    maxDraft: 16.5,
    color: '#8b5cf6',
  },
};