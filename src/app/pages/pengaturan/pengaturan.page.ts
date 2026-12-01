import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-pengaturan',
  templateUrl: './pengaturan.page.html',
  styleUrls: ['./pengaturan.page.scss'],
  standalone: false,
})
export class PengaturanPage implements OnInit {
  isDark: boolean = false;

  constructor() { }

  ngOnInit() {
    this.isDark = localStorage.getItem('app_theme') === 'dark';
  }

  toggleDarkMode(event: any) {
    this.isDark = event.detail.checked;
    document.body.classList.toggle('dark', this.isDark);
    localStorage.setItem('app_theme', this.isDark ? 'dark' : 'light');
  }

}