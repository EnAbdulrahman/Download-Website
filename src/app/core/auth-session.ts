import { Injectable, computed, signal } from '@angular/core';
import { AuthUser, ReleaseApi } from './release-api';

const TOKEN_STORAGE_KEY = 'forma-access-token';
const USER_STORAGE_KEY = 'forma-auth-user';
const LEGACY_ADMIN_TOKEN_KEY = 'forma-admin-access-token';

@Injectable({ providedIn: 'root' })
export class AuthSession {
  readonly accessToken = signal<string | null>(null);
  readonly user = signal<AuthUser | null>(null);
  readonly isAdmin = signal<boolean>(false);
  readonly initializing = signal<boolean>(false);
  readonly isSignedIn = computed(() => this.accessToken() !== null);

  private restorePromise: Promise<void> | null = null;

  constructor(private readonly releaseApi: ReleaseApi) {
    void this.ensureRestored();
  }

  ensureRestored(): Promise<void> {
    if (this.restorePromise) {
      return this.restorePromise;
    }

    this.restorePromise = this.restoreFromStorage();
    return this.restorePromise;
  }

  async signIn(email: string, password: string): Promise<{ isAdmin: boolean }> {
    const result = await this.releaseApi.login(email, password);
    this.persistSession(result.accessToken, result.user);
    this.accessToken.set(result.accessToken);
    this.user.set(result.user);
    this.isAdmin.set(result.isAdmin);
    return { isAdmin: result.isAdmin };
  }

  signOut(): void {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
    sessionStorage.removeItem(LEGACY_ADMIN_TOKEN_KEY);
    this.accessToken.set(null);
    this.user.set(null);
    this.isAdmin.set(false);
  }

  private async restoreFromStorage(): Promise<void> {
    const token =
      sessionStorage.getItem(TOKEN_STORAGE_KEY) ?? sessionStorage.getItem(LEGACY_ADMIN_TOKEN_KEY);
    if (!token) {
      return;
    }

    const storedUser = this.readStoredUser();
    this.accessToken.set(token);
    this.user.set(storedUser);
    this.initializing.set(true);

    try {
      const status = await this.releaseApi.checkAdminStatus(token);
      if (status === 'unauthorized') {
        this.signOut();
        return;
      }

      this.isAdmin.set(status === 'admin');
      if (sessionStorage.getItem(LEGACY_ADMIN_TOKEN_KEY)) {
        this.persistSession(token, storedUser);
      }
    } catch {
      this.isAdmin.set(false);
    } finally {
      this.initializing.set(false);
    }
  }

  private persistSession(token: string, user: AuthUser | null): void {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    sessionStorage.removeItem(LEGACY_ADMIN_TOKEN_KEY);
    if (user) {
      sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(USER_STORAGE_KEY);
    }
  }

  private readStoredUser(): AuthUser | null {
    const raw = sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }
}
