// src/app/components/manager-dashboard/manager-dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import {User} from "../models/user";
import {CreateTache, Tache, UpdateTache} from "../models/tache";
import {UserService} from "../services/user.service";
import {AuthService} from "../services/auth.service";
import {TacheService} from "../services/tache.service";
import {FormsModule} from "@angular/forms";
import {DatePipe, NgForOf, NgIf} from "@angular/common";
@Component({
  selector: 'app-manager-dashboard',
  templateUrl: './manager-dashboard.component.html',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    NgIf,
    NgForOf
  ],
  styleUrls: ['./manager-dashboard.component.css']
})
export class ManagerDashboardComponent implements OnInit {
  currentUser: any;
  activeTab = 'overview';

  // Données
  employesDepartement: User[] = [];
  tachesDepartement: Tache[] = [];

  // Modals et formulaires
  showTacheModal = false;
  editingTache: Tache | null = null;

  // Filtres
  employeFilter = '';
  tacheFilter = 'TOUS';

  // Statistiques du département
  stats = {
    totalEmployes: 0,
    totalTaches: 0,
    tachesEnCours: 0,
    tachesTerminees: 0,
    tachesEnRetard: 0
  };

  // Formulaire de tâche
  tacheForm: CreateTache = {
    titre: '',
    description: '',
    dateLimite: new Date(),
    employeId: 0
  };

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private tacheService: TacheService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadData();
  }

  loadData(): void {
    this.loadEmployesDepartement();
    this.loadTachesDepartement();
  }

  loadEmployesDepartement(): void {
    // Charge les employés du département du manager
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.employesDepartement = users.filter(u => u.role === 'EMPLOYE');
        this.stats.totalEmployes = this.employesDepartement.length;
      },
      error: (error) => console.error('Erreur chargement employés:', error)
    });
  }

  loadTachesDepartement(): void {
    // Charge les tâches du département
    this.tacheService.getTaches().subscribe({
      next: (taches) => {
        this.tachesDepartement = taches;
        this.updateStats(taches);
      },
      error: (error) => console.error('Erreur chargement tâches:', error)
    });
  }

  updateStats(taches: Tache[]): void {
    this.stats.totalTaches = taches.length;
    this.stats.tachesEnCours = taches.filter(t => t.etat === 'EN_COURS').length;
    this.stats.tachesTerminees = taches.filter(t => t.etat === 'TERMINE').length;

    const now = new Date();
    this.stats.tachesEnRetard = taches.filter(t =>
      t.etat === 'EN_COURS' && new Date(t.dateLimite) < now
    ).length;
  }

  // Gestion des tâches
  openTacheModal(tache?: Tache): void {
    this.editingTache = tache || null;
    if (tache) {
      this.tacheForm = {
        titre: tache.titre,
        description: tache.description || '',
        dateLimite: new Date(tache.dateLimite),
        employeId: tache.employeId
      };
    } else {
      this.resetTacheForm();
    }
    this.showTacheModal = true;
  }

  closeTacheModal(): void {
    this.showTacheModal = false;
    this.editingTache = null;
    this.resetTacheForm();
  }

  resetTacheForm(): void {
    this.tacheForm = {
      titre: '',
      description: '',
      dateLimite: new Date(),
      employeId: 0
    };
  }

  saveTache(): void {
    if (this.editingTache) {
      // Mise à jour
      const updateData: UpdateTache = {
        titre: this.tacheForm.titre,
        description: this.tacheForm.description,
        dateLimite: this.tacheForm.dateLimite,
        employeId: this.tacheForm.employeId
      };

      this.tacheService.updateTache(this.editingTache.id, updateData).subscribe({
        next: () => {
          this.loadTachesDepartement();
          this.closeTacheModal();
        },
        error: (error) => console.error('Erreur mise à jour tâche:', error)
      });
    } else {
      // Création
      this.tacheService.createTache(this.tacheForm).subscribe({
        next: () => {
          this.loadTachesDepartement();
          this.closeTacheModal();
        },
        error: (error) => console.error('Erreur création tâche:', error)
      });
    }
  }

  deleteTache(tache: Tache): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la tâche "${tache.titre}" ?`)) {
      this.tacheService.deleteTache(tache.id).subscribe({
        next: () => {
          this.loadTachesDepartement();
        },
        error: (error) => console.error('Erreur suppression tâche:', error)
      });
    }
  }

  // Utilitaires
  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  get filteredEmployes(): User[] {
    if (!this.employeFilter) return this.employesDepartement;
    return this.employesDepartement.filter(employe =>
      employe.nomComplet.toLowerCase().includes(this.employeFilter.toLowerCase()) ||
      (employe.poste && employe.poste.toLowerCase().includes(this.employeFilter.toLowerCase()))
    );
  }

  get filteredTaches(): Tache[] {
    if (this.tacheFilter === 'TOUS') return this.tachesDepartement;
    return this.tachesDepartement.filter(tache => tache.etat === this.tacheFilter);
  }

  getTachesParEmploye(employeId: number): Tache[] {
    return this.tachesDepartement.filter(t => t.employeId === employeId);
  }

  getTachesEnCoursParEmploye(employeId: number): number {
    return this.getTachesParEmploye(employeId).filter(t => t.etat === 'EN_COURS').length;
  }

  getTachesTermineesParEmploye(employeId: number): number {
    return this.getTachesParEmploye(employeId).filter(t => t.etat === 'TERMINE').length;
  }

  isTacheEnRetard(tache: Tache): boolean {
    return tache.etat === 'EN_COURS' && new Date(tache.dateLimite) < new Date();
  }

  getJoursRestants(dateLimite: Date): number {
    const now = new Date();
    const limite = new Date(dateLimite);
    const diffTime = limite.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  logout(): void {
    this.authService.logout();
  }

  protected readonly Math = Math;
}
