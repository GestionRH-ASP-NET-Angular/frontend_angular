import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {CreateTache, Tache, UpdateTache} from "../models/tache";
import {TableauBordEmploye} from "../models/tableau-bord-employe";

@Injectable({
  providedIn: 'root'
})
export class TacheService {
  private readonly API_URL = 'https://localhost:7202/api/taches';

  constructor(private http: HttpClient) {}

  getTaches(etat?: string): Observable<Tache[]> {
    let params = new HttpParams();
    if (etat) {
      params = params.set('etat', etat);
    }
    return this.http.get<Tache[]>(this.API_URL, { params });
  }

  getTache(id: number): Observable<Tache> {
    return this.http.get<Tache>(`${this.API_URL}/${id}`);
  }

  createTache(tache: CreateTache): Observable<Tache> {
    return this.http.post<Tache>(this.API_URL, tache);
  }

  updateTache(id: number, tache: UpdateTache): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/${id}`, tache);
  }

  deleteTache(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

  marquerTacheTerminee(id: number): Observable<any> {
    return this.http.patch(`${this.API_URL}/${id}/marquer-termine`, {});
  }

  getTableauBordEmploye(): Observable<TableauBordEmploye> {
    return this.http.get<TableauBordEmploye>(`${this.API_URL}/mon-tableau-bord`);
  }
}
