// src/app/components/login/login.component.ts
import { Component, OnInit } from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { Router } from '@angular/router';
import {AuthService} from "../services/auth.service";
import {NgIf} from "@angular/common";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIf
  ],
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Rediriger si déjà connecté
    if (this.authService.isLoggedIn()) {
      this.redirectToRoleDashboard();
    }

    this.loginForm = this.formBuilder.group({
      login: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        this.loading = false;
        this.redirectToRoleDashboard(response.role);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.message || 'Erreur de connexion';
      }
    });
  }

  private redirectToRoleDashboard(role?: string): void {
    const currentUser = this.authService.getCurrentUser();
    const userRole = role || currentUser?.role;

    switch (userRole) {
      case 'ADMIN':
        this.router.navigate(['/admin-dashboard']);
        break;
      case 'MANAGER':
        this.router.navigate(['/manager-dashboard']);
        break;
      case 'EMPLOYE':
        this.router.navigate(['/employe-dashboard']);
        break;
      default:
        this.router.navigate(['/']);
    }
  }

  // Getters pour faciliter l'accès aux contrôles du formulaire
  get login() { return this.loginForm.get('login'); }
  get password() { return this.loginForm.get('password'); }
}
