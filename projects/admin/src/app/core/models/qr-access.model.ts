export interface QrAccessResponse {
  qrAccessId: string;
  comboSaleId: string;
  token: string;
  createdAt: string;
  expiresAt: string | null;
}
