import { Component, Input, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { WindowManagerService } from '../../services/window-manager.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="form-body">
      <div class="field">
        <label>Nome do Produto *</label>
        <input [(ngModel)]="nome" placeholder="Ex: Notebook Dell XPS 15" />
      </div>
      <div class="field">
        <label>Categoria</label>
        <select [(ngModel)]="categoria">
          <option value="">— selecione ou digite abaixo —</option>
          @for (cat of cs.categories(); track cat) {
            <option [value]="cat">{{ cat }}</option>
          }
        </select>
        <input [(ngModel)]="categoria" placeholder="Ou digite uma nova categoria..." class="mt-small" />
      </div>
      <div class="row">
        <div class="field flex-1">
          <label>Quantidade</label>
          <input type="number" [(ngModel)]="quantidade" placeholder="0" min="0" />
        </div>
        <div class="field flex-1">
          <label>Preço (R$)</label>
          <input type="number" [(ngModel)]="preco" placeholder="0,00" step="0.01" min="0" />
        </div>
      </div>
      <div class="hint">
        💡 Status automático: <strong class="green">ativo</strong> (≥10) · <strong class="yellow">baixo</strong> (&lt;10) · <strong class="red">inativo</strong> (0 un.)
      </div>
      <div class="actions">
        <button class="btn-submit" (click)="submit()">{{ isEdit ? '💾 SALVAR ALTERAÇÕES' : '➕ ADICIONAR PRODUTO' }}</button>
        <button class="btn-cancel" (click)="cancel()">CANCELAR</button>
      </div>
    </div>
  `,
  styles: [`
    :host { display: flex; flex: 1; overflow: hidden; }
    .form-body {
      flex: 1; padding: 18px 22px; display: flex; flex-direction: column;
      gap: 13px; overflow-y: auto;
    }
    .field label {
      font-size: 9px; font-weight: 700; color: #666;
      text-transform: uppercase; letter-spacing: 1px;
      display: block; margin-bottom: 5px;
    }
    .field input, .field select {
      border: 2.5px solid #000; background: #fff;
      font-family: inherit; font-size: 12px; outline: none;
      width: 100%; padding: 9px 12px; box-sizing: border-box;
    }
    .field select { appearance: auto; }
    .mt-small { margin-top: 5px; }
    .row { display: flex; gap: 13px; }
    .flex-1 { flex: 1; }
    .hint {
      background: #e8e4da; border: 2px solid #c8c4bc;
      padding: 8px 12px; font-size: 10px; color: #777; line-height: 1.8;
    }
    .green { color: #1a6b2e; }
    .yellow { color: #8a6000; }
    .red { color: #900; }
    .actions { display: flex; gap: 10px; margin-top: auto; padding-top: 4px; }
    .btn-submit {
      flex: 1; padding: 11px; background: #a8e063; border: 2.5px solid #000;
      cursor: pointer; font-family: inherit; font-size: 11px; font-weight: 700;
      box-shadow: 3px 3px 0 #000;
    }
    .btn-cancel {
      padding: 11px 18px; background: transparent; border: 2.5px solid #000;
      cursor: pointer; font-family: inherit; font-size: 11px; font-weight: 600;
    }
  `]
})
export class ProductFormComponent implements OnInit {
  @Input() isEdit = false;

  private ps = inject(ProductService);
  cs = inject(CategoryService);
  private wm = inject(WindowManagerService);

  nome = '';
  categoria = '';
  quantidade = 0;
  preco = 0;

  ngOnInit(): void {
    if (this.isEdit) {
      const p = this.ps.selectedProduct();
      if (p) {
        this.nome = p.nome;
        this.categoria = p.categoria;
        this.quantidade = p.quantidade;
        this.preco = p.preco;
      }
    }
  }

  submit(): void {
    if (!this.nome.trim()) return;
    const cat = this.categoria.trim() || 'Geral';
    this.cs.ensureCategory(cat);

    if (this.isEdit) {
      const p = this.ps.selectedProduct();
      if (p) {
        this.ps.update(p.id, {
          nome: this.nome.trim(),
          categoria: cat,
          quantidade: this.quantidade || 0,
          preco: this.preco || 0,
        });
      }
      this.wm.closeByType('edit');
    } else {
      this.ps.add({
        nome: this.nome.trim(),
        categoria: cat,
        quantidade: this.quantidade || 0,
        preco: this.preco || 0,
      });
      this.wm.closeByType('new');
    }
  }

  cancel(): void {
    this.wm.closeByType(this.isEdit ? 'edit' : 'new');
  }
}
