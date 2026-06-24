import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { WindowManagerService } from '../../services/window-manager.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  template: `
    <div class="topbar">
      <div class="brand">
        <span class="brand-name">ESTOQUE.OS</span>
        <div class="divider"></div>
        <span class="brand-sub">Gestão de Inventário</span>
      </div>

      <div class="taskbar">
        @for (win of wm.openWindows(); track win.id) {
          <div
            class="taskbar-item"
            [class.minimized]="win.minimized"
            (click)="win.minimized ? wm.focus(win.id) : wm.minimize(win.id)"
          >
            <span class="taskbar-icon">{{ win.icon }}</span>
            <span class="taskbar-title">{{ win.title }}</span>
            <span class="taskbar-state">{{ win.minimized ? '▲' : '▬' }}</span>
          </div>
        }
      </div>

      <div class="status">
        <div class="online-indicator">
          <div class="online-dot"></div>
          <span class="online-text">online</span>
        </div>
        <span class="clock">{{ clock() }}</span>
      </div>
    </div>
  `,
  styles: [`
    .topbar {
      position: absolute; top: 0; left: 0; right: 0;
      height: 36px;
      background: #1a1a1a;
      border-bottom: 3px solid #000;
      display: flex;
      align-items: center;
      z-index: 9999;
    }
    .brand {
      display: flex; align-items: center; gap: 11px;
      padding: 0 14px; flex-shrink: 0;
    }
    .brand-name {
      font-family: 'Playfair Display', serif;
      color: #a8e063; font-weight: 900; font-size: 16px; letter-spacing: -0.3px;
    }
    .divider { width: 1px; height: 18px; background: #3a3a3a; }
    .brand-sub { color: #444; font-size: 9px; letter-spacing: 0.8px; text-transform: uppercase; }

    .taskbar {
      flex: 1; display: flex; align-items: center; justify-content: center;
      gap: 5px; overflow: hidden; padding: 0 8px; min-width: 0; max-width: 800px;
      margin: 0 auto;
    }
    .taskbar-item {
      display: flex; align-items: center; gap: 5px;
      padding: 3px 9px;
      border: 2px solid #a8e063;
      background: #2d2d2d;
      cursor: pointer;
      min-width: 90px; max-width: 145px; height: 26px; flex-shrink: 0;
    }
    .taskbar-item.minimized { border-color: #3a3a3a; background: #222; }
    .taskbar-icon { font-size: 11px; flex-shrink: 0; }
    .taskbar-title {
      color: #bbb; font-size: 9px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1;
    }
    .taskbar-item.minimized .taskbar-title { color: #555; }
    .taskbar-state { color: #444; font-size: 8px; flex-shrink: 0; }

    .status {
      display: flex; align-items: center; gap: 10px;
      padding: 0 14px; flex-shrink: 0;
    }
    .online-indicator { display: flex; align-items: center; gap: 5px; }
    .online-dot {
      width: 7px; height: 7px;
      background: #a8e063; border-radius: 50%; border: 1.5px solid #000;
    }
    .online-text { color: #555; font-size: 9px; }
    .clock {
      color: #a8e063; font-size: 11px; font-weight: 600;
      min-width: 74px; text-align: right;
      letter-spacing: 0.5px; font-variant-numeric: tabular-nums;
    }
  `]
})
export class TopbarComponent implements OnInit, OnDestroy {
  wm = inject(WindowManagerService);
  clock = signal('');
  private timerId: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.tick();
    this.timerId = setInterval(() => this.tick(), 1000);
  }

  ngOnDestroy(): void {
    if (this.timerId) clearInterval(this.timerId);
  }

  private tick(): void {
    this.clock.set(new Date().toLocaleTimeString('pt-BR'));
  }
}
