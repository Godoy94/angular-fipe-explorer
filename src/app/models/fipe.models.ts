export type VehicleType = 'carros' | 'motos' | 'caminhoes';

export interface VehicleTypeOption {
  value: VehicleType;
  label: string;
  singular: string;
}

export const VEHICLE_TYPES: readonly VehicleTypeOption[] = [
  { value: 'carros', label: 'Carros', singular: 'Carro' },
  { value: 'motos', label: 'Motos', singular: 'Moto' },
  { value: 'caminhoes', label: 'Caminhões', singular: 'Caminhão' },
];

export interface FipeItem {
  codigo: string;
  nome: string;
}

export interface FipeModelosResponse {
  modelos: { codigo: number | string; nome: string }[];
  anos: FipeItem[];
}

export interface FipeVehicleDetail {
  TipoVeiculo: number;
  Valor: string;
  Marca: string;
  Modelo: string;
  AnoModelo: number;
  Combustivel: string;
  CodigoFipe: string;
  MesReferencia: string;
  SiglaCombustivel: string;
}

export interface FipeConsultation {
  id: string;
  tipo: VehicleType;
  brandId: string;
  modelId: string;
  yearId: string;
  detail: FipeVehicleDetail;
  numericPrice: number;
  consultedAt: string;
}

export function parseBrlPrice(valor: string): number {
  const cleaned = valor.replace(/[^0-9,]/g, '').replace(',', '.');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function getVehicleTypeLabel(tipo: VehicleType): string {
  return VEHICLE_TYPES.find((item) => item.value === tipo)?.singular ?? 'Veículo';
}
