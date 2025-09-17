// src/app/components/admin-dashboard/admin-dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import {CreateUser, User} from "../models/user";
import {CreateDepartement, Departement} from "../models/departement";
import {Tache} from "../models/tache";
import {AuthService} from "../services/auth.service";
import {UserService} from "../services/user.service";
import {DepartementService} from "../services/departement.service";
import {TacheService} from "../services/tache.service";
import {CurrencyPipe, DatePipe, NgForOf, NgIf} from "@angular/common";
import {FormsModule} from "@angular/forms";

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  standalone: true,
  imports: [
    NgIf,
    NgForOf,
    CurrencyPipe,
    FormsModule,
    DatePipe
  ],
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  currentUser: any;
  activeTab = 'overview';

  // Données
  users: User[] = [];
  departements: Departement[] = [];
  taches: Tache[] = [];
  managers: User[] = [];

  // Modals et formulaires
  showUserModal = false;
  showDepartementModal = false;
  editingUser: User | null = null;
  editingDepartement: Departement | null = null;

  // Messages d'erreur
  departementErrorMessage = '';
  userErrorMessage = '';

  // Filtres
  userFilter = '';
  tacheFilter = 'TOUS';

  // Statistiques
  stats = {
    totalUsers: 0,
    totalDepartements: 0,
    totalTaches: 0,
    tachesTerminees: 0
  };

  // Formulaires
  userForm: CreateUser = {
    login: '',
    password: '',
    nomComplet: '',
    role: 'EMPLOYE',
    poste: '',
    dateEmbauche: new Date(),
    salaire: undefined,
    departementId: undefined
  };

  departementForm: CreateDepartement = {
    nom: '',
    responsableId: null
  };

  // Pour la gestion de la date dans le template
  dateEmbaucheString: string = '';

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private departementService: DepartementService,
    private tacheService: TacheService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadData();
  }

  loadData(): void {
    this.loadUsers();
    this.loadDepartements();
    this.loadTaches();
    this.loadManagers();
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.stats.totalUsers = users.length;
      },
      error: (error) => console.error('Erreur chargement utilisateurs:', error)
    });
  }

  loadDepartements(): void {
    this.departementService.getDepartements().subscribe({
      next: (departements) => {
        this.departements = departements;
        this.stats.totalDepartements = departements.length;
      },
      error: (error) => console.error('Erreur chargement départements:', error)
    });
  }

  loadTaches(): void {
    this.tacheService.getTaches().subscribe({
      next: (taches) => {
        this.taches = taches;
        this.stats.totalTaches = taches.length;
        this.stats.tachesTerminees = taches.filter(t => t.etat === 'TERMINE').length;
      },
      error: (error) => console.error('Erreur chargement tâches:', error)
    });
  }

  loadManagers(): void {
    this.userService.getManagers().subscribe({
      next: (managers) => {
        this.managers = managers;
      },
      error: (error) => console.error('Erreur chargement managers:', error)
    });
  }

  // Validation pour vérifier si un manager est déjà responsable d'un département
  isManagerAlreadyResponsible(managerId: number | null): boolean {
    if (!managerId || managerId === 0) return false;

    // Si on est en mode édition, on exclut le département actuel de la vérification
    if (this.editingDepartement) {
      return this.departements.some(dept =>
        dept.responsableId === managerId && dept.id !== this.editingDepartement!.id
      );
    }

    // Sinon, on vérifie tous les départements
    return this.departements.some(dept => dept.responsableId === managerId);
  }

  // Méthode pour obtenir le nom du département dont un manager est responsable
  getManagerResponsibleDepartment(managerId: number | null): string {
    if (!managerId || managerId === 0) return '';
    const dept = this.departements.find(d => d.responsableId && d.responsableId === managerId);
    return dept ? dept.nom : '';
  }

  // Méthode pour gérer le changement de date
  onDateChange(dateString: string): void {
    if (dateString) {
      this.userForm.dateEmbauche = new Date(dateString);
      this.dateEmbaucheString = dateString;
    } else {
      this.userForm.dateEmbauche = new Date();
      this.dateEmbaucheString = new Date().toISOString().split('T')[0];
    }
  }
  get departementsWithoutResponsible(): Departement[] {
    return this.departements.filter(dept => !dept.responsableId || dept.responsableId === 0);
  }

  // Vérifier si le rôle sélectionné est MANAGER
  get isManagerRoleSelected(): boolean {
    return this.userForm.role === 'MANAGER';
  }

  // Gestion des utilisateurs
  openUserModal(user?: User): void {
    this.editingUser = user || null;
    this.userErrorMessage = ''; // Reset du message d'erreur

    if (user) {
      this.userForm = {
        login: user.login,
        password: '',
        nomComplet: user.nomComplet,
        role: user.role,
        poste: user.poste || '',
        dateEmbauche: user.dateEmbauche ? new Date(user.dateEmbauche) : new Date(),
        salaire: user.salaire,
        departementId: user.departementId
      };
      // Convertir la date pour l'input de type date
      if (user.dateEmbauche) {
        const date = new Date(user.dateEmbauche);
        this.dateEmbaucheString = date.toISOString().split('T')[0];
      } else {
        this.dateEmbaucheString = new Date().toISOString().split('T')[0];
      }
    } else {
      this.resetUserForm();
    }
    this.showUserModal = true;
  }

  closeUserModal(): void {
    this.showUserModal = false;
    this.editingUser = null;
    this.userErrorMessage = '';
    this.resetUserForm();
  }

  resetUserForm(): void {
    this.userForm = {
      login: '',
      password: '',
      nomComplet: '',
      role: 'EMPLOYE',
      poste: '',
      dateEmbauche: new Date(),
      salaire: undefined,
      departementId: undefined
    };
    this.dateEmbaucheString = new Date().toISOString().split('T')[0];
  }

  // Validation du formulaire utilisateur
  validateUser(): boolean {
    this.userErrorMessage = '';

    // Vérifier les champs obligatoires
    if (!this.userForm.login.trim()) {
      this.userErrorMessage = 'Le login est obligatoire.';
      return false;
    }

    if (!this.editingUser && !this.userForm.password.trim()) {
      this.userErrorMessage = 'Le mot de passe est obligatoire.';
      return false;
    }

    if (!this.userForm.nomComplet.trim()) {
      this.userErrorMessage = 'Le nom complet est obligatoire.';
      return false;
    }

    if (!this.userForm.role) {
      this.userErrorMessage = 'Le rôle est obligatoire.';
      return false;
    }

    // Vérifier l'unicité du login lors de la création
    if (!this.editingUser) {
      const existingUser = this.users.find(u => u.login === this.userForm.login);
      if (existingUser) {
        this.userErrorMessage = 'Ce login existe déjà.';
        return false;
      }
    }

    return true;
  }

  saveUser(): void {
    // Valider avant de sauvegarder
    if (!this.validateUser()) {
      return;
    }

    if (this.editingUser) {
      // Mise à jour
      const updateData = {
        nomComplet: this.userForm.nomComplet,
        poste: this.userForm.poste || null,
        dateEmbauche: this.userForm.dateEmbauche,
        salaire: this.userForm.salaire || null,
        departementId: this.userForm.departementId || null
      };

      // Vérification spéciale pour les managers en mode édition
      if (this.editingUser.role === 'MANAGER' && updateData.departementId) {
        // Vérifier si le département sélectionné a déjà un responsable (autre que l'utilisateur actuel)
        const targetDepartment = this.departements.find(d => d.id === updateData.departementId);
        if (targetDepartment && targetDepartment.responsableId && targetDepartment.responsableId !== this.editingUser.id) {
          this.userErrorMessage = `Ce département a déjà un responsable.`;
          return;
        }
      }

      this.userService.updateUser(this.editingUser.id, updateData).subscribe({
        next: () => {
          this.loadUsers();
          this.loadDepartements(); // Recharger pour mettre à jour les stats
          this.loadManagers(); // Recharger la liste des managers
          this.closeUserModal();
        },
        error: (error) => {
          console.error('Erreur mise à jour utilisateur:', error);
          this.userErrorMessage = 'Erreur lors de la mise à jour de l\'utilisateur.';
        }
      });
    } else {
      // Création - nettoyer les valeurs vides
      const userData = {
        ...this.userForm,
        poste: this.userForm.poste?.trim() || null,
        salaire: this.userForm.salaire || null,
        departementId: this.userForm.departementId || null
      };

      // Vérification pour les nouveaux managers
      if (userData.role === 'MANAGER' && userData.departementId) {
        // Vérifier si le département sélectionné a déjà un responsable
        const targetDepartment = this.departements.find(d => d.id === userData.departementId);
        if (targetDepartment && targetDepartment.responsableId) {
          this.userErrorMessage = `Ce département a déjà un responsable.`;
          return;
        }
      }

      this.userService.createUser(userData).subscribe({
        next: () => {
          this.loadUsers();
          this.loadDepartements(); // Recharger pour mettre à jour les stats
          this.loadManagers(); // Recharger la liste des managers
          this.closeUserModal();
        },
        error: (error) => {
          console.error('Erreur création utilisateur:', error);
          this.userErrorMessage = 'Erreur lors de la création de l\'utilisateur.';
        }
      });
    }
  }

  deleteUser(user: User): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.nomComplet} ?`)) {
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.loadUsers();
          this.loadDepartements(); // Recharger pour mettre à jour les stats
          this.loadManagers(); // Recharger la liste des managers
        },
        error: (error) => console.error('Erreur suppression utilisateur:', error)
      });
    }
  }

  // Gestion des départements
  openDepartementModal(departement?: Departement): void {
    this.editingDepartement = departement || null;
    this.departementErrorMessage = ''; // Reset du message d'erreur

    if (departement) {
      this.departementForm = {
        nom: departement.nom,
        responsableId: departement.responsableId || null
      };
    } else {
      this.resetDepartementForm();
    }
    this.showDepartementModal = true;
  }

  closeDepartementModal(): void {
    this.showDepartementModal = false;
    this.editingDepartement = null;
    this.departementErrorMessage = '';
    this.resetDepartementForm();
  }

  resetDepartementForm(): void {
    this.departementForm = {
      nom: '',
      responsableId: null
    };
  }

  // Validation avant sauvegarde du département
  validateDepartement(): boolean {
    this.departementErrorMessage = '';

    // Vérifier que le nom est rempli
    if (!this.departementForm.nom.trim()) {
      this.departementErrorMessage = 'Le nom du département est obligatoire.';
      return false;
    }

    // Vérifier si le manager est déjà responsable d'un autre département (seulement si un responsable est sélectionné)
    if (this.departementForm.responsableId && this.isManagerAlreadyResponsible(this.departementForm.responsableId)) {
      const managerName = this.managers.find(m => m.id === this.departementForm.responsableId)?.nomComplet;
      const departmentName = this.getManagerResponsibleDepartment(this.departementForm.responsableId);
      this.departementErrorMessage = `${managerName} est déjà responsable du département "${departmentName}".`;
      return false;
    }

    return true;
  }

  saveDepartement(): void {
    // Valider avant de sauvegarder
    if (!this.validateDepartement()) {
      return;
    }

    console.log('Données département à sauvegarder:', this.departementForm); // Debug

    if (this.editingDepartement) {
      // Mise à jour
      this.departementService.updateDepartement(this.editingDepartement.id, this.departementForm).subscribe({
        next: () => {
          this.loadDepartements();
          this.closeDepartementModal();
        },
        error: (error) => {
          console.error('Erreur mise à jour département:', error);
          this.departementErrorMessage = 'Erreur lors de la mise à jour du département.';
        }
      });
    } else {
      // Création
      this.departementService.createDepartement(this.departementForm).subscribe({
        next: () => {
          this.loadDepartements();
          this.closeDepartementModal();
        },
        error: (error) => {
          console.error('Erreur création département:', error);
          this.departementErrorMessage = 'Erreur lors de la création du département.';
        }
      });
    }
  }

  deleteDepartement(departement: Departement): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le département ${departement.nom} ?`)) {
      this.departementService.deleteDepartement(departement.id).subscribe({
        next: () => {
          this.loadDepartements();
        },
        error: (error) => console.error('Erreur suppression département:', error)
      });
    }
  }

  // Utilitaires
  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  get filteredUsers(): User[] {
    if (!this.userFilter) return this.users;
    return this.users.filter(user =>
      user.nomComplet.toLowerCase().includes(this.userFilter.toLowerCase()) ||
      user.login.toLowerCase().includes(this.userFilter.toLowerCase()) ||
      user.role.toLowerCase().includes(this.userFilter.toLowerCase())
    );
  }

  get filteredTaches(): Tache[] {
    if (this.tacheFilter === 'TOUS') return this.taches;
    return this.taches.filter(tache => tache.etat === this.tacheFilter);
  }

  logout(): void {
    this.authService.logout();
  }
}
