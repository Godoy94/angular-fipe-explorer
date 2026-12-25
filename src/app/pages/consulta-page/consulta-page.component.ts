import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SearchableSelectComponent } from '../../components/searchable-select/searchable-select.component';
import { VehicleCardComponent } from '../../components/vehicle-card/vehicle-card.component';
import {
  FipeConsultation,
  FipeItem,
  VEHICLE_TYPES,
  VehicleType,
  getVehicleTypeLabel,
  parseBrlPrice,
} from '../../models/fipe.models';
import { FipeApiService } from '../../services/fipe-api.service';
import { FipeStateService } from '../../services/fipe-state.service';

type FailedStep = 'brands' | 'models' | 'years' | 'detail' | null;

@Component({
  selector: 'app-consulta-page',
  standalone: true,
  imports: [RouterLink, SearchableSelectComponent, VehicleCardComponent],
  template: `
    <section class="consulta-layout">
      <div class="hero card">
        <div class="hero-top">
          <div>
            <h1>Consulta Tabela FIPE</h1>
            <p class="subtitle">
              Selecione o tipo de veículo, marca, modelo e ano para obter o preço médio de mercado atualizado.
            </p>
          </div>
          <div class="tabs" role="tablist" aria-label="Tipo de veículo">
            @for (tab of vehicleTypes; track tab.value) {
              <button
                type="button"
                role="tab"
                class="tab-btn"
                [class.active]="selectedType() === tab.value"
                [attr.aria-selected]="selectedType() === tab.value"
                (click)="selectType(tab.value)"
              >
                {{ tab.label }}
              </button>
            }
          </div>
        </div>

        <div class="selectors-grid">
          <app-searchable-select
            inputId="brand-select"
            label="1. Marca"
            placeholder="Busque a marca (ex: Volkswagen, Honda)..."
            [items]="brands()"
            [selectedId]="selectedBrandId()"
            [loading]="loadingBrands()"
            (selectionChange)="onBrandSelected($event)"
          />

          <app-searchable-select
            inputId="model-select"
            label="2. Modelo"
            placeholder="Busque o modelo..."
            [items]="models()"
            [selectedId]="selectedModelId()"
            [loading]="loadingModels()"
            [disabled]="!selectedBrandId()"
            (selectionChange)="onModelSelected($event)"
          />

          <app-searchable-select
            inputId="year-select"
            label="3. Ano / Combustível"
            placeholder="Selecione o ano..."
            [items]="years()"
            [selectedId]="selectedYearId()"
            [loading]="loadingYears()"
            [disabled]="!selectedModelId()"
            (selectionChange)="onYearSelected($event)"
          />
        </div>

        @if (errorMessage()) {
          <div class="error-banner" role="alert">
            <span>{{ errorMessage() }}</span>
            <button type="button" class="btn btn-secondary" (click)="retryFailedStep()">
              Tentar novamente
            </button>
          </div>
        }
      </div>

      @if (loadingDetail()) {
        <div class="loading-card card" role="status" aria-live="polite">
          <div class="spinner" aria-hidden="true"></div>
          <p>Buscando valor oficial na Tabela FIPE...</p>
        </div>
      } @else if (state.activeConsultation(); as current) {
        <app-vehicle-card
          [consultation]="current"
          [inComparison]="state.isInComparison(current.id)"
          [comparisonFull]="state.isComparisonFull()"
          (compareToggle)="onToggleComparison($event)"
        />
      } @else {
        <div class="empty-card card">
          <h2>Pronto para consultar</h2>
          <p>
            Escolha <strong>Marca → Modelo → Ano</strong> acima para ver o preço FIPE, código de referência e combustível.
          </p>
        </div>
      }

      @if (feedbackMessage()) {
        <p class="feedback-toast" role="status" aria-live="polite">{{ feedbackMessage() }}</p>
      }

      <div class="secondary-grid">
        <section class="panel card" aria-label="Resumo do comparador">
          <div class="panel-header">
            <h3>Comparador ({{ state.comparisonCount() }}/3)</h3>
            <a class="link-action" routerLink="/comparar">Abrir comparador →</a>
          </div>
          @if (state.comparison().length === 0) {
            <p class="panel-empty">
              Nenhum veículo selecionado ainda. Consulte um modelo e clique em "Adicionar ao comparador".
            </p>
          } @else {
            <ul class="mini-list">
              @for (item of state.comparison(); track item.id) {
                <li class="mini-item">
                  <div>
                    <strong>{{ item.detail.Marca }} {{ item.detail.Modelo }}</strong>
                    <span class="mini-meta">
                      {{ item.detail.AnoModelo === 32000 ? 'Zero KM' : item.detail.AnoModelo }} · {{ item.detail.Valor }}
                    </span>
                  </div>
                  <button
                    type="button"
                    class="remove-mini"
                    [attr.aria-label]="'Remover ' + item.detail.Modelo + ' do comparador'"
                    (click)="state.removeFromComparison(item.id)"
                  >
                    ✕
                  </button>
                </li>
              }
            </ul>
          }
        </section>

        <section class="panel card" aria-label="Consultas recentes">
          <div class="panel-header">
            <h3>Últimas consultas ({{ state.historyCount() }})</h3>
            <a class="link-action" routerLink="/historico">Ver histórico →</a>
          </div>
          @if (state.history().length === 0) {
            <p class="panel-empty">
              Seu histórico de consultas é salvo automaticamente no navegador.
            </p>
          } @else {
            <ul class="mini-list">
              @for (item of state.history().slice(0, 4); track item.id) {
                <li class="mini-item">
                  <button type="button" class="history-select" (click)="openFromHistory(item)">
                    <strong>{{ item.detail.Marca }} {{ item.detail.Modelo }}</strong>
                    <span class="mini-meta">
                      {{ typeLabel(item.tipo) }} · {{ item.detail.AnoModelo === 32000 ? 'Zero KM' : item.detail.AnoModelo }} · {{ item.detail.Valor }}
                    </span>
                  </button>
                </li>
              }
            </ul>
          }
        </section>
      </div>
    </section>
  `,
  styles: `
    .consulta-layout {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .hero {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .hero-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
    }

    h1 {
      margin: 0;
      font-size: 1.5rem;
      letter-spacing: -0.02em;
    }

    .subtitle {
      margin: 0.3rem 0 0;
      color: var(--text-muted);
      font-size: 0.94rem;
    }

    .tabs {
      display: inline-flex;
      background: var(--bg);
      padding: 0.25rem;
      border-radius: 10px;
      border: 1px solid var(--border);
      gap: 0.25rem;
    }

    .tab-btn {
      border: none;
      background: transparent;
      color: var(--text-muted);
      padding: 0.48rem 0.95rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.88rem;
      cursor: pointer;
    }

    .tab-btn.active {
      background: var(--surface);
      color: var(--primary);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
    }

    .selectors-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 1rem;
    }

    .error-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
      background: var(--danger-soft);
      border: 1px solid #fecaca;
      color: #991b1b;
      padding: 0.85rem 1rem;
      border-radius: var(--radius-sm);
      font-size: 0.9rem;
    }

    .loading-card,
    .empty-card {
      padding: 2rem;
      text-align: center;
      color: var(--text-muted);
    }

    .empty-card h2 {
      margin: 0 0 0.4rem;
      color: var(--text);
      font-size: 1.15rem;
    }

    .empty-card p {
      margin: 0;
    }

    .spinner {
      width: 30px;
      height: 30px;
      border: 3px solid var(--border);
      border-top-color: var(--primary);
      border-radius: 50%;
      margin: 0 auto 0.75rem;
      animation: spin 0.75s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    .feedback-toast {
      margin: 0;
      padding: 0.7rem 1rem;
      border-radius: var(--radius-sm);
      background: var(--primary-soft);
      color: var(--primary);
      font-weight: 600;
      font-size: 0.88rem;
    }

    .secondary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.25rem;
    }

    .panel {
      padding: 1.2rem;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.85rem;
    }

    .panel-header h3 {
      margin: 0;
      font-size: 1rem;
    }

    .link-action {
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--primary);
      text-decoration: none;
    }

    .link-action:hover {
      text-decoration: underline;
    }

    .panel-empty {
      margin: 0;
      font-size: 0.88rem;
      color: var(--text-muted);
    }

    .mini-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }

    .mini-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.6rem;
      padding: 0.6rem 0.75rem;
      background: var(--surface-subtle);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
    }

    .mini-meta {
      display: block;
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .remove-mini {
      border: none;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      padding: 0.25rem 0.45rem;
      border-radius: 6px;
    }

    .remove-mini:hover {
      background: var(--danger-soft);
      color: var(--danger);
    }

    .history-select {
      width: 100%;
      border: none;
      background: transparent;
      text-align: left;
      cursor: pointer;
      padding: 0;
      color: var(--text);
    }
  `,
})
export class ConsultaPageComponent implements OnInit {
  private readonly api = inject(FipeApiService);
  protected readonly state = inject(FipeStateService);

  protected readonly vehicleTypes = VEHICLE_TYPES;

  readonly selectedType = signal<VehicleType>('carros');
  readonly brands = signal<FipeItem[]>([]);
  readonly models = signal<FipeItem[]>([]);
  readonly years = signal<FipeItem[]>([]);

  readonly selectedBrandId = signal('');
  readonly selectedModelId = signal('');
  readonly selectedYearId = signal('');

  readonly loadingBrands = signal(false);
  readonly loadingModels = signal(false);
  readonly loadingYears = signal(false);
  readonly loadingDetail = signal(false);

  readonly errorMessage = signal<string | null>(null);
  readonly failedStep = signal<FailedStep>(null);
  readonly feedbackMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadBrands(this.selectedType());
  }

  selectType(tipo: VehicleType): void {
    if (this.selectedType() === tipo) return;
    this.selectedType.set(tipo);
    this.resetBelowType();
    this.loadBrands(tipo);
  }

  onBrandSelected(brand: FipeItem | null): void {
    this.selectedBrandId.set(brand?.codigo ?? '');
    this.selectedModelId.set('');
    this.selectedYearId.set('');
    this.models.set([]);
    this.years.set([]);
    this.errorMessage.set(null);

    if (brand) {
      this.loadModels(this.selectedType(), brand.codigo);
    }
  }

  onModelSelected(model: FipeItem | null): void {
    this.selectedModelId.set(model?.codigo ?? '');
    this.selectedYearId.set('');
    this.years.set([]);
    this.errorMessage.set(null);

    if (model && this.selectedBrandId()) {
      this.loadYears(this.selectedType(), this.selectedBrandId(), model.codigo);
    }
  }

  onYearSelected(year: FipeItem | null): void {
    this.selectedYearId.set(year?.codigo ?? '');
    this.errorMessage.set(null);

    if (year && this.selectedBrandId() && this.selectedModelId()) {
      this.loadVehicleDetail(
        this.selectedType(),
        this.selectedBrandId(),
        this.selectedModelId(),
        year.codigo,
      );
    }
  }

  retryFailedStep(): void {
    const step = this.failedStep();
    if (step === 'brands') {
      this.loadBrands(this.selectedType());
    } else if (step === 'models' && this.selectedBrandId()) {
      this.loadModels(this.selectedType(), this.selectedBrandId());
    } else if (step === 'years' && this.selectedBrandId() && this.selectedModelId()) {
      this.loadYears(this.selectedType(), this.selectedBrandId(), this.selectedModelId());
    } else if (
      step === 'detail' &&
      this.selectedBrandId() &&
      this.selectedModelId() &&
      this.selectedYearId()
    ) {
      this.loadVehicleDetail(
        this.selectedType(),
        this.selectedBrandId(),
        this.selectedModelId(),
        this.selectedYearId(),
      );
    }
  }

  onToggleComparison(consultation: FipeConsultation): void {
    const result = this.state.toggleComparison(consultation);
    if (result === 'added') {
      this.feedbackMessage.set(`${consultation.detail.Modelo} adicionado ao comparador.`);
    } else if (result === 'removed') {
      this.feedbackMessage.set(`${consultation.detail.Modelo} removido do comparador.`);
    } else {
      this.feedbackMessage.set('O comparador suporta no máximo 3 veículos por vez.');
    }
  }

  openFromHistory(item: FipeConsultation): void {
    this.state.setActiveConsultation(item);
    this.feedbackMessage.set(`Exibindo consulta salva: ${item.detail.Marca} ${item.detail.Modelo}.`);
  }

  typeLabel(tipo: VehicleType): string {
    return getVehicleTypeLabel(tipo);
  }

  private resetBelowType(): void {
    this.brands.set([]);
    this.models.set([]);
    this.years.set([]);
    this.selectedBrandId.set('');
    this.selectedModelId.set('');
    this.selectedYearId.set('');
    this.errorMessage.set(null);
    this.failedStep.set(null);
  }

  private loadBrands(tipo: VehicleType): void {
    this.loadingBrands.set(true);
    this.errorMessage.set(null);
    this.failedStep.set(null);
    this.api.getBrands(tipo).subscribe({
      next: (data) => {
        this.brands.set(data);
        this.loadingBrands.set(false);
      },
      error: () => {
        this.loadingBrands.set(false);
        this.failedStep.set('brands');
        this.errorMessage.set('Não foi possível carregar as marcas da Tabela FIPE.');
      },
    });
  }

  private loadModels(tipo: VehicleType, brandId: string): void {
    this.loadingModels.set(true);
    this.errorMessage.set(null);
    this.failedStep.set(null);
    this.api.getModels(tipo, brandId).subscribe({
      next: (data) => {
        this.models.set(data);
        this.loadingModels.set(false);
      },
      error: () => {
        this.loadingModels.set(false);
        this.failedStep.set('models');
        this.errorMessage.set('Não foi possível carregar os modelos desta marca.');
      },
    });
  }

  private loadYears(tipo: VehicleType, brandId: string, modelId: string): void {
    this.loadingYears.set(true);
    this.errorMessage.set(null);
    this.failedStep.set(null);
    this.api.getYears(tipo, brandId, modelId).subscribe({
      next: (data) => {
        this.years.set(data);
        this.loadingYears.set(false);
      },
      error: () => {
        this.loadingYears.set(false);
        this.failedStep.set('years');
        this.errorMessage.set('Não foi possível carregar os anos deste modelo.');
      },
    });
  }

  private loadVehicleDetail(
    tipo: VehicleType,
    brandId: string,
    modelId: string,
    yearId: string,
  ): void {
    this.loadingDetail.set(true);
    this.errorMessage.set(null);
    this.failedStep.set(null);
    this.api.getVehicleDetail(tipo, brandId, modelId, yearId).subscribe({
      next: (detail) => {
        const consultation: FipeConsultation = {
          id: `${tipo}:${brandId}:${modelId}:${yearId}`,
          tipo,
          brandId,
          modelId,
          yearId,
          detail,
          numericPrice: parseBrlPrice(detail.Valor),
          consultedAt: new Date().toISOString(),
        };
        this.state.recordConsultation(consultation);
        this.loadingDetail.set(false);
      },
      error: () => {
        this.loadingDetail.set(false);
        this.failedStep.set('detail');
        this.errorMessage.set('Falha ao consultar o preço FIPE para o ano selecionado.');
      },
    });
  }
}
