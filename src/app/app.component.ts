import { Component } from '@angular/core';
import { defineCustomElements } from '@ionic/pwa-elements/loader';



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
    defineCustomElements(window);
  }

  logout() {
    alert('Logout berhasil!');
  }

  /*toggleDarkMode(event: any) {
    document.body.classList.toggle('dark', event.detail.checked);
  }*/
}
