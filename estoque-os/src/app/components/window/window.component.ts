import { Component, Input, inject, HostListener } from '@angular/core';
import { AppWindow, WINDOW_TITLE_BG, WINDOW_ACCENT } from '../../models/window.model';
import { WindowManagerService } from '../../services/window-manager.service';

@Component({
  selector: 'app-window',
  standalone: true,
  template: `
    @if (!win.minimized) {
      <div
        class="window"
        [class.maximized]="win.maximized"
        [style.left.px]="win.maximized ? 0 : win.x"
        [style.top.px]="win.maximized ? 0 : win.y"
        [style.width.px]="win.maximized ? null : win.w"
        [style.height.px]="win.maximized ? null : win.h"
        [style.z-index]="win.zIndex"
        (mousedown)="wm.focus(win.id)"
      >
        @if (!win.maximized) {
          <div class="resize-handle n" (mousedown)="startResize($event, 'n')"></div>
          <div class="resize-handle s" (mousedown)="startResize($event, 's')"></div>
          <div class="resize-handle w" (mousedown)="startResize($event, 'w')"></div>
          <div class="resize-handle e" (mousedown)="startResize($event, 'e')"></div>
          <div class="resize-handle nw" (mousedown)="startResize($event, 'nw')"></div>
          <div class="resize-handle ne" (mousedown)="startResize($event, 'ne')"></div>
          <div class="resize-handle sw" (mousedown)="startResize($event, 'sw')"></div>
          <div class="resize-handle se" (mousedown)="startResize($event, 'se')"></div>
        }

        <div
          class="title-bar"
          [style.background]="titleBg"
          [style.cursor]="win.maximized ? 'default' : 'grab'"
          (mousedown)="startDrag($event)"
          (dblclick)="wm.toggleMaximize(win.id)"
        >
          <div class="title-left">
            <span class="title-icon">{{ win.icon }}</span>
            <span class="title-text">{{ win.title }}</span>
            @if (win.maximized) {
              <span class="maximized-label">[ MAXIMIZADO ]</span>
            }
          </div>
          <div class="title-buttons" (mousedown)="$event.stopPropagation()">
            <button class="btn-minimize" [style.background]="accent" (click)="wm.minimize(win.id)">–</button>
            <button class="btn-maximize" (click)="wm.toggleMaximize(win.id)">{{ win.maximized ? '❐' : '□' }}</button>
            <button class="btn-close" (click)="wm.close(win.id)">✕</button>
          </div>
        </div>

        <div class="window-content">
          <ng-content></ng-content>
        </div>

        <div class="status-bar">{{ statusText }}</div>
      </div>
    }
  `,
  styles: [`
    .window {
      position: absolute;
      background: #f5f2ea;
      border: 3.5px solid #000;
      box-shadow: 6px 6px 0 #000;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .window.maximized {
      left: 0; top: 0; right: 0; bottom: 0;
      width: 100% !important; height: 100% !important;
      box-shadow: none;
    }
    .resize-handle { position: absolute; z-index: 10; }
    .resize-handle.n { top: 0; left: 14px; right: 14px; height: 5px; cursor: n-resize; }
    .resize-handle.s { bottom: 0; left: 14px; right: 14px; height: 5px; cursor: s-resize; }
    .resize-handle.w { left: 0; top: 14px; bottom: 14px; width: 5px; cursor: w-resize; }
    .resize-handle.e { right: 0; top: 14px; bottom: 14px; width: 5px; cursor: e-resize; }
    .resize-handle.nw { top: 0; left: 0; width: 14px; height: 14px; cursor: nw-resize; z-index: 11; }
    .resize-handle.ne { top: 0; right: 0; width: 14px; height: 14px; cursor: ne-resize; z-index: 11; }
    .resize-handle.sw { bottom: 0; left: 0; width: 14px; height: 14px; cursor: sw-resize; z-index: 11; }
    .resize-handle.se { bottom: 0; right: 0; width: 14px; height: 14px; cursor: se-resize; z-index: 11; }

    .title-bar {
      color: #fff;
      padding: 7px 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 3px solid #000;
      flex-shrink: 0;
      user-select: none;
    }
    .title-left { display: flex; align-items: center; gap: 8px; }
    .title-icon { font-size: 14px; }
    .title-text { font-size: 11px; font-weight: 700; letter-spacing: 0.5px; }
    .maximized-label { font-size: 9px; color: #666; margin-left: 4px; letter-spacing: 1px; }

    .title-buttons { display: flex; gap: 5px; }
    .title-buttons button {
      width: 22px; height: 22px;
      border: 2px solid #000;
      cursor: pointer;
      font-weight: 900;
      padding: 0;
      display: flex; align-items: center; justify-content: center;
      font-family: inherit;
    }
    .btn-minimize { font-size: 11px; }
    .btn-maximize { background: #e8e4da; font-size: 9px; }
    .btn-close { background: #ff6b6b; font-size: 12px; }

    .window-content { flex: 1; overflow: hidden; display: flex; flex-direction: column; }

    .status-bar {
      background: #e0dcd0;
      border-top: 2px solid #000;
      padding: 3px 10px;
      font-size: 9px;
      color: #777;
      flex-shrink: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `]
})
export class WindowComponent {
  @Input({ required: true }) win!: AppWindow;
  @Input() statusText = '';

  wm = inject(WindowManagerService);

  get titleBg(): string { return WINDOW_TITLE_BG[this.win.type] || '#1a1a1a'; }
  get accent(): string { return WINDOW_ACCENT[this.win.type] || '#ffd166'; }

  startDrag(e: MouseEvent): void {
    if ((e.target as HTMLElement).closest('[data-no-drag]') ||
        (e.target as HTMLElement).tagName === 'BUTTON') return;
    e.preventDefault();
    if (this.win.maximized) return;
    this.wm.focus(this.win.id);
    const ox = e.clientX - this.win.x;
    const oy = e.clientY - this.win.y;
    const move = (ev: MouseEvent) => {
      const nx = Math.max(0, Math.min(ev.clientX - ox, window.innerWidth - 100));
      const ny = Math.max(0, Math.min(ev.clientY - oy, window.innerHeight - 80));
      this.wm.updatePosition(this.win.id, nx, ny);
    };
    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }

  startResize(e: MouseEvent, dir: string): void {
    e.preventDefault();
    e.stopPropagation();
    if (this.win.maximized) return;
    this.wm.focus(this.win.id);
    const startX = e.clientX, startY = e.clientY;
    const { x: ox, y: oy, w: ow, h: oh } = this.win;
    const MIN_W = 300, MIN_H = 180;
    const cursors: Record<string, string> = {
      n:'n-resize', s:'s-resize', e:'e-resize', w:'w-resize',
      ne:'ne-resize', nw:'nw-resize', se:'se-resize', sw:'sw-resize'
    };
    document.documentElement.style.cursor = cursors[dir] || 'default';
    document.documentElement.style.userSelect = 'none';
    const move = (ev: MouseEvent) => {
      const dx = ev.clientX - startX, dy = ev.clientY - startY;
      let nx = ox, ny = oy, nw = ow, nh = oh;
      if (dir.includes('e')) nw = Math.max(MIN_W, ow + dx);
      if (dir.includes('s')) nh = Math.max(MIN_H, oh + dy);
      if (dir.includes('w')) { nw = Math.max(MIN_W, ow - dx); nx = ox + ow - nw; }
      if (dir.includes('n')) { nh = Math.max(MIN_H, oh - dy); ny = oy + oh - nh; if (ny < 0) { nh += ny; ny = 0; } }
      this.wm.updateSize(this.win.id, nx, ny, nw, nh);
    };
    const up = () => {
      document.documentElement.style.cursor = '';
      document.documentElement.style.userSelect = '';
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }
}
