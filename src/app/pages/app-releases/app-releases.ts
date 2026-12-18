import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteFooter } from '../../layout/site-footer/site-footer';
import { SiteHeader } from '../../layout/site-header/site-header';

@Component({
  imports: [RouterLink, SiteFooter, SiteHeader],
  selector: 'app-app-releases',
  styleUrl: './app-releases.css',
  templateUrl: './app-releases.html',
})
export class AppReleases {}
