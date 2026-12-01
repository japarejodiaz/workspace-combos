export interface ActiveQrSale {

  comboCode: string;

  comboName: string;

  totalUnits: number;

  deliveredUnits: number;

  pendingUnits: number;

  orderNumber?: string | null;

  tableCode?: string | null;

  saleType: string;

}
