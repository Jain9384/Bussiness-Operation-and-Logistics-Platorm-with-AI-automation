import { create } from 'zustand';

export const useStore = create((set, get) => ({
  // Alerts
  alerts: [],
  setAlerts: (alerts) => set({ alerts }),
  addAlert: (alert) => set((s) => ({ alerts: [alert, ...s.alerts].slice(0, 50) })),

  // Decisions
  decisions: [],
  setDecisions: (decisions) => set({ decisions }),
  addDecision: (d) => set((s) => ({ decisions: [d, ...s.decisions].slice(0, 100) })),

  // Shipments
  shipments: [],
  setShipments: (shipments) => set({ shipments }),

  // KPIs
  kpi: null,
  setKPI: (kpi) => set({ kpi }),

  // Selected region
  selectedRegion: 'Chennai',
  setSelectedRegion: (region) => set({ selectedRegion: region }),

  // Loading states
  loading: {},
  setLoading: (key, val) => set((s) => ({ loading: { ...s.loading, [key]: val } })),
}));
