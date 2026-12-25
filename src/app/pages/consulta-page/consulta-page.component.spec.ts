import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FIPE_API_BASE } from '../../services/fipe-api.service';
import { FipeStateService } from '../../services/fipe-state.service';
import { ConsultaPageComponent } from './consulta-page.component';

describe('ConsultaPageComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [ConsultaPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads car brands on init and renders empty state before selection', () => {
    const fixture = TestBed.createComponent(ConsultaPageComponent);
    fixture.detectChanges();

    const req = httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas`);
    req.flush([{ codigo: '23', nome: 'GM - Chevrolet' }]);
    fixture.detectChanges();

    expect(fixture.componentInstance.brands()).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('Pronto para consultar');
  });

  it('completes cascading Brand -> Model -> Year -> Detail flow', () => {
    const fixture = TestBed.createComponent(ConsultaPageComponent);
    fixture.detectChanges();

    httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas`).flush([
      { codigo: '23', nome: 'GM - Chevrolet' },
    ]);

    fixture.componentInstance.onBrandSelected({ codigo: '23', nome: 'GM - Chevrolet' });
    httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas/23/modelos`).flush({
      modelos: [{ codigo: 5600, nome: 'Cruze LT 1.8' }],
      anos: [],
    });

    fixture.componentInstance.onModelSelected({ codigo: '5600', nome: 'Cruze LT 1.8' });
    httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas/23/modelos/5600/anos`).flush([
      { codigo: '2014-1', nome: '2014 Gasolina' },
    ]);

    fixture.componentInstance.onYearSelected({ codigo: '2014-1', nome: '2014 Gasolina' });
    httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas/23/modelos/5600/anos/2014-1`).flush({
      TipoVeiculo: 1,
      Valor: 'R$ 51.200,00',
      Marca: 'GM - Chevrolet',
      Modelo: 'Cruze LT 1.8',
      AnoModelo: 2014,
      Combustivel: 'Gasolina',
      CodigoFipe: '004380-0',
      MesReferencia: 'dezembro de 2026',
      SiglaCombustivel: 'G',
    });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('R$ 51.200,00');
    expect(text).toContain('004380-0');
    expect(TestBed.inject(FipeStateService).historyCount()).toBe(1);
  });

  it('switches vehicle type tabs and reloads brands', () => {
    const fixture = TestBed.createComponent(ConsultaPageComponent);
    fixture.detectChanges();
    httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas`).flush([]);

    fixture.componentInstance.selectType('motos');
    const motoReq = httpMock.expectOne(`${FIPE_API_BASE}/motos/marcas`);
    motoReq.flush([{ codigo: '80', nome: 'Honda' }]);
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedType()).toBe('motos');
    expect(fixture.componentInstance.brands()[0].nome).toBe('Honda');
  });

  it('shows error banner and retries failed brand request', () => {
    const fixture = TestBed.createComponent(ConsultaPageComponent);
    fixture.detectChanges();

    httpMock
      .expectOne(`${FIPE_API_BASE}/carros/marcas`)
      .flush('Timeout', { status: 503, statusText: 'Service Unavailable' });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar as marcas');

    const retryBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.error-banner button');
    retryBtn.click();

    httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas`).flush([{ codigo: '59', nome: 'VW' }]);
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBeNull();
    expect(fixture.componentInstance.brands()).toHaveLength(1);
  });

  it('retries failed model request cleanly', () => {
    const fixture = TestBed.createComponent(ConsultaPageComponent);
    fixture.detectChanges();
    httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas`).flush([{ codigo: '59', nome: 'VW' }]);

    fixture.componentInstance.onBrandSelected({ codigo: '59', nome: 'VW' });
    httpMock
      .expectOne(`${FIPE_API_BASE}/carros/marcas/59/modelos`)
      .flush('Erro', { status: 500, statusText: 'Error' });
    fixture.detectChanges();

    expect(fixture.componentInstance.failedStep()).toBe('models');
    fixture.componentInstance.retryFailedStep();

    httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas/59/modelos`).flush({
      modelos: [{ codigo: 10, nome: 'Gol 1.0' }],
      anos: [],
    });
    expect(fixture.componentInstance.models()).toHaveLength(1);
  });

  it('adds and removes active vehicle in comparison with feedback message', () => {
    const fixture = TestBed.createComponent(ConsultaPageComponent);
    fixture.detectChanges();
    httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas`).flush([]);

    const sample = {
      id: 'carros:59:10:2022-5',
      tipo: 'carros' as const,
      brandId: '59',
      modelId: '10',
      yearId: '2022-5',
      numericPrice: 70000,
      consultedAt: '2026-12-25T03:00:00.000Z',
      detail: {
        TipoVeiculo: 1,
        Valor: 'R$ 70.000,00',
        Marca: 'VW',
        Modelo: 'Gol 1.0',
        AnoModelo: 2022,
        Combustivel: 'Flex',
        CodigoFipe: '005300-1',
        MesReferencia: 'dezembro de 2026',
        SiglaCombustivel: 'F',
      },
    };

    fixture.componentInstance.onToggleComparison(sample);
    expect(fixture.componentInstance.feedbackMessage()).toContain('adicionado ao comparador');

    fixture.componentInstance.onToggleComparison(sample);
    expect(fixture.componentInstance.feedbackMessage()).toContain('removido do comparador');
  });
});
