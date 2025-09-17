// src/app/components/employe-dashboard/employe-dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import {Tache} from "../models/tache";
import {TableauBordEmploye} from "../models/tableau-bord-employe";
import {UpdateUser, User} from "../models/user";
import {AuthService} from "../services/auth.service";
import {TacheService} from "../services/tache.service";
import {UserService} from "../services/user.service";
import {FormsModule} from "@angular/forms";
import {DatePipe, NgForOf, NgIf} from "@angular/common";

@Component({
  selector: 'app-employe-dashboard',
  templateUrl: './employe-dashboard.component.html',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    NgIf,
    NgForOf
  ],
  styleUrls: ['./employe-dashboard.component.css']
})
export class EmployeDashboardComponent implements OnInit {
  currentUser: any;
  activeTab = 'taches';

  // Données
  mesTaches: Tache[] = [];
  tableauBord: TableauBordEmploye = {
    totalTaches: 0,
    tachesEnCours: 0,
    tachesTerminees: 0,
    tachesEnRetard: 0
  };

  // Profil utilisateur
  monProfil: User | null = null;
  editingProfil = false;

  // Formulaire de profil
  profilForm: UpdateUser = {
    nomComplet: '',
    poste: '',
    dateEmbauche: new Date()
  };

  // Filtres
  tacheFilter = 'TOUS';

  constructor(
    private authService: AuthService,
    private tacheService: TacheService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadData();
  }

  loadData(): void {
    this.loadMesTaches();
    this.loadTableauBord();
    this.loadMonProfil();
  }

  loadMesTaches(): void {
    this.tacheService.getTaches().subscribe({
      next: (taches) => {
        this.mesTaches = taches;
      },
      error: (error) => console.error('Erreur chargement tâches:', error)
    });
  }

  loadTableauBord(): void {
    this.tacheService.getTableauBordEmploye().subscribe({
      next: (stats) => {
        this.tableauBord = stats;
      },
      error: (error) => console.error('Erreur chargement tableau de bord:', error)
    });
  }

  loadMonProfil(): void {
    if (this.currentUser?.userId) {
      this.userService.getUser(this.currentUser.userId).subscribe({
        next: (user) => {
          this.monProfil = user;
          this.profilForm = {
            nomComplet: user.nomComplet,
            poste: user.poste || '',
            dateEmbauche: user.dateEmbauche
          };
        },
        error: (error) => console.error('Erreur chargement profil:', error)
      });
    }
  }

  // Gestion des tâches
  marquerTacheTerminee(tache: Tache): void {
    if (tache.etat === 'TERMINE') {
      return;
    }

    if (confirm(`Êtes-vous sûr de vouloir marquer la tâche "${tache.titre}" comme terminée ?`)) {
      this.tacheService.marquerTacheTerminee(tache.id).subscribe({
        next: (response) => {
          console.log(response.message);
          // Recharger les données après la mise à jour
          this.loadData();
        },
        error: (error) => console.error('Erreur marquage tâche:', error)
      });
    }
  }

  // Gestion du profil
  startEditingProfil(): void {
    this.editingProfil = true;
  }

  cancelEditingProfil(): void {
    this.editingProfil = false;
    if (this.monProfil) {
      this.profilForm = {
        nomComplet: this.monProfil.nomComplet,
        poste: this.monProfil.poste || '',
        dateEmbauche: this.monProfil.dateEmbauche
      };
    }
  }

  saveMonProfil(): void {
    if (this.currentUser?.userId) {
      this.userService.updateUser(this.currentUser.userId, this.profilForm).subscribe({
        next: () => {
          this.editingProfil = false;
          this.loadMonProfil();
        },
        error: (error) => console.error('Erreur mise à jour profil:', error)
      });
    }
  }

  // Utilitaires
  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  get filteredTaches(): Tache[] {
    if (this.tacheFilter === 'TOUS') return this.mesTaches;
    return this.mesTaches.filter(tache => tache.etat === this.tacheFilter);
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

  getClasseUrgence(tache: Tache): string {
    if (tache.etat === 'TERMINE') {
      return 'bg-green-50 border-green-200';
    }

    const joursRestants = this.getJoursRestants(tache.dateLimite);
    if (joursRestants < 0) {
      return 'bg-red-50 border-red-200'; // En retard
    } else if (joursRestants <= 2) {
      return 'bg-orange-50 border-orange-200'; // Urgent
    } else {
      return 'bg-blue-50 border-blue-200'; // Normal
    }
  }

  getTextUrgence(tache: Tache): string {
    if (tache.etat === 'TERMINE') {
      return 'text-green-700';
    }

    const joursRestants = this.getJoursRestants(tache.dateLimite);
    if (joursRestants < 0) {
      return 'text-red-700';
    } else if (joursRestants <= 2) {
      return 'text-orange-700';
    } else {
      return 'text-blue-700';
    }
  }

  getStatutTexte(tache: Tache): string {
    if (tache.etat === 'TERMINE') {
      return 'Terminée';
    }

    const joursRestants = this.getJoursRestants(tache.dateLimite);
    if (joursRestants < 0) {
      return `En retard (${Math.abs(joursRestants)} jour${Math.abs(joursRestants) > 1 ? 's' : ''})`;
    } else if (joursRestants === 0) {
      return 'À faire aujourd\'hui';
    } else if (joursRestants <= 2) {
      return `${joursRestants} jour${joursRestants > 1 ? 's' : ''} restant${joursRestants > 1 ? 's' : ''}`;
    } else {
      return `${joursRestants} jours restants`;
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
