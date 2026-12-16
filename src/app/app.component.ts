
import { Component } from '@angular/core';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { NetworkStatusService } from './services/network-status.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {

  constructor(
    private networkStatus: NetworkStatusService,
    private router: Router
  ) {
    var tema = localStorage.getItem('app_theme') ?? 'light';

    document.body.classList.toggle(
      'dark',
      tema === 'dark'
    );

    defineCustomElements(window);
    if (!this.networkStatus.isOnline) {
      this.router.navigateByUrl('/offline');
    }

    // Ketika internet kembali tersedia
    this.networkStatus.online$.subscribe(isOnline => {

      if (isOnline && this.router.url === '/offline') {
        this.router.navigateByUrl('/home');
      }
      else if (!isOnline && this.router.url !== '/offline') {
        this.router.navigateByUrl('/offline');
      }

    });
  }

  logout() {
    alert('Logout berhasil!');
  }

}
