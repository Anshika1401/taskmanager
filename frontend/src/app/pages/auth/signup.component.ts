import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  template: `
<div class="auth-page">
  <div class="auth-card">
    <div class="auth-logo">⚡ TaskFlow</div>
    <h2>Create account</h2>
    <p class="auth-sub">Start managing your projects</p>

    <div *ngIf="error" class="error-banner">{{error}}</div>

    <form (ngSubmit)="submit()">
      <div class="form-group">
        <label>Full Name</label>
        <input type="text" [(ngModel)]="form.name" name="name" placeholder="John Doe" required>
      </div>
      <div class="form-group">
        <label>Email</label>
        <input type="email" [(ngModel)]="form.email" name="email" placeholder="you@example.com" required>
      </div>
      <div class="form-group">
        <label>Password</label>
        <input type="password" [(ngModel)]="form.password" name="password" placeholder="Min 6 chars" required minlength="6">
      </div>
      <div class="form-group">
        <label>Role</label>
        <select [(ngModel)]="form.role" name="role">
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <button class="btn btn-primary" style="width:100%" type="submit" [disabled]="loading">
        {{loading ? 'Creating...' : 'Create Account'}}
      </button>
    </form>

    <p class="auth-link">Have an account? <a routerLink="/login">Sign in</a></p>
  </div>
</div>
  `,
  styles: [`
.auth-page {
  min-height: 100vh; display: flex; align-items: center; justify-content: center;
  background: radial-gradient(ellipse at 40% 60%, rgba(255,101,132,.12) 0%, transparent 60%), var(--bg);
  padding: 20px;
}
.auth-card {
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 20px; padding: 40px; width: 100%; max-width: 400px;
}
.auth-logo { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px; color: var(--accent); margin-bottom: 24px; }
h2 { font-size: 26px; margin-bottom: 4px; }
.auth-sub { color: var(--text2); margin-bottom: 28px; font-size: 14px; }
.error-banner {
  background: rgba(255,75,75,.1); border: 1px solid rgba(255,75,75,.3);
  color: var(--danger); padding: 10px 14px; border-radius: 8px;
  margin-bottom: 16px; font-size: 13px;
}
.auth-link { text-align: center; margin-top: 20px; font-size: 14px; color: var(--text2); }
  `]
})
export class SignupComponent {
  form = { name: '', email: '', password: '', role: 'member' };
  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.error = '';
    this.loading = true;
    this.auth.signup(this.form).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => { this.error = e.error?.message || 'Signup failed'; this.loading = false; }
    });
  }
}
