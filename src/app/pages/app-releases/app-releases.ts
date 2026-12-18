import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteFooter } from '../../layout/site-footer/site-footer';
import { SiteHeader } from '../../layout/site-header/site-header';
import { ReleaseApi, UpdateCheck } from '../../core/release-api';

@Component({
  imports: [RouterLink, SiteFooter, SiteHeader],
  selector: 'app-app-releases',
  styleUrl: './app-releases.css',
  templateUrl: './app-releases.html',
})
export class AppReleases implements OnInit {
  release = signal<UpdateCheck | null>(null);
  loading = signal(true);
  errorMessage = signal<string | null>(null);
  hasRelease = computed(() => this.release()?.latestVersionCode !== null && this.release()?.latestVersionCode !== undefined);

  constructor(private readonly releaseApi: ReleaseApi) {}

  ngOnInit(): void {
    void this.loadRelease();
  }

  async loadRelease(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const release = await this.releaseApi.getLatestRelease();
      if (release.downloadUrl) {
        this.releaseApi.getDownloadUrl(release.downloadUrl);
      }
      this.release.set(release);
    } catch (error: unknown) {
      this.release.set(null);
      this.errorMessage.set(error instanceof Error ? error.message : 'The release could not be loaded.');
    } finally {
      this.loading.set(false);
    }
  }

  formattedFileSize(): string {
    const bytes = this.release()?.fileSizeBytes;
    return bytes === null || bytes === undefined
      ? 'Not available'
      : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  publishedDate(): string {
    const date = this.release()?.publishedAt;
    if (!date) {
      return 'Not available';
    }

    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime()) ? 'Not available' : parsedDate.toLocaleDateString();
  }

  downloadUrl(): string | null {
    const path = this.release()?.downloadUrl;
    return path ? this.releaseApi.getDownloadUrl(path) : null;
  }
}
