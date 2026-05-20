import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { User } from '../models';

@Component({
  selector: 'app-layout',
  template: `
<div class="layout">
  <aside class="sidebar">
    <div class="logo">
      <span class="logo-icon">⚡</span>
      <span class="logo-text">TaskFlow</span>
    </div>
    <nav>
      <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
        <span class="nav-icon">📊</span><span>Dashboard</span>
      </a>
      <a routerLink="/projects" routerLinkActive="active" class="nav-item">
        <span class="nav-icon">📁</span><span>Projects</span>
      </a>
      <a routerLink="/tasks" routerLinkActive="active" class="nav-item">
        <span class="nav-icon">✅</span><span>Tasks</span>
      </a>
      <a *ngIf="user?.role === 'admin'" routerLink="/users" routerLinkActive="active" class="nav-item">
        <span class="nav-icon">👥</span><span>Users</span>
      </a>
    </nav>
    <div class="sidebar-footer">
      <div class="user-info">
        <div class="avatar">{{user?.name?.charAt(0)?.toUpperCase()}}</div>
        <div>
          <div class="user-name">{{user?.name}}</div>
          <span class="badge" [ngClass]="'badge-' + user?.role">{{user?.role}}</span>
        </div>
      </div>
      <button class="btn btn-ghost btn-sm" (click)="logout()">Sign out</button>
    </div>
  </aside>
  <main class="main-content">
    <router-outlet></router-outlet>
  </main>
</div>
  `,
  styles: [`
.layout { display: flex; height: 100vh; overflow: hidden; }
.sidebar {
  width: 240px; background: var(--surface); border-right: 1px solid var(--border);
  display: flex; flex-direction: column; padding: 20px 16px; flex-shrink: 0;
}
.logo { display: flex; align-items: center; gap: 10px; padding: 8px 8px 24px; }
.logo-icon { font-size: 24px; }
.logo-text { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px; color: var(--text); }
nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
.nav-item {
  display: flex; align-items: center; gap: 12px; padding: 10px 12px;
  border-radius: 8px; color: var(--text2); font-size: 14px; font-weight: 500;
  transition: all .15s; text-decoration: none;
}
.nav-item:hover { background: var(--surface2); color: var(--text); }
.nav-item.active { background: rgba(108,99,255,.15); color: var(--accent); }
.nav-icon { font-size: 16px; width: 20px; }
.sidebar-footer { border-top: 1px solid var(--border); padding-top: 16px; display: flex; flex-direction: column; gap: 12px; }
.user-info { display: flex; align-items: center; gap: 10px; }
.avatar {
  width: 36px; height: 36px; border-radius: 50%; background: var(--accent);
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 14px; color: #fff; flex-shrink: 0;
}
.user-name { font-size: 13px; font-weight: 500; margin-bottom: 2px; }
.main-content { flex: 1; overflow-y: auto; padding: 32px; }
  `]
})
export class LayoutComponent implements OnInit {
  user: User | null = null;
  constructor(private auth: AuthService, private router: Router) {}
  ngOnInit() { this.auth.currentUser$.subscribe(u => this.user = u); }
  logout() { this.auth.logout(); this.router.navigate(['/login']); }
}
