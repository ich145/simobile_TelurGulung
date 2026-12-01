import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor() {
    var tema = localStorage.getItem('app_theme') ?? 'light';
    document.body.classList.toggle('dark', tema === 'dark');
  }

  logout() {
    alert('Logout berhasil!');
  }

  /*toggleDarkMode(event: any) {
    document.body.classList.toggle('dark', event.detail.checked);
  }*/
}
