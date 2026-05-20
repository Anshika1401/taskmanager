import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { User, AuthResponse } from '../models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = environment.apiUrl + '/auth';
  currentUser$ = new BehaviorSubject<User | null>(this.getStoredUser());

  constructor(private http: HttpClient) {}

  signup(data: any) {
    return this.http.post<AuthResponse>(`${this.api}/signup`, data).pipe(
      tap(res => this.store(res))
    );
  }

  login(data: any) {
    return this.http.post<AuthResponse>(`${this.api}/login`, data).pipe(
      tap(res => this.store(res))
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser$.next(null);
  }

  getToken() { return localStorage.getItem('token'); }

  isAdmin() { return this.currentUser$.value?.role === 'admin'; }

  private store(res: AuthResponse) {
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
    this.currentUser$.next(res.user);
  }

  private getStoredUser(): User | null {
    const s = localStorage.getItem('user');
    return s ? JSON.parse(s) : null;
  }
}
