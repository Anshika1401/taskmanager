import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  template: `
<div class="page">
  <div class="page-header">
    <div>
      <h1>Dashboard</h1>
      <p class="sub">Welcome back, {{user?.name}} 👋</p>
    </div>
  </div>

  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-icon">📁</div>
      <div class="stat-val">{{projects.length}}</div>
      <div class="stat-label">Projects</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">📋</div>
      <div class="stat-val">{{tasks.length}}</div>
      <div class="stat-label">Total Tasks</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">⏳</div>
      <div class="stat-val">{{inProgress}}</div>
      <div class="stat-label">In Progress</div>
    </div>
    <div class="stat-card accent">
      <div class="stat-icon">🚨</div>
      <div class="stat-val overdue-val">{{overdue}}</div>
      <div class="stat-label">Overdue</div>
    </div>
  </div>

  <div class="two-col">
    <div class="card">
      <h3 class="section-title">Task Status</h3>
      <div class="status-list">
        <div class="status-item">
          <span>Todo</span>
          <div class="bar-wrap">
            <div class="bar bar-todo" [style.width.%]="pct('todo')"></div>
          </div>
          <span class="count">{{count('todo')}}</span>
        </div>
        <div class="status-item">
          <span>In Progress</span>
          <div class="bar-wrap">
            <div class="bar bar-progress" [style.width.%]="pct('in-progress')"></div>
          </div>
          <span class="count">{{count('in-progress')}}</span>
        </div>
        <div class="status-item">
          <span>Done</span>
          <div class="bar-wrap">
            <div class="bar bar-done" [style.width.%]="pct('done')"></div>
          </div>
          <span class="count">{{count('done')}}</span>
        </div>
      </div>
    </div>

    <div class="card">
      <h3 class="section-title">Recent Tasks</h3>
      <div *ngIf="recentTasks.length === 0" class="empty-state">
        <div class="icon">📭</div>
        <p>No tasks yet</p>
      </div>
      <div class="task-list">
        <div class="task-item" *ngFor="let t of recentTasks">
          <div class="task-info">
            <div class="task-title">{{t.title}}</div>
            <div class="task-meta">{{t.project?.name}} · <span [class.overdue]="isOverdue(t)">{{t.dueDate ? (t.dueDate | date:'MMM d') : 'No due date'}}</span></div>
          </div>
          <span class="badge" [ngClass]="'badge-' + t.status">{{t.status}}</span>
        </div>
      </div>
    </div>
  </div>
</div>
  `,
  styles: [`
.page-header { margin-bottom: 28px; }
h1 { font-size: 28px; }
.sub { color: var(--text2); margin-top: 4px; font-size: 14px; }
.stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 24px; }
.stat-card {
  background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 20px; display: flex; flex-direction: column; gap: 6px;
}
.stat-card.accent { border-color: rgba(255,75,75,.3); }
.stat-icon { font-size: 22px; }
.stat-val { font-family: 'Syne', sans-serif; font-size: 32px; font-weight: 800; }
.stat-label { color: var(--text2); font-size: 12px; text-transform: uppercase; letter-spacing: .5px; }
.overdue-val { color: var(--danger); }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.section-title { font-size: 16px; margin-bottom: 16px; }
.status-list { display: flex; flex-direction: column; gap: 12px; }
.status-item { display: flex; align-items: center; gap: 10px; font-size: 13px; }
.status-item span:first-child { width: 70px; color: var(--text2); }
.bar-wrap { flex: 1; height: 8px; background: var(--surface2); border-radius: 4px; overflow: hidden; }
.bar { height: 100%; border-radius: 4px; transition: width .5s; }
.bar-todo { background: var(--text2); }
.bar-progress { background: var(--accent); }
.bar-done { background: var(--success); }
.count { width: 24px; text-align: right; font-size: 13px; font-weight: 600; }
.task-list { display: flex; flex-direction: column; gap: 10px; }
.task-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px; background: var(--surface2); border-radius: 8px; }
.task-title { font-size: 13px; font-weight: 500; margin-bottom: 3px; }
.task-meta { font-size: 11px; color: var(--text2); }
  `]
})
export class DashboardComponent implements OnInit {
  projects: any[] = [];
  tasks: any[] = [];
  user: any;

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    this.user = this.auth.currentUser$.value;
    this.api.getProjects().subscribe(p => this.projects = p);
    this.api.getTasks().subscribe(t => this.tasks = t);
  }

  get inProgress() { return this.tasks.filter(t => t.status === 'in-progress').length; }
  get overdue() {
    const now = new Date();
    return this.tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done').length;
  }
  get recentTasks() { return this.tasks.slice(0, 5); }

  count(status: string) { return this.tasks.filter(t => t.status === status).length; }
  pct(status: string) {
    if (!this.tasks.length) return 0;
    return Math.round((this.count(status) / this.tasks.length) * 100);
  }
  isOverdue(t: any) {
    return t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done';
  }
}
