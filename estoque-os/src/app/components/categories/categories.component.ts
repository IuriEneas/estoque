import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../services/category.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="add-form">
      <div class="form-label">NOVA CATEGORIA</div>
      <div class="form-row">
        <input
          [(ngModel)]="newName"
          placeholder="Nome da categoria..."
          (keydown.enter)="add()"
        />
        <button class="btn-add" (click)="add()">+ ADICIONAR</button>
      </div>
    </div>

    <div class="list-area">
      <div class="list-title">{{ cs.categories().length }} CATEGORIAS CADASTRADAS</div>
      @for (cat of cs.categories(); track cat) {
        <div class="cat-row">
          @if (editingCat === cat) {
            <input
              class="edit-input"
              [(ngModel)]="editName"
              (keydown.enter)="rename(cat)"
              autofocus
            />
          } @else {
            <span class="cat-name">{{ cat }}</span>
          }
          <span class="cat-count">{{ ps.countByCategory(cat) }} prod.</span>
          @if (editingCat === cat) {
            <div class="cat-actions">
              <button class="action-ok" (click)="rename(cat)">✓ OK</button>
              <button class="action-cancel" (click)="cancelEdit()">✕</button>
            </div>
          } @else {
            <div class="cat-actions">
              <button class="action-rename" (click)="startEdit(cat)">✏ REN.</button>
              <button class="action-delete" (click)="deleteCat(cat)">🗑 DEL</button>
            </div>
          }
        </div>
      }
    </div>

    <div class="footer">
      💡 Renomear atualiza automaticamente todos os produtos vinculados (integridade referencial cascata).
    </div>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; flex: 1; overflow: hidden; }
    .add-form {
      padding: 10px 12px; border-bottom: 2.5px solid #000;
      background: #e8e4da; flex-shrink: 0;
    }
    .form-label {
      font-size: 9px; font-weight: 700; color: #666;
      text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;
    }
    .form-row { display: flex; gap: 8px; }
    .form-row input {
      flex: 1; border: 2.5px solid #000; background: #fff;
      font-family: inherit; font-size: 11px; padding: 7px 10px; outline: none;
    }
    .btn-add {
      padding: 7px 14px; background: #a8e063; border: 2.5px solid #000;
      cursor: pointer; font-family: inherit; font-size: 10px; font-weight: 700;
      box-shadow: 2px 2px 0 #000; white-space: nowrap;
    }
    .list-area { flex: 1; overflow-y: auto; padding: 12px; }
    .list-title {
      font-size: 9px; font-weight: 700; color: #888;
      text-transform: uppercase; letter-spacing: 1px; margin-bottom: 9px;
    }
    .cat-row {
      background: #fff; border: 2.5px solid #000;
      padding: 8px 11px; display: flex; align-items: center; gap: 8px;
      box-shadow: 2px 2px 0 #000; margin-bottom: 6px;
    }
    .cat-name { flex: 1; font-weight: 600; font-size: 12px; }
    .edit-input {
      flex: 1; border: 2.5px solid #000; background: #fff;
      font-family: inherit; font-size: 12px; padding: 4px 8px; outline: none;
    }
    .cat-count {
      background: #e8e4da; border: 1.5px solid #c8c4bc;
      padding: 2px 8px; font-size: 9px; color: #666; font-weight: 700; flex-shrink: 0;
    }
    .cat-actions { display: flex; gap: 4px; }
    .cat-actions button {
      padding: 4px 10px; border: 2px solid #000; cursor: pointer;
      font-family: inherit; font-size: 9px; font-weight: 700; box-shadow: 1px 1px 0 #000;
    }
    .action-ok { background: #a8e063; }
    .action-cancel { background: #e8e4da; box-shadow: none !important; }
    .action-rename { background: #ffd166; }
    .action-delete { background: #ff6b6b; }
    .footer {
      padding: 6px 12px; border-top: 2.5px solid #000;
      background: #e8e4da; font-size: 9px; color: #777; flex-shrink: 0;
    }
  `]
})
export class CategoriesComponent {
  cs = inject(CategoryService);
  ps = inject(ProductService);

  newName = '';
  editingCat: string | null = null;
  editName = '';

  add(): void {
    if (this.cs.add(this.newName)) {
      this.newName = '';
    }
  }

  startEdit(cat: string): void {
    this.editingCat = cat;
    this.editName = cat;
  }

  cancelEdit(): void {
    this.editingCat = null;
    this.editName = '';
  }

  rename(cat: string): void {
    this.cs.rename(cat, this.editName);
    this.editingCat = null;
    this.editName = '';
  }

  deleteCat(cat: string): void {
    const count = this.ps.countByCategory(cat);
    if (count > 0 && !window.confirm(`${count} produto(s) perderão esta categoria e passarão para "Sem Categoria". Continuar?`)) return;
    this.cs.delete(cat);
  }
}
