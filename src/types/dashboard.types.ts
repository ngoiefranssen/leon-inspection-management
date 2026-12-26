import type { ChartDataPoint } from './reporting.types';

export type DashboardStats = {
  todayTrucks: number;
  pendingOperations: number;
  completedOperations: number;
  pendingInspections: number;
  pendingWeighbridge: number;
  totalActiveUsers: number;
  totalWarehouses: number;
  totalWeightToday: number; // kg
  trucksTrend: number; // % change from yesterday
  operationsTrend: number;
};

export type ActivityItem = {
  id: string;
  type: 'truck' | 'inspection' | 'weighbridge' | 'user' | 'task';
  icon: string;
  title: string;
  subtitle: string;
  timestamp: string;
  color?: string;
};

export type QuickAction = {
  id: string;
  label: string;
  icon: string;
  route: string;
  color: string;
  bgColor: string;
};

export type DashboardData = {
  stats: DashboardStats;
  recentActivity: ActivityItem[];
  quickActions: QuickAction[];
  weeklyTrucksChart: ChartDataPoint[];
  weeklyWeightChart: ChartDataPoint[];
  operationsByWarehouse: ChartDataPoint[];
  inspectionStatusChart: ChartDataPoint[];
};
