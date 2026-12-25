import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/consulta-page/consulta-page.component').then(
        (m) => m.ConsultaPageComponent,
      ),
    title: 'Tabela FIPE Explorer — Consulta',
  },
  {
    path: 'comparar',
    loadComponent: () =>
      import('./pages/comparar-page/comparar-page.component').then(
        (m) => m.CompararPageComponent,
      ),
    title: 'Tabela FIPE Explorer — Comparador',
  },
  {
    path: 'historico',
    loadComponent: () =>
      import('./pages/historico-page/historico-page.component').then(
        (m) => m.HistoricoPageComponent,
      ),
    title: 'Tabela FIPE Explorer — Histórico',
  },
  { path: '**', redirectTo: '' },
];
