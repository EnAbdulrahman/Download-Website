import { Component, OnInit } from '@angular/core';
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
  accessToken: string | null = null;
  result: SyncReleaseResponse | null = null;
  errorMessage: string | null = null;
  busy = false;

  constructor(private readonly releaseApi: ReleaseApi) {}

  ngOnInit(): void {
    const token = sessionStorage.getItem('forma-admin-access-token');
    if (!token) {
      return;
    }

    this.busy = true;
    this.releaseApi
      .verifyAdmin(token)
      .then(() => {
        this.accessToken = token;
      })
      .catch((error: unknown) => {
        sessionStorage.removeItem('forma-admin-access-token');
        this.errorMessage = this.messageFor(error);
      })
      .finally(() => {
        this.busy = false;
      });
  }

  async login(): Promise<void> {
    this.errorMessage = null;
    this.busy = true;
    try {
      const token = await this.releaseApi.loginAsAdmin(this.email, this.password);
      sessionStorage.setItem('forma-admin-access-token', token);
      this.accessToken = token;
      this.password = '';
    } catch (error: unknown) {
      this.errorMessage = this.messageFor(error);
    } finally {
      this.busy = false;
    }
  }

  async syncRelease(): Promise<void> {
    this.errorMessage = null;
    this.result = null;

    if (
      this.versionCode === null ||
      !Number.isInteger(this.versionCode) ||
      this.versionCode < 1 ||
      !Number.isInteger(this.minimumSupportedVersionCode) ||
      this.minimumSupportedVersionCode < 0 ||
      this.minimumSupportedVersionCode > this.versionCode
    ) {
      this.errorMessage = 'Enter a valid version code and a minimum supported version no greater than it.';
      return;
    }

    if (!this.accessToken) {
      this.errorMessage = 'Please log in again before syncing a release.';
      return;
    }

    this.busy = true;
    try {
      const request = {
        versionCode: this.versionCode,
        minimumSupportedVersionCode: this.minimumSupportedVersionCode,
        forceUpdate: this.forceUpdate,
        ...(this.sha256.trim() ? { sha256: this.sha256.trim() } : {}),
      };
      this.result = await this.releaseApi.syncRelease(this.accessToken, request);
    } catch (error: unknown) {
      this.errorMessage = this.messageFor(error);
    } finally {
      this.busy = false;
    }
  }

  logout(): void {
    sessionStorage.removeItem('forma-admin-access-token');
    this.accessToken = null;
    this.result = null;
    this.password = '';
  }

  private messageFor(error: unknown): string {
    return error instanceof Error ? error.message : 'The request could not be completed.';
  }
}
