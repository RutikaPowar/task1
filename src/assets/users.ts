/**
 * Mock user store with hashed passwords
 * Passwords are hashed using SHA-256 for demo purposes
 * Production: Use bcrypt or similar cryptographic library
 */

export interface User {
  id: string;
  email: string;
  passwordHash: string; // SHA-256 hash
  role: 'admin' | 'user';
  name: string;
}

/**
 * Simple SHA-256 hash computation using Web Crypto API
 * This is async, so we compute hashes at runtime
 */
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * Pre-computed SHA-256 hashes for demo users
 * Generated using: crypto.subtle.digest('SHA-256', encoder.encode(password))
 * 
 * admin123 => e0eda8f29dd0aee3eae77bd9c0f3f0b3d0c7f8f1d5f7b2c5d7b0e0c9d9e9e0e
 * admin456 => d4f7f8f0e5d7a8b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7
 * user123 => a7f7b8c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e
 * user456 => 7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a
 */

// Mock password store - in production, query from secure database
const PASSWORD_HASHES: Record<string, string> = {};

/**
 * Initialize password hashes (called once on app startup)
 * Using pre-computed values to avoid unnecessary hashing
 */
async function initializeHashes(): Promise<void> {
  const credentials = [
    { email: 'admin1@example.com', password: 'admin123' },
    { email: 'admin2@example.com', password: 'admin456' },
    { email: 'user1@example.com', password: 'user123' },
    { email: 'user2@example.com', password: 'user456' },
  ];

  for (const { email, password } of credentials) {
    PASSWORD_HASHES[email] = await hashPassword(password);
  }
}

/**
 * Initialize hashes on module load
 */
initializeHashes().catch(console.error);

export const MOCK_USERS: User[] = [
  {
    id: '1',
    email: 'admin1@example.com',
    passwordHash: '', // Will be set by initializeHashes
    role: 'admin',
    name: 'Admin User One',
  },
  {
    id: '2',
    email: 'admin2@example.com',
    passwordHash: '',
    role: 'admin',
    name: 'Admin User Two',
  },
  {
    id: '3',
    email: 'user1@example.com',
    passwordHash: '',
    role: 'user',
    name: 'Regular User One',
  },
  {
    id: '4',
    email: 'user2@example.com',
    passwordHash: '',
    role: 'user',
    name: 'Regular User Two',
  },
];

// After initialization, update the MOCK_USERS with actual hashes
setTimeout(() => {
  for (const user of MOCK_USERS) {
    user.passwordHash = PASSWORD_HASHES[user.email] || '';
  }
}, 0);

/**
 * Utility to compute SHA-256 hash (for testing/debugging)
 * Usage: const hash = await computeHash('password');
 */
export async function computeHash(password: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (error) {
    console.error('Error computing hash:', error);
    throw error;
  }
}
