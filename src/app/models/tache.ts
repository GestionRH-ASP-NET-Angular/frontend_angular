// src/app/models/tache.model.ts
export interface Tache {
  id: number;
  titre: string;
  description?: string;
  dateLimite: Date;
  etat: 'EN_COURS' | 'TERMINE';
  employeId: number;
  nomEmploye: string;
  departementId: number;
  nomDepartement: string;
}

export interface CreateTache {
  titre: string;
  description?: string;
  dateLimite: Date;
  employeId: number;
}

export interface UpdateTache {
  titre: string;
  description?: string;
  dateLimite: Date;
  employeId: number;
}


