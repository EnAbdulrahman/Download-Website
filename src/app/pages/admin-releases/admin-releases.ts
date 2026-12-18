import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SiteFooter } from '../../layout/site-footer/site-footer';
import { SiteHeader } from '../../layout/site-header/site-header';
import { ReleaseApi, SyncReleaseResponse } from '../../core/release-api';

@Component({
  imports: [FormsModule, RouterLink, SiteFooter, SiteHeader],
  selector: 'app-admin-releases',
  styleUrl: './admin-releases.css',
  templateUrl: './admin-releases.html',
})
export class AdminReleases implements OnInit {
  email = '';
  password = '';
  versionCode: number | null = null;
  minimumSupportedVersionCode = 0;
  forceUpdate = false;
  sha256 = '';
  accessToken = signal<string | null>(null);
  result = signal<SyncReleaseResponse | null>(null);
  errorMessage = signal<string | null>(null);
  busy = signal(false);

  constructor(private readonly releaseApi: ReleaseApi) {}

  ngOnInit(): void {
    const token = sessionStorage.getItem('forma-admin-access-token');
    if (!token) {
      return;
    }

    this.busy.set(true);
    this.releaseApi
      .verifyAdmin(token)
      .then(() => {
        this.accessToken.set(token);
      })
      .catch((error: unknown) => {
        sessionStorage.removeItem('forma-admin-access-token');
        this.errorMessage.set(this.messageFor(error));
      })
      .finally(() => {
        this.busy.set(false);
      });
  }

  async login(): Promise<void> {
    this.errorMessage.set(null);
    this.busy.set(true);
    try {
      const token = await this.releaseApi.loginAsAdmin(this.email, this.password);
      sessionStorage.setItem('forma-admin-access-token', token);
      this.accessToken.set(token);
      this.password = '';
    } catch (error: unknown) {
      this.errorMessage.set(this.messageFor(error));
    } finally {
      this.busy.set(false);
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

    const token = this.accessToken();
    if (!token) {
      this.errorMessage.set('Please log in again before syncing a release.');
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
    sessionStorage.removeItem('forma-admin-access-token');
    this.accessToken.set(null);
    this.result.set(null);
    this.password = '';
  }

  private messageFor(error: unknown): string {
    return error instanceof Error ? error.message : 'The request could not be completed.';
  }
}
