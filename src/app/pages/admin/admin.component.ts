import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-container">
      <nav class="navbar">
        <h2>Admin Dashboard</h2>
        <div class="nav-right">
          <span *ngIf="authService.currentUser() as user" class="user-info">
            Welcome, {{ user.name }} ({{ user.role }})
          </span>
          <button (click)="logout()" class="btn-logout">Logout</button>
        </div>
      </nav>

      <div class="admin-content">
        <h1>Admin Panel</h1>
        <p>This page is only accessible to users with the <strong>admin</strong> role.</p>
        
        <div class="admin-info">
          <h3>Current User Information:</h3>
          <div *ngIf="authService.currentUser() as user" class="user-details">
            <p><strong>Name:</strong> {{ user.name }}</p>
            <p><strong>Email:</strong> {{ user.email }}</p>
            <p><strong>Role:</strong> {{ user.role }}</p>
            <p><strong>Authenticated:</strong> {{ authService.isAuthenticated() ? 'Yes' : 'No' }}</p>
          </div>
        </div>

        <div class="admin-actions">
          <h3>Admin Actions:</h3>
          <ul>
            <li>Manage users</li>
            <li>View system logs</li>
            <li>Configure settings</li>
            <li>Generate reports</li>
          </ul>
        </div>

        <button (click)="goToShop()" class="btn-secondary">Visit Shop →</button>
      </div>
    </div>
  `,
  styles: `
    .admin-container {
      min-height: 100vh;
      background: #f5f5f5;
    }

    .navbar {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px 40px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .navbar h2 {
      margin: 0;
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .user-info {
      font-size: 14px;
      opacity: 0.9;
    }

    .btn-logout {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 2px solid white;
      padding: 8px 16px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
    }

    .btn-logout:hover {
      background: white;
      color: #667eea;
    }

    .admin-content {
      max-width: 900px;
      margin: 40px auto;
      padding: 0 20px;
    }

    h1 {
      color: #333;
      margin-bottom: 10px;
    }

    p {
      color: #666;
      margin-bottom: 20px;
    }

    .admin-info,
    .admin-actions {
      background: white;
      padding: 30px;
      border-radius: 8px;
      margin-bottom: 30px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .admin-info h3,
    .admin-actions h3 {
      color: #333;
      margin-top: 0;
    }

    .user-details {
      background: #f9f9f9;
      padding: 20px;
      border-radius: 4px;
      border-left: 4px solid #667eea;
    }

    .user-details p {
      margin: 10px 0;
      color: #555;
    }

    .admin-actions ul {
      list-style: none;
      padding: 0;
    }

    .admin-actions li {
      padding: 12px 0;
      border-bottom: 1px solid #eee;
      color: #555;
    }

    .admin-actions li:before {
      content: '✓ ';
      color: #667eea;
      font-weight: bold;
      margin-right: 10px;
    }

    .admin-actions li:last-child {
      border-bottom: none;
    }

    .btn-secondary {
      background: white;
      color: #667eea;
      border: 2px solid #667eea;
      padding: 12px 24px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
    }

    .btn-secondary:hover {
      background: #667eea;
      color: white;
    }
  `,
})
export class AdminComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  logout(): void {
    this.authService.logout();
  }

  goToShop(): void {
    this.router.navigate(['/shop']);
  }
}
