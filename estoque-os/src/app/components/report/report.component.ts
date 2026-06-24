import { Component, inject } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { formatCurrency, STATUS_COLORS, ProductStatus } from '../../models/product.model';

@Component({
  selector: 'app-report',
  standalone: true,
  template: `
    <div class="report-scroll">
      <!-- KPIs -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">💰 Valor em Estoque</div>
          <div class="kpi-value">{{ fmt(ps.totalValue()) }}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">📦 Total de Unidades</div>
          <div class="kpi-value">{{ ps.totalItems() }} un.</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">🗂️ Produtos Distintos</div>
          <div class="kpi-value">{{ ps.products().length }}</div>
        </div>
      </div>

      <!-- Status -->
      <div class="section">
        <div class="section-title">STATUS DOS PRODUTOS</div>
        <div class="status-row">
          @for (st of statuses; track st) {
            <div class="status-card" [style.background]="statusColors[st]">
              <div class="status-count">{{ ps.statusCounts()[st] || 0 }}</div>
              <div class="status-label">{{ st }}</div>
            </div>
          }
        </div>
      </div>

      <!-- Bar chart -->
      <div class="section">
        <div class="section-title">VALOR POR CATEGORIA (GRÁFICO)</div>
        @for (entry of categoryEntries(); track entry[0]) {
          <div class="bar-row">
            <div class="bar-labels">
              <span class="bar-cat">{{ entry[0] }}</span>
              <span>{{ fmt(entry[1].val) }}</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" [style.width.%]="barPercent(entry[1].val)"></div>
            </div>
          </div>
        }
      </div>

      <!-- Table by category -->
      <div class="section">
        <div class="section-title">TABELA POR CATEGORIA</div>
        <table>
          <thead>
            <tr>
              <th class="left">CATEGORIA</th>
              <th>PRODUTOS</th>
              <th>UNIDADES</th>
              <th class="right">VALOR TOTAL</th>
            </tr>
          </thead>
          <tbody>
            @for (entry of categoryEntries(); track entry[0]; let i = $index) {
              <tr [class.even]="i % 2 === 0">
                <td class="left bold">{{ entry[0] }}</td>
                <td class="center">{{ entry[1].count }}</td>
                <td class="center bold">{{ entry[1].qty }}</td>
                <td class="right tabnum">{{ fmt(entry[1].val) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    :host { display: flex; flex: 1; overflow: hidden; }
    .report-scroll { flex: 1; overflow-y: auto; padding: 14px; }

    .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 14px; }
    .kpi-card {
      background: #e8e4da; border: 2.5px solid #000;
      padding: 11px 13px; box-shadow: 3px 3px 0 #000;
    }
    .kpi-label {
      font-size: 9px; color: #888; font-weight: 700;
      text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 5px;
    }
    .kpi-value {
      font-size: 16px; font-weight: 900;
      font-family: 'Playfair Display', serif; color: #1a1a1a; word-break: break-all;
    }

    .section { margin-bottom: 14px; }
    .section-title {
      font-size: 9px; font-weight: 700; color: #888;
      text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;
    }

    .status-row { display: flex; gap: 8px; }
    .status-card {
      flex: 1; border: 2.5px solid #000; padding: 10px 12px;
      text-align: center; box-shadow: 2px 2px 0 #000;
    }
    .status-count { font-size: 22px; font-weight: 900; font-family: 'Playfair Display', serif; }
    .status-label { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 2px; }

    .bar-row { margin-bottom: 5px; }
    .bar-labels { display: flex; justify-content: space-between; font-size: 9px; margin-bottom: 2px; color: #555; }
    .bar-cat { font-weight: 600; }
    .bar-track { height: 16px; background: #dedad0; border: 1.5px solid #000; }
    .bar-fill { height: 100%; background: #1a1a1a; transition: width 0.4s; }

    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    thead tr { background: #1a1a1a; color: #f5f2ea; }
    th { padding: 7px 10px; font-weight: 700; font-size: 9px; border-right: 1px solid #333; text-align: center; }
    th:last-child { border-right: none; }
    th.left { text-align: left; }
    th.right { text-align: right; }
    td { padding: 7px 10px; border-right: 1px solid #d4d0c5; }
    td:last-child { border-right: none; }
    tr { border-bottom: 1.5px solid #d4d0c5; }
    tr.even { background: #f5f2ea; }
    tr:not(.even) { background: #ece9e0; }
    .center { text-align: center; }
    .right { text-align: right; }
    .left { text-align: left; }
    .bold { font-weight: 600; }
    .tabnum { font-variant-numeric: tabular-nums; padding-right: 14px; }
  `]
})
export class ReportComponent {
  ps = inject(ProductService);
  statuses: ProductStatus[] = ['ativo', 'baixo', 'inativo'];
  statusColors = STATUS_COLORS;
  fmt = formatCurrency;

  categoryEntries(): [string, { qty: number; val: number; count: number }][] {
    return Object.entries(this.ps.byCategory());
  }

  barPercent(val: number): number {
    const max = Math.max(...Object.values(this.ps.byCategory()).map(v => v.val), 1);
    return Math.round((val / max) * 100);
  }
}
