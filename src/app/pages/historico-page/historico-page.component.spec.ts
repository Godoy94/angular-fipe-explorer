import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FipeConsultation } from '../../models/fipe.models';
import { FipeStateService } from '../../services/fipe-state.service';
import { HistoricoPageComponent } from './historico-page.component';

function buildHistoryItem(
  id: string,
  tipo: FipeConsultation['tipo'],
  marca: string,
  modelo: string,
): FipeConsultation {
  return {
    id,
    tipo,
    brandId: '1',
    modelId: id,
    yearId: '2024-1',
    numericPrice: 50000,
    consultedAt: '2026-12-25T03:00:00.000Z',
    detail: {
      TipoVeiculo: 1,
      Valor: 'R$ 50.000,00',
      Marca: marca,
      Modelo: modelo,
      AnoModelo: 2024,
      Combustivel: 'Flex',
      CodigoFipe: `001-${id}`,
      MesReferencia: 'dezembro de 2026',
      SiglaCombustivel: 'F',
    },
  };
}

describe('HistoricoPageComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HistoricoPageComponent],
      providers: [provideRouter([])],
    });
  });

  it('shows empty state when history is empty', () => {
    const fixture = TestBed.createComponent(HistoricoPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhuma consulta registrada');
  });

  it('filters history by search term and vehicle category', () => {
    const state = TestBed.inject(FipeStateService);
    state.recordConsultation(buildHistoryItem('1', 'carros', 'Toyota', 'Corolla XEi'));
    state.recordConsultation(buildHistoryItem('2', 'motos', 'Honda', 'CB 500X'));

    const fixture = TestBed.createComponent(HistoricoPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.searchTerm.set('Corolla');
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredHistory()).toHaveLength(1);

    fixture.componentInstance.searchTerm.set('');
    fixture.componentInstance.typeFilter.set('motos');
    fixture.detectChanges();
    expect(fixture.componentInstance.filteredHistory()).toHaveLength(1);
    expect(fixture.componentInstance.filteredHistory()[0].detail.Modelo).toBe('CB 500X');
  });

  it('clears all history items', () => {
    const state = TestBed.inject(FipeStateService);
    state.recordConsultation(buildHistoryItem('1', 'carros', 'Toyota', 'Corolla XEi'));

    const fixture = TestBed.createComponent(HistoricoPageComponent);
    fixture.detectChanges();

    const clearBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.page-head button');
    clearBtn.click();
    fixture.detectChanges();

    expect(state.historyCount()).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('Nenhuma consulta registrada');
  });
});
