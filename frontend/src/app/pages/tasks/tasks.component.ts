import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-tasks',
  template: `
<div class="page">
  <div class="page-header">
    <div>
      <h1>Tasks</h1>
      <p class="sub">{{filtered.length}} task(s)</p>
    </div>
    <div class="header-actions">
      <select class="filter-sel" [(ngModel)]="filterStatus" (change)="applyFilter()">
        <option value="">All Status</option>
        <option value="todo">Todo</option>
        <option value="in-progress">In Progress</option>
        <option value="done">Done</option>
      </select>
      <select class="filter-sel" [(ngModel)]="filterPriority" (change)="applyFilter()">
        <option value="">All Priority</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <button *ngIf="isAdmin" class="btn btn-primary" (click)="openCreate()">+ New Task</button>
    </div>
  </div>

  <div *ngIf="filtered.length === 0" class="empty-state">
    <div class="icon">✅</div>
    <p>No tasks found</p>
  </div>

  <div class="tasks-table card" *ngIf="filtered.length > 0">
    <table>
      <thead>
        <tr>
          <th>Title</th>
          <th>Project</th>
          <th>Assignee</th>
          <th>Priority</th>
          <th>Status</th>
          <th>Due Date</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let t of filtered">
          <td class="task-title-cell">
            <strong>{{t.title}}</strong>
            <div class="task-desc" *ngIf="t.description">{{t.description}}</div>
          </td>
          <td>{{t.project?.name || '-'}}</td>
          <td>{{t.assignee?.name || 'Unassigned'}}</td>
          <td><span class="badge" [ngClass]="'badge-' + t.priority">{{t.priority}}</span></td>
          <td>
            <select class="status-sel" [(ngModel)]="t.status" (change)="updateStatus(t)">
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </td>
          <td [class.overdue]="isOverdue(t)">
            {{t.dueDate ? (t.dueDate | date:'MMM d, y') : '-'}}
          </td>
          <td>
            <div class="row-actions">
              <button *ngIf="isAdmin" class="btn btn-ghost btn-sm" (click)="openEdit(t)">Edit</button>
              <button *ngIf="isAdmin" class="btn btn-danger btn-sm" (click)="deleteTask(t._id)">Del</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Modal -->
  <div class="modal-overlay" *ngIf="showModal" (click)="closeModal($event)">
    <div class="modal">
      <h3>{{editId ? 'Edit Task' : 'New Task'}}</h3>
      <div class="form-group">
        <label>Title *</label>
        <input [(ngModel)]="form.title" placeholder="Task title">
      </div>
      <div class="form-group">
        <label>Description</label>
        <textarea [(ngModel)]="form.description" rows="2" placeholder="Optional"></textarea>
      </div>
      <div class="form-group">
        <label>Project *</label>
        <select [(ngModel)]="form.project">
          <option value="">Select project</option>
          <option *ngFor="let p of projects" [value]="p._id">{{p.name}}</option>
        </select>
      </div>
      <div class="form-group">
        <label>Assignee</label>
        <select [(ngModel)]="form.assignee">
          <option value="">Unassigned</option>
          <option *ngFor="let u of allUsers" [value]="u._id">{{u.name}}</option>
        </select>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div class="form-group">
          <label>Priority</label>
          <select [(ngModel)]="form.priority">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div class="form-group">
          <label>Status</label>
          <select [(ngModel)]="form.status">
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Due Date</label>
        <input type="date" [(ngModel)]="form.dueDate">
      </div>
      <div *ngIf="error" class="error-msg">{{error}}</div>
      <div class="modal-actions">
        <button class="btn btn-ghost" (click)="showModal=false">Cancel</button>
        <button class="btn btn-primary" (click)="save()" [disabled]="loading">
          {{loading ? 'Saving...' : 'Save'}}
        </button>
      </div>
    </div>
  </div>
</div>
  `,
  styles: [`
.page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 28px; flex-wrap: wrap; gap: 12px; }
h1 { font-size: 28px; }
.sub { color: var(--text2); margin-top: 4px; font-size: 14px; }
.header-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.filter-sel { width: auto; padding: 8px 12px; font-size: 13px; }
.tasks-table { padding: 0; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th { padding: 12px 16px; text-align: left; font-size: 11px; color: var(--text2); text-transform: uppercase; letter-spacing: .5px; border-bottom: 1px solid var(--border); }
td { padding: 12px 16px; font-size: 13px; border-bottom: 1px solid var(--border); vertical-align: middle; }
tr:last-child td { border-bottom: none; }
tr:hover td { background: rgba(255,255,255,.02); }
.task-title-cell strong { display: block; }
.task-desc { font-size: 11px; color: var(--text2); margin-top: 2px; }
.status-sel { width: auto; padding: 4px 8px; font-size: 12px; }
.row-actions { display: flex; gap: 6px; }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; }
  `]
})
export class TasksComponent implements OnInit {
  tasks: any[] = [];
  filtered: any[] = [];
  projects: any[] = [];
  allUsers: any[] = [];
  showModal = false;
  editId: string | null = null;
  loading = false;
  error = '';
  filterStatus = '';
  filterPriority = '';
  form = { title: '', description: '', project: '', assignee: '', priority: 'medium', status: 'todo', dueDate: '' };

  constructor(private api: ApiService, private auth: AuthService) {}
  get isAdmin() { return this.auth.isAdmin(); }

  ngOnInit() {
    this.api.getTasks().subscribe(t => { this.tasks = t; this.applyFilter(); });
    this.api.getProjects().subscribe(p => this.projects = p);
    this.api.getUsers().subscribe(u => this.allUsers = u);
  }

  applyFilter() {
    this.filtered = this.tasks.filter(t =>
      (!this.filterStatus || t.status === this.filterStatus) &&
      (!this.filterPriority || t.priority === this.filterPriority)
    );
  }

  openCreate() {
    this.editId = null;
    this.form = { title: '', description: '', project: '', assignee: '', priority: 'medium', status: 'todo', dueDate: '' };
    this.error = '';
    this.showModal = true;
  }

  openEdit(t: any) {
    this.editId = t._id;
    this.form = {
      title: t.title, description: t.description,
      project: t.project?._id || t.project,
      assignee: t.assignee?._id || '',
      priority: t.priority, status: t.status,
      dueDate: t.dueDate ? t.dueDate.split('T')[0] : ''
    };
    this.error = '';
    this.showModal = true;
  }

  updateStatus(task: any) {
    this.api.updateTask(task._id, { status: task.status }).subscribe();
  }

  save() {
    if (!this.form.title || !this.form.project) { this.error = 'Title and project are required'; return; }
    this.loading = true;
    const payload = { ...this.form, assignee: this.form.assignee || null, dueDate: this.form.dueDate || null };
    const obs = this.editId ? this.api.updateTask(this.editId, payload) : this.api.createTask(payload);
    obs.subscribe({
      next: (t) => {
        if (this.editId) {
          const i = this.tasks.findIndex(x => x._id === this.editId);
          this.tasks[i] = t;
        } else {
          this.tasks.unshift(t);
        }
        this.applyFilter();
        this.showModal = false;
        this.loading = false;
      },
      error: (e) => { this.error = e.error?.message || 'Error'; this.loading = false; }
    });
  }

  deleteTask(id: string) {
    if (!confirm('Delete this task?')) return;
    this.api.deleteTask(id).subscribe(() => {
      this.tasks = this.tasks.filter(t => t._id !== id);
      this.applyFilter();
    });
  }

  isOverdue(t: any) {
    return t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done';
  }

  closeModal(e: MouseEvent) {
    if ((e.target as HTMLElement).classList.contains('modal-overlay')) this.showModal = false;
  }
}
