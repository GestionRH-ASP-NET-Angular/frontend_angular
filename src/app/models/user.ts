// src/app/models/user.ts
export interface User {
  id: number;
  login: string;
  nomComplet: string;
  role: 'ADMIN' | 'MANAGER' | 'EMPLOYE';
  poste?: string | null;
  dateEmbauche?: Date;
  salaire?: number | null;
  departementId?: number | null;
  nomDepartement?: string | null;
}

export interface CreateUser {
  login: string;
  password: string;
  nomComplet: string;
  role: string;
  poste?: string | null;
  dateEmbauche?: Date;
  salaire?: number | null;
  departementId?: number | null;
}

export interface UpdateUser {
  nomComplet: string;
  poste?: string | null;
  dateEmbauche?: Date;
  salaire?: number | null;
  departementId?: number | null;
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  role: string;
  nomComplet: string;
  userId: number;
  departementId?: number | null;
}
