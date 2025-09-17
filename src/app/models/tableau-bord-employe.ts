export interface TableauBordEmploye {
  totalTaches: number;
  tachesEnCours: number;
  tachesTerminees: number;
  tachesEnRetard: number;
  prochaineDateLimite?: Date;
}
