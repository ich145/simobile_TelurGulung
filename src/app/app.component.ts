
import { Component } from '@angular/core';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { NetworkStatusService } from './services/network-status.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {

  constructor(
    private networkStatus: NetworkStatusService
  ) {
    var tema = localStorage.getItem('app_theme') ?? 'light';

    document.body.classList.toggle(
      'dark',
      tema === 'dark'
    );

    defineCustomElements(window);
  }

  logout() {
    alert('Logout berhasil!');
  }

}
