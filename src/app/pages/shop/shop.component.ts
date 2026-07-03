import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shop-container">
      <nav class="navbar">
        <h2>Shop</h2>
        <div class="nav-right">
          <span *ngIf="authService.currentUser() as user" class="user-info">
            Hello, {{ user.name }} ({{ user.role }})
          </span>
          <button (click)="logout()" class="btn-logout">Logout</button>
        </div>
      </nav>

      <div class="shop-content">
        <h1>Welcome to the Shop</h1>
        <p>
          This page is accessible to users with the <strong>user</strong> role.
          Admins can also access this page.
        </p>

        <div class="user-section">
          <h3>Your Account:</h3>
          <div *ngIf="authService.currentUser() as user" class="user-card">
            <p><strong>Name:</strong> {{ user.name }}</p>
            <p><strong>Email:</strong> {{ user.email }}</p>
            <p><strong>Role:</strong> {{ user.role }}</p>
            <p><strong>Authenticated:</strong> {{ authService.isAuthenticated() ? 'Yes' : 'No' }}</p>
          </div>
        </div>

        <div class="products-section">
          <h3>Available Products:</h3>
          <div class="products-grid">
            <div class="product-card" *ngFor="let product of products">
              <div class="product-image">{{ product.emoji }}</div>
              <h4>{{ product.name }}</h4>
              <p class="price">\${{ product.price }}</p>
              <button (click)="addToCart(product)" class="btn-add-cart">
                Add to Cart
              </button>
            </div>
          </div>
        </div>

        <!-- Admin-only section -->
        <div *ngIf="authService.hasRole('admin')" class="admin-section">
          <h3>Admin Features:</h3>
          <button (click)="goToAdmin()" class="btn-admin">
            Go to Admin Dashboard →
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    .shop-container {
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

    .shop-content {
      max-width: 1200px;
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

    .user-section,
    .products-section,
    .admin-section {
      background: white;
      padding: 30px;
      border-radius: 8px;
      margin-bottom: 30px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    h3 {
      color: #333;
      margin-top: 0;
    }

    .user-card {
      background: #f9f9f9;
      padding: 20px;
      border-radius: 4px;
      border-left: 4px solid #667eea;
    }

    .user-card p {
      margin: 10px 0;
      color: #555;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }

    .product-card {
      background: #f9f9f9;
      border: 2px solid #eee;
      border-radius: 8px;
      padding: 20px;
      text-align: center;
      transition: all 0.3s;
    }

    .product-card:hover {
      border-color: #667eea;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
    }

    .product-image {
      font-size: 48px;
      margin-bottom: 15px;
    }

    .product-card h4 {
      color: #333;
      margin: 10px 0;
    }

    .price {
      color: #667eea;
      font-size: 18px;
      font-weight: bold;
      margin: 10px 0;
    }

    .btn-add-cart {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
      transition: opacity 0.3s;
    }

    .btn-add-cart:hover {
      opacity: 0.9;
    }

    .admin-section {
      background: #fffacd;
      border: 2px solid #ffd700;
    }

    .btn-admin {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
      transition: opacity 0.3s;
    }

    .btn-admin:hover {
      opacity: 0.9;
    }
  `,
})
export class ShopComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  products = [
    { name: 'Laptop', emoji: '💻', price: 999 },
    { name: 'Smartphone', emoji: '📱', price: 599 },
    { name: 'Headphones', emoji: '🎧', price: 199 },
    { name: 'Tablet', emoji: '📱', price: 399 },
    { name: 'Camera', emoji: '📷', price: 799 },
    { name: 'Watch', emoji: '⌚', price: 299 },
  ];

  addToCart(product: any): void {
    alert(`Added "${product.name}" to cart!`);
  }

  logout(): void {
    this.authService.logout();
  }

  goToAdmin(): void {
    this.router.navigate(['/admin']);
  }
}
