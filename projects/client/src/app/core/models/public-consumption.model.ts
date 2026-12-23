export interface PublicConsumption {
  comboName: string;
  totalUnits: number;
  deliveredUnits: number;
  pendingUnits: number;
  status: 'OPEN' | 'CLOSED';
}
