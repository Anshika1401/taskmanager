import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-users',
  template: `
<div class="page">
  <div class="page-header">
    <div>
      <h1>Users</h1>
      <p class="sub">{{users.length}} registered user(s)</p>
    </div>
  </div>

  <div class="card" style="padding:0;overflow:hidden">
    <table style="width:100%;border-collapse:collapse">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Role</th>
          <th>Joined</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let u of users">
          <td>
            <div style="display:flex;align-items:center;gap:10px">
              <div class="avatar">{{u.name.charAt(0).toUpperCase()}}</div>
              {{u.name}}
            </div>
          </td>
          <td style="color:var(--text2)">{{u.email}}</td>
          <td><span class="badge" [ngClass]="'badge-' + u.role">{{u.role}}</span></td>
          <td style="color:var(--text2);font-size:12px">{{u.createdAt | date:'MMM d, y'}}</td>
          <td>
            <select class="role-sel" [(ngModel)]="u.role" (change)="updateRole(u)"
              [disabled]="u._id === currentUser?._id">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
  `,
  styles: [`
.page-header { margin-bottom: 28px; }
h1 { font-size: 28px; }
.sub { color: var(--text2); margin-top: 4px; font-size: 14px; }
th { padding: 12px 16px; text-align: left; font-size: 11px; color: var(--text2); text-transform: uppercase; letter-spacing: .5px; border-bottom: 1px solid var(--border); }
td { padding: 12px 16px; font-size: 13px; border-bottom: 1px solid var(--border); }
tr:last-child td { border-bottom: none; }
.avatar {
  width: 32px; height: 32px; border-radius: 50%; background: var(--accent);
  display: inline-flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 12px; color: #fff;
}
.role-sel { width: auto; padding: 6px 10px; font-size: 12px; }
  `]
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  currentUser: any;

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    this.currentUser = this.auth.currentUser$.value;
    this.api.getUsers().subscribe(u => this.users = u);
  }

  updateRole(user: any) {
    this.api.updateUserRole(user._id, user.role).subscribe();
  }
}
