import { Component, inject } from '@angular/core';
import { DesktopService } from '../../services/desktop.service';

@Component({
  selector: 'app-wallpaper',
  standalone: true,
  template: `
    <div class="content">
      <div class="icon">🖼️</div>
      <div class="title">Papel de Parede</div>
      <div class="subtitle">
        @if (desktop.wallpaper()) {
          Papel de parede ativo. Envie outra imagem para substituir.
        } @else {
          Selecione uma imagem do seu dispositivo. Será convertida em Base64 e aplicada imediatamente.
        }
      </div>
      @if (desktop.wallpaper()) {
        <div class="preview" [style.background-image]="'url(' + desktop.wallpaper() + ')'"></div>
      }
      <div class="actions">
        <button class="btn-choose" (click)="chooseFile()">📁 ESCOLHER IMAGEM</button>
        @if (desktop.wallpaper()) {
          <button class="btn-remove" (click)="desktop.removeWallpaper()">✕ REMOVER</button>
        }
      </div>
      <div class="tech-info">FileReader API · Base64 DataURL · armazenamento em memória</div>
      <input #fileInput type="file" accept="image/*" (change)="onFileChange($event)" style="display:none" />
    </div>
  `,
  styles: [`
    :host { display: flex; flex: 1; }
    .content {
      flex: 1; padding: 24px; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 16px; text-align: center;
    }
    .icon { font-size: 48px; }
    .title { font-size: 13px; font-weight: 700; }
    .subtitle { font-size: 11px; color: #666; max-width: 280px; }
    .preview {
      width: 200px; height: 120px;
      background-size: cover; background-position: center;
      border: 3px solid #000; box-shadow: 4px 4px 0 #000;
    }
    .actions { display: flex; gap: 10px; }
    .btn-choose {
      padding: 11px 20px; background: #f9a8d4; border: 2.5px solid #000;
      cursor: pointer; font-family: inherit; font-size: 11px; font-weight: 700;
      box-shadow: 3px 3px 0 #000;
    }
    .btn-remove {
      padding: 11px 16px; background: #ff6b6b; border: 2.5px solid #000;
      cursor: pointer; font-family: inherit; font-size: 11px; font-weight: 700;
      box-shadow: 3px 3px 0 #000;
    }
    .tech-info { font-size: 9px; color: #bbb; margin-top: 4px; }
  `]
})
export class WallpaperComponent {
  desktop = inject(DesktopService);

  chooseFile(): void {
    const input = document.querySelector('app-wallpaper input[type=file]') as HTMLInputElement;
    input?.click();
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      this.desktop.setWallpaper(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
    input.value = '';
  }
}
