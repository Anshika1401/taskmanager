import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-projects',
  template: `
<div class="page">
  <div class="page-header">
    <div>
      <h1>Projects</h1>
      <p class="sub">{{projects.length}} project(s)</p>
    </div>
    <button *ngIf="isAdmin" class="btn btn-primary" (click)="openCreate()">+ New Project</button>
  </div>

  <div *ngIf="projects.length === 0" class="empty-state">
    <div class="icon">📁</div>
    <p>No projects yet{{isAdmin ? '. Create one!' : ''}}</p>
  </div>

  <div class="projects-grid">
    <div class="project-card card" *ngFor="let p of projects">
      <div class="project-header">
        <h3>{{p.name}}</h3>
        <span class="badge" [ngClass]="'badge-' + p.status">{{p.status}}</span>
      </div>
      <p class="description">{{p.description || 'No description'}}</p>
      <div class="project-meta">
        <span class="meta-item">👤 {{p.owner?.name}}</span>
        <span class="meta-item">👥 {{p.members?.length || 0}} members</span>
      </div>
      <div class="project-actions" *ngIf="isAdmin">
        <button class="btn btn-ghost btn-sm" (click)="openEdit(p)">Edit</button>
        <button class="btn btn-danger btn-sm" (click)="deleteProject(p._id)">Delete</button>
      </div>
    </div>
  </div>

  <!-- Modal -->
  <div class="modal-overlay" *ngIf="showModal" (click)="closeModal($event)">
    <div class="modal">
      <h3>{{editId ? 'Edit Project' : 'New Project'}}</h3>
      <div class="form-group">
        <label>Name *</label>
        <input [(ngModel)]="form.name" placeholder="Project name">
      </div>
      <div class="form-group">
        <label>Description</label>
        <textarea [(ngModel)]="form.description" rows="3" placeholder="Optional description"></textarea>
      </div>
      <div class="form-group">
        <label>Status</label>
        <select [(ngModel)]="form.status">
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
      </div>
      <div class="form-group">
        <label>Members</label>
        <div class="members-list">
          <label class="member-check" *ngFor="let u of allUsers">
            <input type="checkbox" [checked]="form.members.includes(u._id)"
              (change)="toggleMember(u._id)"> {{u.name}} ({{u.email}})
          </label>
        </div>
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
.page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 28px; }
h1 { font-size: 28px; }
.sub { color: var(--text2); margin-top: 4px; font-size: 14px; }
.projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
.project-card { display: flex; flex-direction: column; gap: 10px; }
.project-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.project-header h3 { font-size: 16px; }
.description { font-size: 13px; color: var(--text2); line-height: 1.5; }
.project-meta { display: flex; gap: 16px; }
.meta-item { font-size: 12px; color: var(--text2); }
.project-actions { display: flex; gap: 8px; margin-top: 4px; }
.members-list { display: flex; flex-direction: column; gap: 8px; max-height: 160px; overflow-y: auto; padding: 8px; background: var(--surface2); border-radius: 8px; }
.member-check { display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; }
.member-check input { width: auto; }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; }
  `]
})
export class ProjectsComponent implements OnInit {
  projects: any[] = [];
  allUsers: any[] = [];
  showModal = false;
  editId: string | null = null;
  loading = false;
  error = '';
  form = { name: '', description: '', status: 'active', members: [] as string[] };

  constructor(private api: ApiService, private auth: AuthService) {}

  get isAdmin() { return this.auth.isAdmin(); }

  ngOnInit() {
    this.api.getProjects().subscribe(p => this.projects = p);
    this.api.getUsers().subscribe(u => this.allUsers = u);
  }

  openCreate() {
    this.editId = null;
    this.form = { name: '', description: '', status: 'active', members: [] };
    this.error = '';
    this.showModal = true;
  }

  openEdit(p: any) {
    this.editId = p._id;
    this.form = {
      name: p.name, description: p.description,
      status: p.status, members: p.members.map((m: any) => m._id)
    };
    this.error = '';
    this.showModal = true;
  }

  toggleMember(id: string) {
    const idx = this.form.members.indexOf(id);
    if (idx >= 0) this.form.members.splice(idx, 1);
    else this.form.members.push(id);
  }

  save() {
    if (!this.form.name) { this.error = 'Name is required'; return; }
    this.loading = true;
    const obs = this.editId
      ? this.api.updateProject(this.editId, this.form)
      : this.api.createProject(this.form);
    obs.subscribe({
      next: (p) => {
        if (this.editId) {
          const i = this.projects.findIndex(x => x._id === this.editId);
          this.projects[i] = p;
        } else {
          this.projects.unshift(p);
        }
        this.showModal = false;
        this.loading = false;
      },
      error: (e) => { this.error = e.error?.message || 'Error'; this.loading = false; }
    });
  }

  deleteProject(id: string) {
    if (!confirm('Delete this project and all its tasks?')) return;
    this.api.deleteProject(id).subscribe(() => {
      this.projects = this.projects.filter(p => p._id !== id);
    });
  }

  closeModal(e: MouseEvent) {
    if ((e.target as HTMLElement).classList.contains('modal-overlay')) this.showModal = false;
  }
}
