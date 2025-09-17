// src/app/models/departement.ts
export interface Departement {
  id: number;
  nom: string;
  responsableId: number | null; // Peut être null
  nomResponsable: string | null; // Peut être null
  nombreEmployes: number;
}

export interface CreateDepartement {
  nom: string;
  responsableId: number | null; // Peut être null
}
