import { Component, inject, computed } from '@angular/core';
import { WindowManagerService } from '../../services/window-manager.service';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { DesktopService } from '../../services/desktop.service';
import { ICON_DEFS, WindowType } from '../../models/window.model';
import { TopbarComponent } from '../topbar/topbar.component';
import { DesktopIconComponent } from '../desktop-icon/desktop-icon.component';
import { WindowComponent } from '../window/window.component';
import { ProductTableComponent } from '../product-table/product-table.component';
import { ProductFormComponent } from '../product-form/product-form.component';
import { DeleteConfirmComponent } from '../delete-confirm/delete-confirm.component';
import { ReportComponent } from '../report/report.component';
import { CategoriesComponent } from '../categories/categories.component';
import { SearchComponent } from '../search/search.component';
import { WallpaperComponent } from '../wallpaper/wallpaper.component';

@Component({
  selector: 'app-desktop',
  standalone: true,
  imports: [
    TopbarComponent, DesktopIconComponent, WindowComponent,
    ProductTableComponent, ProductFormComponent, DeleteConfirmComponent,
    ReportComponent, CategoriesComponent, SearchComponent, WallpaperComponent,
  ],
  template: `
    <div
      class="desktop-bg"
      [style.background-image]="wallpaperStyle()"
      [style.background-size]="desktop.wallpaper() ? 'cover' : '24px 24px'"
      [style.background-position]="desktop.wallpaper() ? 'center' : ''"
    >
      <app-topbar />

      <div class="desktop-area">
        <!-- Icons -->
        @for (def of iconDefs; track def.type) {
          <app-desktop-icon
            [icon]="def.icon"
            [label]="def.label"
            [bg]="def.bg"
            [x]="desktop.iconPositions()[def.type].x"
            [y]="desktop.iconPositions()[def.type].y"
            (iconClick)="openApp(def.type)"
            (positionChange)="desktop.updateIconPosition(def.type, $event)"
          />
        }

        <!-- Hint when no windows open -->
        @if (wm.openWindows().length === 0) {
          <div class="hint-box">
            <div class="hint-title">ESTOQUE.OS</div>
            <div class="hint-version">ENTERPRISE CORE · v10.0</div>
            <div class="hint-items">
              <div>🗂️  Manter.exe   → Visualizar todos os produtos</div>
              <div>📝  Novo.exe     → Cadastrar produto</div>
              <div>✏️  Editar.exe   → Editar selecionado</div>
              <div>🗑️  Excluir.exe  → Remover selecionado</div>
              <div>📊  Relatório.sys → BI & gráficos dinâmicos</div>
              <div>🏷️  Categorias.exe → Gerir categorias</div>
              <div>🔍  Buscar.exe   → Pesquisa com filtros Slicer</div>
              <div>🖼️  Papel de Parede → Personalizar desktop</div>
            </div>
            <div class="hint-footer">Clique ou arraste os ícones à esquerda</div>
          </div>
        }

        <!-- Windows -->
        @for (win of wm.openWindows(); track win.id) {
          <app-window [win]="win" [statusText]="getStatusText(win.type)">
            @switch (win.type) {
              @case ('table') { <app-product-table /> }
              @case ('new') { <app-product-form [isEdit]="false" /> }
              @case ('edit') { <app-product-form [isEdit]="true" /> }
              @case ('delete') { <app-delete-confirm /> }
              @case ('report') { <app-report /> }
              @case ('categories') { <app-categories /> }
              @case ('search') { <app-search /> }
              @case ('wallpaper') { <app-wallpaper /> }
            }
          </app-window>
        }
      </div>
    </div>
  `,
  styles: [`
    .desktop-bg {
      width: 100vw; height: 100vh;
      position: relative; overflow: hidden;
      font-family: 'IBM Plex Mono', monospace;
      background-color: #f5f2ea;
      background-image: linear-gradient(rgba(0,0,0,.065) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(0,0,0,.065) 1px, transparent 1px);
      background-size: 24px 24px;
    }
    .desktop-area {
      position: absolute; top: 36px; left: 0; right: 0; bottom: 0; overflow: hidden;
    }
    .hint-box {
      position: absolute; top: 50%; left: 55%;
      transform: translate(-50%, -50%);
      background: #fff; border: 3.5px solid #000;
      box-shadow: 6px 6px 0 #000;
      padding: 26px 34px; min-width: 340;
      pointer-events: none;
    }
    .hint-title {
      font-family: 'Playfair Display', serif;
      font-size: 24px; font-weight: 900; color: #1a1a1a; margin-bottom: 3px;
    }
    .hint-version {
      font-size: 9px; color: #aaa; margin-bottom: 18px; letter-spacing: 1px;
    }
    .hint-items {
      font-size: 10px; color: #555; line-height: 2.1; text-align: left;
      border-top: 2px solid #e8e4da; padding-top: 14px;
    }
    .hint-footer {
      margin-top: 14px; font-size: 9px; color: #ccc;
      border-top: 1px solid #eee; padding-top: 10px; letter-spacing: 0.5px;
    }
  `]
})
export class DesktopComponent {
  wm = inject(WindowManagerService);
  ps = inject(ProductService);
  cs = inject(CategoryService);
  desktop = inject(DesktopService);

  iconDefs = ICON_DEFS;

  wallpaperStyle(): string {
    const wp = this.desktop.wallpaper();
    if (wp) return `url(${wp})`;
    return 'linear-gradient(rgba(0,0,0,.065) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,.065) 1px, transparent 1px)';
  }

  openApp(type: WindowType): void {
    const configs: Record<WindowType, { title: string; icon: string; x: number; y: number; w: number; h: number }> = {
      table:      { title: 'Manter Estoque.exe', icon: '🗂️', x: 100, y: 50, w: 820, h: 510 },
      new:        { title: 'Novo Produto.exe', icon: '📝', x: 220, y: 100, w: 480, h: 480 },
      edit:       { title: 'Editar Produto.exe', icon: '✏️', x: 260, y: 120, w: 480, h: 450 },
      delete:     { title: 'Confirmar Exclusão.exe', icon: '⚠️', x: 360, y: 180, w: 400, h: 260 },
      report:     { title: 'Relatório.sys', icon: '📊', x: 170, y: 80, w: 550, h: 520 },
      categories: { title: 'Categorias.exe', icon: '🏷️', x: 210, y: 60, w: 460, h: 490 },
      search:     { title: 'Buscar.exe', icon: '🔍', x: 150, y: 90, w: 630, h: 520 },
      wallpaper:  { title: 'Papel de Parede.exe', icon: '🖼️', x: 280, y: 110, w: 420, h: 360 },
    };

    if (type === 'edit' && !this.ps.selectedProduct()) {
      this.wm.open('table', configs['table']);
      return;
    }
    if (type === 'delete' && !this.ps.selectedProduct()) {
      this.wm.open('table', configs['table']);
      return;
    }
    this.wm.open(type, configs[type]);
  }

  getStatusText(type: WindowType): string {
    const sel = this.ps.selectedProduct();
    switch (type) {
      case 'table':
        return `🗂️ ${this.ps.products().length} produtos · ${sel ? 'selecionado: ' + sel.nome.substring(0, 24) : 'clique para selecionar'}`;
      case 'new':
        return '📝 Preencha e clique em ADICIONAR PRODUTO';
      case 'edit':
        return `✏️ Editando: ${sel ? sel.nome.substring(0, 30) : '—'}`;
      case 'delete':
        return '⚠️ Esta ação não pode ser desfeita';
      case 'report':
        return `📊 RELATORIOS.SYS · ${this.ps.products().length} produtos`;
      case 'categories':
        return `🏷️ ${this.cs.categories().length} categorias · integridade referencial cascata ativa`;
      case 'search':
        return `🔍 BUSCAR.EXE · ${this.ps.products().length} produtos indexados · filtros Slicer`;
      case 'wallpaper':
        return '🖼️ v9.0 · FileReader API · Base64 DataURL';
      default:
        return '';
    }
  }
}
