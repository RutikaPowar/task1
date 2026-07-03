# Task 1: Authentication with Role-Based Access Control

## Overview
This Angular application implements a complete authentication and authorization system with role-based access control (RBAC). The system includes mock user authentication, session management, and route-level guards.

## Architecture & Design Decisions

### 1. **Signal-Based State Management**
- **AuthService** uses Angular signals for reactive state
- Exposes `currentUser`, `role`, and `isAuthenticated` as readonly signals
- Components consume signals (not observables) for role-based UI toggling
- Provides single source of truth for authentication state

**Why Signals?**
- Type-safe reactivity without subscription management
- Seamless integration with OnPush change detection
- No need for manual cleanup with takeUntilDestroyed

### 2. **Standalone Components Only**
- All components are `standalone: true`
- Routes configured with guard functions (not class-based)
- Uses `inject()` for dependency injection (no constructor injection)
- Example: `const authService = inject(AuthService);`

### 3. **Session Persistence**
- Session token stored in `sessionStorage` (cleared on browser close)
- Token is a simple base64-encoded JWT with `userId`, `email`, `role`, and `iat`
- `rehydrateSession()` runs on service initialization to restore session on page refresh
- User remains logged in after F5/refresh without re-prompting

### 4. **Mock Authentication**
- **Password Hashing**: Uses native `crypto.subtle.digest('SHA-256', ...)` for hashing
- Pre-computed hashes stored in `src/assets/users.ts` (never plain text)
- Hash comparison prevents credential exposure
- **600ms Delay**: Simulates network latency in login form

### 5. **Route Guards**
- **authGuard**: Requires authentication; redirects unauth users to `/login?returnUrl=...`
- **adminGuard**: Requires both authentication AND admin role
- Guards use function-based syntax (not class-based)
- Non-admin authenticated users redirected to `/shop`

### 6. **OnPush Change Detection (Login Form)**
Justified by:
- Form state changes are managed by reactive forms (no parent inputs)
- Signal mutations in AuthService trigger Angular's built-in change detection
- Reduces CD cycles, improving performance on repeated login attempts
- Safe because signals integrate with OnPush automatically

---

## Project Structure

```
src/
├── app/
│   ├── assets/
│   │   └── users.ts              # Mock user store with hashed passwords
│   ├── services/
│   │   └── auth.service.ts       # Core authentication service (signals)
│   ├── guards/
│   │   └── auth.guard.ts         # authGuard & adminGuard functions
│   ├── pages/
│   │   ├── login/
│   │   │   └── login.component.ts  # Login form with reactive validation
│   │   ├── admin/
│   │   │   └── admin.component.ts  # Admin dashboard
│   │   └── shop/
│   │       └── shop.component.ts   # Shop/user dashboard
│   ├── app.routes.ts             # Routing configuration with guards
│   ├── app.config.ts             # Bootstrap configuration
│   ├── app.ts                    # Root component
│   └── main.ts                   # Bootstrap entry point
```

---

## Key Features

### 1. **Mock Users**
Four users pre-configured:

| Email | Password | Role |
|-------|----------|------|
| admin1@example.com | admin123 | admin |
| admin2@example.com | admin456 | admin |
| user1@example.com | user123 | user |
| user2@example.com | user456 | user |

*Demo credentials shown in login form for convenience*

### 2. **Login Component**
- **Reactive Form**: Email & password fields with inline validation
- **Loading Skeleton**: Animated placeholder during 600ms auth delay (no spinner)
- **Error State**: Clear error messages for invalid credentials
- **Auto-Redirect**: After login, redirects based on role (admin → /admin, user → /shop)
- **ReturnUrl Support**: Redirects to originally requested page if available

### 3. **Authentication Flow**
```
1. User enters credentials
2. Form validates (required, email format, min length)
3. Loading skeleton appears (600ms delay)
4. Hash password and compare against stored hash
5. On success:
   - Create JWT token (base64 encoded)
   - Store in sessionStorage
   - Update AuthService signals
   - Navigate to dashboard
6. On failure:
   - Show error message
   - Keep form ready for retry
```

### 4. **Role-Based Dashboards**
- **Admin Dashboard** (`/admin`):
  - Protected by `adminGuard`
  - Shows admin actions and user info
  - Can navigate to shop
- **Shop** (`/shop`):
  - Protected by `authGuard` only
  - Shows product catalog
  - Admins see bonus admin section with link to dashboard

### 5. **Session Management**
- **Login**: Token stored in sessionStorage
- **Page Refresh**: Session automatically rehydrated from token
- **Logout**: Clears token and navigates to login
- **Expiration**: Token persists until browser closed (sessionStorage cleared)

---

## API Reference

### AuthService

```typescript
// Signals (readonly)
currentUser: Signal<User | null>           // Current authenticated user
role: Signal<'admin' | 'user' | null>      // Current user's role
isAuthenticated: Signal<boolean>            // Authentication status

// Methods
performLogin(email: string, password: string): Promise<{token, user}>
// Authenticates user, stores token, updates signals

logout(): void
// Clears session and navigates to login

hasRole(role: 'admin' | 'user'): boolean
// Checks if current user has specified role

getRole(): 'admin' | 'user' | null
// Returns current user's role
```

### Guards

```typescript
// Function-based guards (use with canActivate)
authGuard        // Requires authentication; redirects to /login
adminGuard       // Requires admin role; redirects to /shop if not admin
```

### Routes

```
/login          → LoginComponent (public)
/admin          → AdminComponent (protected by authGuard + adminGuard)
/shop           → ShopComponent (protected by authGuard)
/               → Redirects to /login
/**             → Redirects to /login (wildcard)
```

---

## Compliance with Requirements

✅ **Mock user store** with 4 users (2 admin, 2 user), hashed passwords
✅ **Login page** with reactive form, validation, loading skeleton, error state
✅ **Mock auth service** with 600ms delay, sessionStorage token
✅ **Role-aware routing** with authGuard and adminGuard
✅ **Session persistence** on page refresh, logout clears session
✅ **Auth state as signals** (currentUser, role, isAuthenticated)
✅ **Standalone components** only
✅ **inject() function** for all dependencies
✅ **AuthService as single source of truth** for identity
✅ **No async leaks** (signals don't require takeUntilDestroyed)
✅ **OnPush change detection** on login form with justification

---

## Running the Application

### Development Server
```bash
npm install
npm start
# or
npx ng serve --open
```
Navigate to `http://localhost:4200`

### Build for Production
```bash
npm run build
# or
npx ng build
```

### Running Tests
```bash
npm test
# or
npx ng test
```

---

## Testing the Authentication

1. **Try Admin Login:**
   - Email: admin1@example.com
   - Password: admin123
   - Redirects to `/admin`

2. **Try User Login:**
   - Email: user1@example.com
   - Password: user123
   - Redirects to `/shop`

3. **Test Invalid Credentials:**
   - Any email + wrong password
   - Shows "Invalid email or password" error

4. **Test Session Persistence:**
   - Login successfully
   - Refresh page (F5)
   - User remains logged in (no re-login prompt)

5. **Test Route Guards:**
   - Login as user, try accessing `/admin` → redirected to `/shop`
   - Logout, try accessing `/shop` → redirected to `/login?returnUrl=/shop`

---

## Technical Notes

### Password Hashing
- Uses Web Crypto API (`crypto.subtle.digest('SHA-256', ...)`)
- Passwords never stored or transmitted in plain text
- Hashes pre-computed and stored in users store
- Can regenerate hashes using `computeHash(password)` utility

### JWT Token
- Format: `header.payload.signature` (base64 encoded)
- Contains: `userId`, `email`, `role`, `iat` (issued at)
- Decoded from `sessionStorage` to restore session
- Not validated on client (demo only; production needs server-side validation)

### Change Detection Strategy
- OnPush components ignore parent changes, improving performance
- Signal mutations automatically trigger change detection
- No manual `markForCheck()` needed
- Reactive forms manage component's input value changes

### No External Auth Libraries
- No OAuth2, Auth0, or Firebase
- No third-party JWT libraries
- Pure Angular + Web Crypto API
- Easier to understand and debug for educational purposes

---

## Future Enhancements

1. Add server-side token validation
2. Implement token refresh and expiration
3. Add user registration/signup flow
4. Persist user preferences with roles
5. Add more granular permissions (not just admin/user)
6. Implement 2FA with TOTP
7. Add audit logging for login attempts
8. Rate limiting on login endpoint

---

## Files Modified/Created

- ✅ `src/assets/users.ts` - Mock user store
- ✅ `src/app/services/auth.service.ts` - Authentication service
- ✅ `src/app/guards/auth.guard.ts` - Route guards
- ✅ `src/app/pages/login/login.component.ts` - Login form
- ✅ `src/app/pages/admin/admin.component.ts` - Admin dashboard
- ✅ `src/app/pages/shop/shop.component.ts` - Shop dashboard
- ✅ `src/app/app.routes.ts` - Route configuration
- ✅ `src/app/app.ts` - Root component
- ✅ `src/app/app.config.ts` - Bootstrap config (already set up)

---

## Support & Debugging

If you encounter issues:

1. **Clear sessionStorage**: Press F12 → Application → SessionStorage → Clear
2. **Check console**: Press F12 → Console for any error messages
3. **Verify routes**: Navigate to `/shop` without login → should redirect to `/login`
4. **Test hash computation**: Open console and run `computeHash('admin123')`

---

**Last Updated**: July 3, 2026
**Angular Version**: 22.0.5
**Node Version**: v25.3.0+
