import { Component, input, output } from '@angular/core';
import { FipeConsultation, getVehicleTypeLabel } from '../../models/fipe.models';

@Component({
  selector: 'app-vehicle-card',
  standalone: true,
  template: `
    <article class="result-card card" aria-label="Resultado da consulta FIPE">
      <div class="result-header">
        <div>
          <span class="badge badge-blue">{{ typeLabel(consultation().tipo) }}</span>
          <h2 class="vehicle-title">{{ consultation().detail.Modelo }}</h2>
          <p class="vehicle-brand">{{ consultation().detail.Marca }}</p>
        </div>
        <div class="price-box">
          <span class="price-label">Preço médio FIPE</span>
          <strong class="price-value">{{ consultation().detail.Valor }}</strong>
        </div>
      </div>

      <dl class="specs-grid">
        <div class="spec-item">
          <dt>Código FIPE</dt>
          <dd>{{ consultation().detail.CodigoFipe }}</dd>
        </div>
        <div class="spec-item">
          <dt>Mês de referência</dt>
          <dd>{{ consultation().detail.MesReferencia }}</dd>
        </div>
        <div class="spec-item">
          <dt>Ano modelo</dt>
          <dd>{{ consultation().detail.AnoModelo === 32000 ? 'Zero KM' : consultation().detail.AnoModelo }}</dd>
        </div>
        <div class="spec-item">
          <dt>Combustível</dt>
          <dd>{{ consultation().detail.Combustivel }} ({{ consultation().detail.SiglaCombustivel }})</dd>
        </div>
      </dl>

      <div class="card-actions">
        <button
          type="button"
          class="btn"
          [class.btn-accent]="!inComparison()"
          [class.btn-secondary]="inComparison()"
          [disabled]="!inComparison() && comparisonFull()"
          (click)="compareToggle.emit(consultation())"
        >
          @if (inComparison()) {
            Remover do comparador
          } @else if (comparisonFull()) {
            Comparador cheio (máx. 3)
          } @else {
            + Adicionar ao comparador
          }
        </button>
      </div>
    </article>
  `,
  styles: `
    .result-card {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      border-top: 4px solid var(--primary);
    }

    .result-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .vehicle-title {
      margin: 0.45rem 0 0.15rem;
      font-size: 1.35rem;
      line-height: 1.25;
      color: var(--text);
    }

    .vehicle-brand {
      margin: 0;
      color: var(--text-muted);
      font-weight: 500;
    }

    .price-box {
      background: var(--accent-soft);
      border: 1px solid #a7f3d0;
      border-radius: var(--radius-sm);
      padding: 0.75rem 1.1rem;
      text-align: right;
      min-width: 190px;
    }

    .price-label {
      display: block;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #065f46;
    }

    .price-value {
      display: block;
      font-size: 1.55rem;
      color: #047857;
      margin-top: 0.15rem;
    }

    .specs-grid {
      margin: 0;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 0.85rem;
    }

    .spec-item {
      background: var(--surface-subtle);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 0.7rem 0.9rem;
    }

    .spec-item dt {
      font-size: 0.76rem;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--text-muted);
      letter-spacing: 0.03em;
    }

    .spec-item dd {
      margin: 0.2rem 0 0;
      font-size: 0.96rem;
      font-weight: 600;
      color: var(--text);
      text-transform: capitalize;
    }

    .card-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
  `,
})
export class VehicleCardComponent {
  readonly consultation = input.required<FipeConsultation>();
  readonly inComparison = input<boolean>(false);
  readonly comparisonFull = input<boolean>(false);
  readonly compareToggle = output<FipeConsultation>();

  typeLabel(tipo: FipeConsultation['tipo']): string {
    return getVehicleTypeLabel(tipo);
  }
}
