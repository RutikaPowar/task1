import {
  Component,
  OnInit,
  inject,
  ChangeDetectionStrategy,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

/**
 * Login Component
 * 
 * Uses OnPush change detection for performance optimization.
 * Rationale: 
 * - The component only depends on:
 *   1. Form control value changes (managed by reactive forms)
 *   2. Signal mutations from AuthService (signals trigger change detection)
 * - No parent inputs or event bindings trigger change detection
 * - OnPush minimizes CD cycles, improving performance with large forms
 *   or when many login attempts are made simultaneously
 * - Safe with signals: Angular's signal system integrates with OnPush
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="login-container">
      <div class="login-card">
        <h1>Login</h1>

        <!-- Loading Skeleton (replaces form during auth call) -->
        <div *ngIf="isLoading()" class="loading-skeleton">
          <div class="skeleton-input"></div>
          <div class="skeleton-input"></div>
          <div class="skeleton-button"></div>
        </div>

        <!-- Login Form -->
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" *ngIf="!isLoading()">
          <!-- Email Field -->
          <div class="form-group">
            <label for="email">Email</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="admin1@example.com"
              class="form-control"
            />
            <!-- Inline Validation Messages -->
            <div
              *ngIf="
                email.invalid && (email.dirty || email.touched)
              "
              class="error-message"
            >
              <span *ngIf="email.errors?.['required']"
                >Email is required</span
              >
              <span *ngIf="email.errors?.['email']"
                >Please enter a valid email</span
              >
            </div>
          </div>

          <!-- Password Field -->
          <div class="form-group">
            <label for="password">Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="admin123"
              class="form-control"
            />
            <!-- Inline Validation Messages -->
            <div
              *ngIf="
                password.invalid && (password.dirty || password.touched)
              "
              class="error-message"
            >
              <span *ngIf="password.errors?.['required']"
                >Password is required</span
              >
              <span *ngIf="password.errors?.['minlength']"
                >Password must be at least 6 characters</span
              >
            </div>
          </div>

          <!-- Error State -->
          <div *ngIf="errorMessage()" class="error-state">
            {{ errorMessage() }}
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            [disabled]="loginForm.invalid"
            class="btn-submit"
          >
            Login
          </button>
        </form>

        <!-- Demo Credentials -->
        <div class="demo-creds">
          <p><strong>Demo Credentials:</strong></p>
          <ul>
            <li>Admin: admin1@example.com / admin123</li>
            <li>Admin: admin2@example.com / admin456</li>
            <li>User: user1@example.com / user123</li>
            <li>User: user2@example.com / user456</li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: `
    .login-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .login-card {
      background: white;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
      width: 100%;
      max-width: 400px;
    }

    h1 {
      text-align: center;
      margin-bottom: 30px;
      color: #333;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
      color: #333;
    }

    .form-control {
      width: 100%;
      padding: 12px;
      border: 2px solid #ddd;
      border-radius: 4px;
      font-size: 16px;
      transition: border-color 0.3s;
    }

    .form-control:focus {
      outline: none;
      border-color: #667eea;
    }

    .error-message {
      color: #e74c3c;
      font-size: 14px;
      margin-top: 6px;
    }

    .error-state {
      background-color: #ffe0e0;
      color: #c0392b;
      padding: 12px;
      border-radius: 4px;
      margin-bottom: 20px;
      text-align: center;
    }

    .btn-submit {
      width: 100%;
      padding: 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.3s;
    }

    .btn-submit:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-submit:hover:not(:disabled) {
      opacity: 0.9;
    }

    /* Loading Skeleton */
    .loading-skeleton {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .skeleton-input,
    .skeleton-button {
      background: linear-gradient(
        90deg,
        #f0f0f0 25%,
        #e0e0e0 50%,
        #f0f0f0 75%
      );
      background-size: 200% 100%;
      animation: loading 1.5s infinite;
      border-radius: 4px;
    }

    .skeleton-input {
      height: 48px;
    }

    .skeleton-button {
      height: 48px;
      margin-top: 5px;
    }

    @keyframes loading {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }

    /* Demo Credentials */
    .demo-creds {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      font-size: 12px;
      color: #666;
    }

    .demo-creds p {
      margin: 0 0 10px 0;
      font-weight: 600;
    }

    .demo-creds ul {
      margin: 0;
      padding-left: 20px;
      list-style: disc;
    }

    .demo-creds li {
      margin: 5px 0;
    }
  `,
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Signals for UI state
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  get email() {
    return this.loginForm.get('email')!;
  }

  get password() {
    return this.loginForm.get('password')!;
  }

  ngOnInit(): void {
    // If already authenticated, redirect to dashboard
    if (this.authService.isAuthenticated()) {
      const role = this.authService.getRole();
      this.redirectBasedOnRole(role);
    }
  }

  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const { email, password } = this.loginForm.value;

    try {
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 600));

      // Perform authentication
      await this.authService.performLogin(email, password);

      // Get return URL from query params or default to role-based redirect
      const returnUrl = this.route.snapshot.queryParams['returnUrl'];
      if (returnUrl) {
        this.router.navigateByUrl(returnUrl);
      } else {
        const role = this.authService.getRole();
        this.redirectBasedOnRole(role);
      }
    } catch (error: any) {
      this.errorMessage.set(error?.message || 'Login failed');
    } finally {
      this.isLoading.set(false);
    }
  }

  private redirectBasedOnRole(role: 'admin' | 'user' | null): void {
    if (role === 'admin') {
      this.router.navigate(['/admin']);
    } else if (role === 'user') {
      this.router.navigate(['/shop']);
    }
  }
}
