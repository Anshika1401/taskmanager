import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;
  constructor(private http: HttpClient) {}

  // Projects
  getProjects() { return this.http.get<any[]>(`${this.base}/projects`); }
  createProject(d: any) { return this.http.post<any>(`${this.base}/projects`, d); }
  updateProject(id: string, d: any) { return this.http.put<any>(`${this.base}/projects/${id}`, d); }
  deleteProject(id: string) { return this.http.delete<any>(`${this.base}/projects/${id}`); }
  getProjectTasks(id: string) { return this.http.get<any[]>(`${this.base}/projects/${id}/tasks`); }

  // Tasks
  getTasks() { return this.http.get<any[]>(`${this.base}/tasks`); }
  createTask(d: any) { return this.http.post<any>(`${this.base}/tasks`, d); }
  updateTask(id: string, d: any) { return this.http.put<any>(`${this.base}/tasks/${id}`, d); }
  deleteTask(id: string) { return this.http.delete<any>(`${this.base}/tasks/${id}`); }

  // Users
  getUsers() { return this.http.get<any[]>(`${this.base}/users`); }
  updateUserRole(id: string, role: string) { return this.http.put<any>(`${this.base}/users/${id}/role`, { role }); }
}
