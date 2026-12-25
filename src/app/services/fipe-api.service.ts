import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  FipeItem,
  FipeModelosResponse,
  FipeVehicleDetail,
  VehicleType,
} from '../models/fipe.models';

export const FIPE_API_BASE = 'https://parallelum.com.br/fipe/api/v1';

@Injectable({ providedIn: 'root' })
export class FipeApiService {
  private readonly http = inject(HttpClient);

  getBrands(tipo: VehicleType): Observable<FipeItem[]> {
    return this.http.get<FipeItem[]>(`${FIPE_API_BASE}/${tipo}/marcas`);
  }

  getModels(tipo: VehicleType, brandId: string): Observable<FipeItem[]> {
    return this.http
      .get<FipeModelosResponse>(`${FIPE_API_BASE}/${tipo}/marcas/${brandId}/modelos`)
      .pipe(
        map((response) =>
          (response.modelos ?? []).map((item) => ({
            codigo: String(item.codigo),
            nome: item.nome,
          })),
        ),
      );
  }

  getYears(tipo: VehicleType, brandId: string, modelId: string): Observable<FipeItem[]> {
    return this.http.get<FipeItem[]>(
      `${FIPE_API_BASE}/${tipo}/marcas/${brandId}/modelos/${modelId}/anos`,
    );
  }

  getVehicleDetail(
    tipo: VehicleType,
    brandId: string,
    modelId: string,
    yearId: string,
  ): Observable<FipeVehicleDetail> {
    return this.http.get<FipeVehicleDetail>(
      `${FIPE_API_BASE}/${tipo}/marcas/${brandId}/modelos/${modelId}/anos/${yearId}`,
    );
  }
}
