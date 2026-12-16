
import { Component, OnInit } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-location',
  templateUrl: './location.page.html',
  styleUrls: ['./location.page.scss'],
  standalone: false,
})
export class LocationPage implements OnInit {

  map: any;

  constructor() { }

  ngOnInit() {
    setTimeout(() => {
      this.initializeMap();
      this.map.invalidateSize();
    }, 300);
  }

  initializeMap() {

    // Membuat peta dengan posisi tengah di antara dua cabang
    this.map = L.map('map').setView([-7.298, 112.774], 12);

    // Menampilkan Google Streets
    /*const googleStreets = L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      {
        maxZoom: 20,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3']
      }
    );

    googleStreets.addTo(this.map);*/

    const googleStreets = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }
    );
    googleStreets.addTo(this.map);


    // Membuat icon marker
    var markerIcon = L.icon({
      iconUrl: /*'https://toppng.com/uploads/preview/in-location-map-icon-navigation-symbol-ma-google-maps-marker-blue-11562916561qaf3tyejum.png'*/
      'assets/marker-icon.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
    });

    // Marker UBAYA Tenggilis
    var markerUbaya = L.marker(
      [-7.3198, 112.7681],
      { icon: markerIcon }
    );

    markerUbaya.addTo(this.map);

    markerUbaya.bindPopup(
      '<b>Cabang UBAYA Tenggilis</b><br>' +
      'Jl. Raya Kalirungkut, Surabaya<br>' +
      'Jam Operasional: 09.00–21.00',
      {
        autoPan: false
      }
    );

    // Marker Galaxy Mall
    var markerGalaxy = L.marker(
      [-7.275617, 112.780410],
      { icon: markerIcon }
    );

    markerGalaxy.addTo(this.map); // Tambahkan ini

    markerGalaxy.bindPopup(
      '<b>Cabang Galaxy Mall</b><br>' +
      'Jl. Dharmahusada Indah Timur No. 35–37, Surabaya<br>' +
      'Jam Operasional: 09.00–21.00',
      {
        autoPan: false
      }
    );
  }
}
