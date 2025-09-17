import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {CreateDepartement, Departement} from "../models/departement";

@Injectable({
  providedIn: 'root'
})
export class DepartementService {
  private readonly API_URL = 'https://localhost:7202/api/departements';

  constructor(private http: HttpClient) {}

  getDepartements(): Observable<Departement[]> {
    return this.http.get<Departement[]>(this.API_URL);
  }

  getDepartement(id: number): Observable<Departement> {
    return this.http.get<Departement>(`${this.API_URL}/${id}`);
  }

  createDepartement(departement: CreateDepartement): Observable<Departement> {
    return this.http.post<Departement>(this.API_URL, departement);
  }

  updateDepartement(id: number, departement: CreateDepartement): Observable<void> {
    return this.http.put<void>(`${this.API_URL}/${id}`, departement);
  }

  deleteDepartement(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }
}
