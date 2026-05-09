import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private getHeaders() {
    return { headers: new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` }) };
  }

  // Generic CRUD
  get(endpoint: string): Observable<any> { return this.http.get(`${this.apiUrl}/${endpoint}`, this.getHeaders()); }
  post(endpoint: string, data: any): Observable<any> { return this.http.post(`${this.apiUrl}/${endpoint}`, data, this.getHeaders()); }
  put(endpoint: string, data: any): Observable<any> { return this.http.put(`${this.apiUrl}/${endpoint}`, data, this.getHeaders()); }
  delete(endpoint: string): Observable<any> { return this.http.delete(`${this.apiUrl}/${endpoint}`, this.getHeaders()); }
}