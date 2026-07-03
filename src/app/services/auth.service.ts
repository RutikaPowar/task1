import {
  Injectable,
  signal,
  computed,
  inject,
  DestroyRef,
} from '@angular/core';
import { Router } from '@angular/router';
import { MOCK_USERS, computeHash } from '../../assets/users';

export interface DecodedToken {
  userId: string;
  email: string;
  role: 'admin' | 'user';
  iat: number;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  // Signal to store the current user
  private currentUserSignal = signal<{
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'user';
  } | null>(null);

  // Computed signal for role
  role = computed(
    () => this.currentUserSignal()?.role || null
  ) as any;

  // Computed signal for authentication status
  isAuthenticated = computed(() => this.currentUserSignal() !== null);

  // Public signal for current user
  currentUser = this.currentUserSignal.asReadonly();

  constructor() {
    this.rehydrateSession();
  }

  /**
   * Rehydrate session from sessionStorage on app initialization.
   * This ensures the user remains logged in on page refresh.
   */
  private rehydrateSession(): void {
    const token = sessionStorage.getItem('auth_token');
    if (token) {
      try {
        const decoded = this.decodeToken(token);
        if (decoded) {
          // Update user signal from decoded token
          const user = MOCK_USERS.find((u: any) => u.id === decoded.userId);
          if (user) {
            this.currentUserSignal.set({
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
            });
          }
        }
      } catch (error) {
        console.error('Failed to rehydrate session:', error);
        sessionStorage.removeItem('auth_token');
      }
    }
  }

  /**
   * Performs the actual authentication logic
   * Called internally after the delay observable completes
   */
  async performLogin(
    email: string,
    password: string
  ): Promise<{ token: string; user: any }> {
    // Compute the hash of the provided password
    const passwordHash = await computeHash(password);

    // Find user by email
    const user = MOCK_USERS.find((u: any) => u.email === email);

    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Compare password hashes
    if (user.passwordHash !== passwordHash) {
      throw new Error('Invalid email or password');
    }

    // Create mock JWT token (base64-encoded JSON payload)
    const token = this.createToken(user.id, user.email, user.role);

    // Store token in sessionStorage
    sessionStorage.setItem('auth_token', token);

    // Update user signal
    this.currentUserSignal.set({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return { token, user };
  }

  /**
   * Create a simple JWT-like token
   * Format: base64(header.payload.signature)
   * Note: This is for demo purposes only - use a real JWT library in production
   */
  private createToken(userId: string, email: string, role: string): string {
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload: DecodedToken = {
      userId,
      email,
      role: role as 'admin' | 'user',
      iat: Math.floor(Date.now() / 1000),
    };
    const signature = 'mock_signature';

    // Simple base64 encoding for demo
    const token = [
      btoa(JSON.stringify(header)),
      btoa(JSON.stringify(payload)),
      btoa(signature),
    ].join('.');

    return token;
  }

  /**
   * Decode JWT token and extract payload
   * @param token JWT token
   * @returns Decoded payload or null if invalid
   */
  private decodeToken(token: string): DecodedToken | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }
      const decoded = JSON.parse(atob(parts[1]));
      return decoded as DecodedToken;
    } catch (error) {
      console.error('Token decode error:', error);
      return null;
    }
  }

  /**
   * Logout the user and clear session
   */
  logout(): void {
    sessionStorage.removeItem('auth_token');
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  /**
   * Check if user has a specific role
   * @param role Role to check
   * @returns True if current user has the specified role
   */
  hasRole(role: 'admin' | 'user'): boolean {
    return this.role() === role;
  }

  /**
   * Get the current role
   * @returns Current user role or null
   */
  getRole(): 'admin' | 'user' | null {
    return this.role();
  }
}
