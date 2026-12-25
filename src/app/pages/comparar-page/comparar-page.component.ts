import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatBrl, getVehicleTypeLabel, VehicleType } from '../../models/fipe.models';
import { FipeStateService } from '../../services/fipe-state.service';

@Component({
  selector: 'app-comparar-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="compare-page">
      <header class="page-head card">
        <div>
          <h1>Comparador FIPE</h1>
          <p class="subtitle">
            Compare até 3 veículos lado a lado para avaliar diferenças de preço, combustível e código FIPE.
          </p>
        </div>
        <div class="head-actions">
          <a class="btn btn-secondary" routerLink="/">+ Consultar outro veículo</a>
          @if (state.comparisonCount() > 0) {
            <button type="button" class="btn btn-danger-ghost" (click)="state.clearComparison()">
              Limpar comparador
            </button>
          }
        </div>
      </header>

      @if (state.comparisonCount() === 0) {
        <div class="empty-state card">
          <h2>Nenhum veículo no comparador</h2>
          <p>
            Faça uma consulta na aba principal e clique em <strong>Adicionar ao comparador</strong> para comparar até 3 modelos.
          </p>
          <a class="btn btn-primary" routerLink="/">Ir para consulta</a>
        </div>
      } @else {
        @if (state.comparisonCount() >= 2) {
          <div class="spread-banner card" aria-live="polite">
            Diferença entre o menor e o maior valor FIPE:
            <strong>{{ formatPrice(state.comparisonPriceSpread()) }}</strong>
          </div>
        }

        <div class="compare-grid">
          @for (item of state.comparison(); track item.id) {
            <article class="compare-card card">
              <div class="badges-row">
                <span class="badge badge-blue">{{ typeLabel(item.tipo) }}</span>
                @if (state.cheapestComparisonId() === item.id) {
                  <span class="badge badge-green">Menor valor</span>
                } @else if (state.mostExpensiveComparisonId() === item.id) {
                  <span class="badge badge-amber">Maior valor</span>
                }
              </div>

              <h2>{{ item.detail.Modelo }}</h2>
              <p class="brand">{{ item.detail.Marca }}</p>

              <p class="price">{{ item.detail.Valor }}</p>

              <dl class="compare-specs">
                <div>
                  <dt>Ano</dt>
                  <dd>{{ item.detail.AnoModelo === 32000 ? 'Zero KM' : item.detail.AnoModelo }}</dd>
                </div>
                <div>
                  <dt>Combustível</dt>
                  <dd>{{ item.detail.Combustivel }}</dd>
                </div>
                <div>
                  <dt>Código FIPE</dt>
                  <dd>{{ item.detail.CodigoFipe }}</dd>
                </div>
                <div>
                  <dt>Referência</dt>
                  <dd>{{ item.detail.MesReferencia }}</dd>
                </div>
              </dl>

              <button
                type="button"
                class="btn btn-danger-ghost remove-btn"
                (click)="state.removeFromComparison(item.id)"
              >
                Remover
              </button>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: `
    .compare-page {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .page-head {
      padding: 1.4rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .page-head h1 {
      margin: 0;
      font-size: 1.45rem;
    }

    .subtitle {
      margin: 0.25rem 0 0;
      color: var(--text-muted);
      font-size: 0.92rem;
    }

    .head-actions {
      display: flex;
      gap: 0.65rem;
      flex-wrap: wrap;
    }

    .empty-state {
      padding: 2.2rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.65rem;
    }

    .empty-state h2 {
      margin: 0;
    }

    .empty-state p {
      margin: 0;
      color: var(--text-muted);
      max-width: 460px;
    }

    .spread-banner {
      padding: 0.95rem 1.25rem;
      background: var(--primary-soft);
      border-color: #bfdbfe;
      color: #1e3a8a;
      font-size: 0.95rem;
    }

    .compare-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 1.15rem;
    }

    .compare-card {
      padding: 1.35rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .badges-row {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
    }

    .compare-card h2 {
      margin: 0;
      font-size: 1.12rem;
      line-height: 1.3;
    }

    .brand {
      margin: -0.45rem 0 0;
      color: var(--text-muted);
      font-size: 0.9rem;
    }

    .price {
      margin: 0.25rem 0;
      font-size: 1.45rem;
      font-weight: 800;
      color: var(--accent);
    }

    .compare-specs {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      border-top: 1px solid var(--border);
      padding-top: 0.75rem;
    }

    .compare-specs div {
      display: flex;
      justify-content: space-between;
      gap: 0.5rem;
      font-size: 0.88rem;
    }

    .compare-specs dt {
      color: var(--text-muted);
    }

    .compare-specs dd {
      margin: 0;
      font-weight: 600;
      text-align: right;
    }

    .remove-btn {
      margin-top: auto;
    }
  `,
})
export class CompararPageComponent {
  protected readonly state = inject(FipeStateService);

  formatPrice(value: number): string {
    return formatBrl(value);
  }

  typeLabel(tipo: VehicleType): string {
    return getVehicleTypeLabel(tipo);
  }
}
