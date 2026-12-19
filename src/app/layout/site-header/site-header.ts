import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthSession } from '../../core/auth-session';

@Component({
  imports: [RouterLink],
  selector: 'app-site-header',
  styleUrl: './site-header.css',
  templateUrl: './site-header.html',
})
export class SiteHeader {
  constructor(
    readonly authSession: AuthSession,
    private readonly router: Router,
  ) {}

  signOut(): void {
    this.authSession.signOut();
    if (this.router.url.startsWith('/admin')) {
      void this.router.navigateByUrl('/');
    }
  }
}
