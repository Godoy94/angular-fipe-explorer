import { TestBed } from '@angular/core/testing';
import { FipeConsultation } from '../models/fipe.models';
import {
  COMPARISON_STORAGE_KEY,
  FipeStateService,
  HISTORY_STORAGE_KEY,
} from './fipe-state.service';

function makeConsultation(id: string, modelo: string, price: number): FipeConsultation {
  return {
    id,
    tipo: 'carros',
    brandId: '59',
    modelId: id,
    yearId: '2023-5',
    numericPrice: price,
    consultedAt: '2026-12-25T03:00:00.000Z',
    detail: {
      TipoVeiculo: 1,
      Valor: `R$ ${price.toFixed(2).replace('.', ',')}`,
      Marca: 'VW - VolksWagen',
      Modelo: modelo,
      AnoModelo: 2023,
      Combustivel: 'Flex',
      CodigoFipe: `005-${id}`,
      MesReferencia: 'dezembro de 2026',
      SiglaCombustivel: 'F',
    },
  };
}

describe('FipeStateService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('records consultations in history and persists to localStorage', () => {
    const service = TestBed.inject(FipeStateService);
    const item = makeConsultation('1', 'Polo Highline', 92000);

    service.recordConsultation(item);

    expect(service.historyCount()).toBe(1);
    expect(service.activeConsultation()?.id).toBe('1');
    const saved = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) ?? '[]');
    expect(saved).toHaveLength(1);
  });

  it('deduplicates consultations in history keeping most recent first', () => {
    const service = TestBed.inject(FipeStateService);
    service.recordConsultation(makeConsultation('1', 'Polo', 90000));
    service.recordConsultation(makeConsultation('2', 'Virtus', 110000));
    service.recordConsultation(makeConsultation('1', 'Polo', 91000));

    expect(service.historyCount()).toBe(2);
    expect(service.history()[0].id).toBe('1');
    expect(service.history()[0].numericPrice).toBe(91000);
  });

  it('removes an individual item and clears history', () => {
    const service = TestBed.inject(FipeStateService);
    service.recordConsultation(makeConsultation('1', 'Polo', 90000));
    service.recordConsultation(makeConsultation('2', 'Virtus', 110000));

    service.removeFromHistory('1');
    expect(service.historyCount()).toBe(1);

    service.clearHistory();
    expect(service.historyCount()).toBe(0);
  });

  it('limits comparison to 3 vehicles and toggles items cleanly', () => {
    const service = TestBed.inject(FipeStateService);
    expect(service.toggleComparison(makeConsultation('1', 'Carro A', 70000))).toBe('added');
    expect(service.toggleComparison(makeConsultation('2', 'Carro B', 95000))).toBe('added');
    expect(service.toggleComparison(makeConsultation('3', 'Carro C', 120000))).toBe('added');
    expect(service.isComparisonFull()).toBe(true);
    expect(service.toggleComparison(makeConsultation('4', 'Carro D', 150000))).toBe('full');

    expect(service.toggleComparison(makeConsultation('2', 'Carro B', 95000))).toBe('removed');
    expect(service.comparisonCount()).toBe(2);
  });

  it('computes cheapest, most expensive, and price spread', () => {
    const service = TestBed.inject(FipeStateService);
    service.toggleComparison(makeConsultation('1', 'Carro A', 60000));
    service.toggleComparison(makeConsultation('2', 'Carro B', 115000));
    service.toggleComparison(makeConsultation('3', 'Carro C', 85000));

    expect(service.cheapestComparisonId()).toBe('1');
    expect(service.mostExpensiveComparisonId()).toBe('2');
    expect(service.comparisonPriceSpread()).toBe(55000);
  });

  it('recovers gracefully from corrupted localStorage data', () => {
    localStorage.setItem(HISTORY_STORAGE_KEY, '{invalid-json');
    localStorage.setItem(COMPARISON_STORAGE_KEY, 'not-an-array');

    const service = TestBed.inject(FipeStateService);
    expect(service.history()).toEqual([]);
    expect(service.comparison()).toEqual([]);
  });

  it('hydrates persisted history and comparison on initialization', () => {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify([makeConsultation('9', 'Cruze', 65000)]),
    );
    localStorage.setItem(
      COMPARISON_STORAGE_KEY,
      JSON.stringify([makeConsultation('9', 'Cruze', 65000)]),
    );

    const service = TestBed.inject(FipeStateService);
    expect(service.historyCount()).toBe(1);
    expect(service.comparisonCount()).toBe(1);
  });
});
