import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthSession } from '../../core/auth-session';
import { ReleaseApi, SyncReleaseResponse } from '../../core/release-api';
import { SiteFooter } from '../../layout/site-footer/site-footer';
import { SiteHeader } from '../../layout/site-header/site-header';

@Component({
  imports: [FormsModule, RouterLink, SiteFooter, SiteHeader],
  selector: 'app-admin-releases',
  styleUrl: './admin-releases.css',
  templateUrl: './admin-releases.html',
})
export class AdminReleases implements OnInit {
  versionCode: number | null = null;
  minimumSupportedVersionCode = 0;
  forceUpdate = false;
  sha256 = '';
  result = signal<SyncReleaseResponse | null>(null);
  errorMessage = signal<string | null>(null);
  busy = signal(false);

  constructor(
    readonly authSession: AuthSession,
    private readonly releaseApi: ReleaseApi,
    private readonly router: Router,
  ) {}

  async ngOnInit(): Promise<void> {
    await this.authSession.ensureRestored();
    if (!this.authSession.isSignedIn()) {
      await this.router.navigateByUrl('/signin');
    }
  }

  async syncRelease(): Promise<void> {
    this.errorMessage.set(null);
    this.result.set(null);

    if (
      this.versionCode === null ||
      !Number.isInteger(this.versionCode) ||
      this.versionCode < 1 ||
      !Number.isInteger(this.minimumSupportedVersionCode) ||
      this.minimumSupportedVersionCode < 0 ||
      this.minimumSupportedVersionCode > this.versionCode
    ) {
      this.errorMessage.set('Enter a valid version code and a minimum supported version no greater than it.');
      return;
    }

    const token = this.authSession.accessToken();
    if (!token || !this.authSession.isAdmin()) {
      this.errorMessage.set('Please sign in with an administrator account before syncing a release.');
      return;
    }

    this.busy.set(true);
    try {
      const request = {
        versionCode: this.versionCode,
        minimumSupportedVersionCode: this.minimumSupportedVersionCode,
        forceUpdate: this.forceUpdate,
        ...(this.sha256.trim() ? { sha256: this.sha256.trim() } : {}),
      };
      this.result.set(await this.releaseApi.syncRelease(token, request));
    } catch (error: unknown) {
      this.errorMessage.set(this.messageFor(error));
    } finally {
      this.busy.set(false);
    }
  }

  logout(): void {
    this.authSession.signOut();
    this.result.set(null);
    void this.router.navigateByUrl('/');
  }

  private messageFor(error: unknown): string {
    return error instanceof Error ? error.message : 'The request could not be completed.';
  }
}
