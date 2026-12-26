import type { Country, Warehouse, Department, Role } from '@/types';

export const mockCountries: Country[] = [
  { id: 'c1', name: 'Democratic Republic of Congo', code: 'CD', flag: '🇨🇩', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'c2', name: 'Zambia', code: 'ZM', flag: '🇿🇲', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'c3', name: 'Tanzania', code: 'TZ', flag: '🇹🇿', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'c4', name: 'South Africa', code: 'ZA', flag: '🇿🇦', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'c5', name: 'Zimbabwe', code: 'ZW', flag: '🇿🇼', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'c6', name: 'Angola', code: 'AO', flag: '🇦🇴', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'c7', name: 'Mozambique', code: 'MZ', flag: '🇲🇿', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'c8', name: 'Kenya', code: 'KE', flag: '🇰🇪', isActive: false, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];

export const mockWarehouses: Warehouse[] = [
  { id: 'w1', name: 'Lubumbashi Central', code: 'LUB-CENT', address: '12 Avenue de l\'Industrie', city: 'Lubumbashi', countryId: 'c1', countryName: 'DRC', capacity: 50000, managerId: 'u1', managerName: 'Jean Mutombo', phone: '+243 970 000 001', email: 'lub.central@hhwms.cd', isActive: true, createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'w2', name: 'Likasi North', code: 'LIK-NORTH', address: '45 Route Minière', city: 'Likasi', countryId: 'c1', countryName: 'DRC', capacity: 30000, managerId: 'u2', managerName: 'Marie Kabila', phone: '+243 970 000 002', email: 'lik.north@hhwms.cd', isActive: true, createdAt: '2024-02-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'w3', name: 'Kolwezi Terminal', code: 'KOL-TERM', address: '8 Boulevard du Cuivre', city: 'Kolwezi', countryId: 'c1', countryName: 'DRC', capacity: 25000, managerId: 'u3', managerName: 'Pierre Tshilombo', isActive: true, createdAt: '2024-03-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'w4', name: 'Kinshasa Port', code: 'KIN-PORT', address: '1 Boulevard du 30 Juin', city: 'Kinshasa', countryId: 'c1', countryName: 'DRC', capacity: 80000, managerId: 'u4', managerName: 'Adèle Lumumba', phone: '+243 970 000 004', isActive: true, createdAt: '2024-01-20T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'w5', name: 'Lusaka Depot', code: 'LUS-DEP', address: '77 Great East Road', city: 'Lusaka', countryId: 'c2', countryName: 'Zambia', capacity: 20000, isActive: true, createdAt: '2024-04-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
];

export const mockDepartments: Department[] = [
  { id: 'd1', name: 'Logistics', code: 'LOG', description: 'Truck and cargo logistics operations', warehouseId: 'w1', warehouseName: 'Lubumbashi Central', isActive: true, createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'd2', name: 'Inspection', code: 'INSP', description: 'Cargo inspection and compliance', warehouseId: 'w1', warehouseName: 'Lubumbashi Central', isActive: true, createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'd3', name: 'Weighbridge', code: 'WB', description: 'Weight measurement and certification', warehouseId: 'w1', warehouseName: 'Lubumbashi Central', isActive: true, createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'd4', name: 'Administration', code: 'ADMIN', description: 'Administrative and HR functions', warehouseId: 'w1', warehouseName: 'Lubumbashi Central', isActive: true, createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'd5', name: 'Logistics', code: 'LOG', description: 'Truck and cargo logistics', warehouseId: 'w2', warehouseName: 'Likasi North', isActive: true, createdAt: '2024-02-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'd6', name: 'Inspection', code: 'INSP', description: 'Cargo inspection', warehouseId: 'w2', warehouseName: 'Likasi North', isActive: true, createdAt: '2024-02-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'd7', name: 'Operations', code: 'OPS', description: 'General operations', warehouseId: 'w3', warehouseName: 'Kolwezi Terminal', isActive: true, createdAt: '2024-03-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 'd8', name: 'Security', code: 'SEC', description: 'Site security and access control', warehouseId: 'w4', warehouseName: 'Kinshasa Port', isActive: true, createdAt: '2024-01-20T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
];

export const mockRoles: Role[] = [
  { id: 'r1', name: 'Administrator', code: 'admin', description: 'Full system access', permissions: ['*'], isSystem: true, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'r2', name: 'Manager', code: 'manager', description: 'Warehouse management access', permissions: ['read:*', 'write:trucks', 'write:inspection', 'write:weighbridge', 'write:reports', 'write:tasks'], isSystem: true, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'r3', name: 'Operator', code: 'operator', description: 'Truck registration and operations', permissions: ['read:trucks', 'write:trucks', 'read:inspection', 'read:weighbridge'], isSystem: false, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'r4', name: 'Inspector', code: 'inspector', description: 'Inspection operations', permissions: ['read:trucks', 'read:inspection', 'write:inspection'], isSystem: false, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'r5', name: 'Weighmaster', code: 'weighmaster', description: 'Weighbridge operations', permissions: ['read:trucks', 'read:weighbridge', 'write:weighbridge'], isSystem: false, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
  { id: 'r6', name: 'Viewer', code: 'viewer', description: 'Read-only access', permissions: ['read:*'], isSystem: false, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
];
