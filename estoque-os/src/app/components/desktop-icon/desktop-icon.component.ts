import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-desktop-icon',
  standalone: true,
  template: `
    <div
      class="icon-wrapper"
      [style.left.px]="x"
      [style.top.px]="y"
      (mousedown)="onMouseDown($event)"
    >
      <div class="icon-box" [style.background]="bg">{{ icon }}</div>
      <span class="icon-label">{{ label }}</span>
    </div>
  `,
  styles: [`
    .icon-wrapper {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      cursor: grab;
      width: 70px;
      user-select: none;
      z-index: 50;
    }
    .icon-box {
      width: 54px; height: 46px;
      border: 3px solid #000;
      box-shadow: 4px 4px 0 #000;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      pointer-events: none;
    }
    .icon-label {
      font-size: 8px;
      color: #1a1a1a;
      font-weight: 700;
      text-align: center;
      white-space: nowrap;
      background: rgba(245,242,234,0.75);
      padding: 1px 4px;
      pointer-events: none;
    }
  `]
})
export class DesktopIconComponent {
  @Input() icon = '';
  @Input() label = '';
  @Input() bg = '#fff';
  @Input() x = 0;
  @Input() y = 0;
  @Output() iconClick = new EventEmitter<void>();
  @Output() positionChange = new EventEmitter<{ x: number; y: number }>();

  onMouseDown(e: MouseEvent): void {
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY;
    const ox = e.clientX - this.x;
    const oy = e.clientY - this.y;
    let dragged = false;
    const move = (ev: MouseEvent) => {
      if (Math.abs(ev.clientX - sx) > 5 || Math.abs(ev.clientY - sy) > 5) dragged = true;
      if (dragged) {
        const nx = Math.max(0, Math.min(ev.clientX - ox, window.innerWidth - 70));
        const ny = Math.max(0, Math.min(ev.clientY - oy, window.innerHeight - 36 - 80));
        this.positionChange.emit({ x: nx, y: ny });
      }
    };
    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      if (!dragged) this.iconClick.emit();
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }
}
