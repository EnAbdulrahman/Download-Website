import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthSession } from '../../core/auth-session';
import { SiteFooter } from '../../layout/site-footer/site-footer';
import { SiteHeader } from '../../layout/site-header/site-header';

@Component({
  imports: [FormsModule, RouterLink, SiteFooter, SiteHeader],
  selector: 'app-sign-in',
  styleUrl: './sign-in.css',
  templateUrl: './sign-in.html',
})
export class SignInPage {
  email = '';
  password = '';
  errorMessage = signal<string | null>(null);
  busy = signal(false);

  constructor(
    readonly authSession: AuthSession,
    private readonly router: Router,
  ) {}

  async submit(): Promise<void> {
    this.errorMessage.set(null);
    this.busy.set(true);
    try {
      const { isAdmin } = await this.authSession.signIn(this.email.trim(), this.password);
      this.password = '';
      await this.router.navigateByUrl(isAdmin ? '/admin/releases' : '/');
    } catch (error: unknown) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'Unable to sign in right now.',
      );
    } finally {
      this.busy.set(false);
    }
  }

  signOut(): void {
    this.authSession.signOut();
    this.password = '';
    this.errorMessage.set(null);
  }
}
