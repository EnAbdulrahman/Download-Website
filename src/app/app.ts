import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly appRepository = 'https://github.com/Eng-FaresTahseen/Forma';
  protected readonly backendRepository = 'https://github.com/Eng-FaresTahseen/Forma_Backend';
  protected readonly releasePage = `${this.appRepository}/releases/latest`;
  protected readonly currentYear = new Date().getFullYear();
}
