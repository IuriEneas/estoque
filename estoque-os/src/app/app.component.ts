import { Component } from '@angular/core';
import { DesktopComponent } from './components/desktop/desktop.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DesktopComponent],
  template: `<app-desktop />`,
})
export class AppComponent {}
