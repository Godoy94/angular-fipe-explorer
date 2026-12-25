import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FipeConsultation } from '../../models/fipe.models';
import { FipeStateService } from '../../services/fipe-state.service';
import { CompararPageComponent } from './comparar-page.component';

function buildItem(id: string, modelo: string, price: number): FipeConsultation {
  return {
    id,
    tipo: 'carros',
    brandId: '1',
    modelId: id,
    yearId: '2024-5',
    numericPrice: price,
    consultedAt: '2026-12-25T03:00:00.000Z',
    detail: {
      TipoVeiculo: 1,
      Valor: `R$ ${price.toLocaleString('pt-BR')},00`,
      Marca: 'Honda',
      Modelo: modelo,
      AnoModelo: 2024,
      Combustivel: 'Flex',
      CodigoFipe: `014-${id}`,
      MesReferencia: 'dezembro de 2026',
      SiglaCombustivel: 'F',
    },
  };
}

describe('CompararPageComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [CompararPageComponent],
      providers: [provideRouter([])],
    });
  });

  it('renders empty state when no vehicles are in comparison', () => {
    const fixture = TestBed.createComponent(CompararPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhum veículo no comparador');
  });

  it('renders side-by-side comparison cards with price spread and badges', () => {
    const state = TestBed.inject(FipeStateService);
    state.toggleComparison(buildItem('1', 'City LX', 95000));
    state.toggleComparison(buildItem('2', 'HR-V Touring', 175000));

    const fixture = TestBed.createComponent(CompararPageComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('City LX');
    expect(text).toContain('HR-V Touring');
    expect(text).toContain('Menor valor');
    expect(text).toContain('Maior valor');
    expect(text).toContain('80.000,00');
  });

  it('removes a vehicle when clicking Remover', () => {
    const state = TestBed.inject(FipeStateService);
    state.toggleComparison(buildItem('1', 'City LX', 95000));

    const fixture = TestBed.createComponent(CompararPageComponent);
    fixture.detectChanges();

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.remove-btn');
    btn.click();
    fixture.detectChanges();

    expect(state.comparisonCount()).toBe(0);
  });
});
