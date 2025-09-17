import { Component } from '@angular/core';
import {AuthService} from "../services/auth.service";

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
      <div class="max-w-md w-full text-center">
        <div class="bg-white p-8 rounded-lg shadow">
          <div class="mb-4">
            <svg class="mx-auto h-12 w-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
          </div>
          <h1 class="text-2xl font-bold text-gray-900 mb-4">Accès non autorisé</h1>
          <p class="text-gray-600 mb-6">
            Vous n'avez pas les permissions nécessaires pour accéder à cette page.
          </p>
          <button
            (click)="goBack()"
            class="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 mr-3">
            Retour
          </button>
          <button
            (click)="logout()"
            class="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700">
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  `
})
export class UnauthorizedComponent {
  constructor(private authService: AuthService) {}

  goBack(): void {
    window.history.back();
  }

  logout(): void {
    this.authService.logout();
  }
}
