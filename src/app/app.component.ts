import { Component } from '@angular/core';
import {RouterOutlet} from "@angular/router";

@Component({
  selector: 'app-root',
  template: `
    <router-outlet></router-outlet>
  `,
  standalone: true,
  imports: [
    RouterOutlet
  ],
  styles: []
})
export class AppComponent {
  title = 'gestion-rh-frontend';
}
