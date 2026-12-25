import { formatBrl, getVehicleTypeLabel, parseBrlPrice } from './fipe.models';

describe('fipe.models helpers', () => {
  it('parses formatted BRL strings into numbers', () => {
    expect(parseBrlPrice('R$ 85.432,50')).toBeCloseTo(85432.5, 2);
    expect(parseBrlPrice('R$ 12.000,00')).toBe(12000);
  });

  it('returns 0 for invalid price strings', () => {
    expect(parseBrlPrice('N/A')).toBe(0);
    expect(parseBrlPrice('')).toBe(0);
  });

  it('formats numbers as pt-BR currency', () => {
    const formatted = formatBrl(45900);
    expect(formatted).toContain('45.900,00');
    expect(formatted).toContain('R$');
  });

  it('returns singular Portuguese labels for each vehicle type', () => {
    expect(getVehicleTypeLabel('carros')).toBe('Carro');
    expect(getVehicleTypeLabel('motos')).toBe('Moto');
    expect(getVehicleTypeLabel('caminhoes')).toBe('Caminhão');
  });
});
