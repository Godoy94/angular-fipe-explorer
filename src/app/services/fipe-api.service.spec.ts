import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FIPE_API_BASE, FipeApiService } from './fipe-api.service';

describe('FipeApiService', () => {
  let service: FipeApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FipeApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('fetches brands for the chosen vehicle type', () => {
    let result: unknown;
    service.getBrands('carros').subscribe((data) => (result = data));

    const req = httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas`);
    expect(req.request.method).toBe('GET');
    req.flush([{ codigo: '59', nome: 'VW - VolksWagen' }]);

    expect(result).toEqual([{ codigo: '59', nome: 'VW - VolksWagen' }]);
  });

  it('fetches models and normalizes numeric codes to strings', () => {
    let result: unknown;
    service.getModels('motos', '80').subscribe((data) => (result = data));

    const req = httpMock.expectOne(`${FIPE_API_BASE}/motos/marcas/80/modelos`);
    req.flush({
      modelos: [{ codigo: 1234, nome: 'CG 160 Titan' }],
      anos: [],
    });

    expect(result).toEqual([{ codigo: '1234', nome: 'CG 160 Titan' }]);
  });

  it('fetches years for a brand and model', () => {
    let result: unknown;
    service.getYears('caminhoes', '109', '3500').subscribe((data) => (result = data));

    const req = httpMock.expectOne(`${FIPE_API_BASE}/caminhoes/marcas/109/modelos/3500/anos`);
    req.flush([{ codigo: '2022-3', nome: '2022 Diesel' }]);

    expect(result).toEqual([{ codigo: '2022-3', nome: '2022 Diesel' }]);
  });

  it('fetches vehicle detail for a specific year', () => {
    let result: unknown;
    service.getVehicleDetail('carros', '59', '5940', '2023-5').subscribe((data) => (result = data));

    const req = httpMock.expectOne(
      `${FIPE_API_BASE}/carros/marcas/59/modelos/5940/anos/2023-5`,
    );
    const payload = {
      TipoVeiculo: 1,
      Valor: 'R$ 95.000,00',
      Marca: 'VW - VolksWagen',
      Modelo: 'Nivus Highline 1.0 200 TSI',
      AnoModelo: 2023,
      Combustivel: 'Flex',
      CodigoFipe: '005526-3',
      MesReferencia: 'dezembro de 2026',
      SiglaCombustivel: 'F',
    };
    req.flush(payload);

    expect(result).toEqual(payload);
  });

  it('propagates HTTP errors from the API', () => {
    let failed = false;
    service.getBrands('carros').subscribe({
      error: () => (failed = true),
    });

    const req = httpMock.expectOne(`${FIPE_API_BASE}/carros/marcas`);
    req.flush('Erro interno', { status: 500, statusText: 'Server Error' });
    expect(failed).toBe(true);
  });
});
