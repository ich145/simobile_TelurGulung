import { CartItem } from './cart-item.model';

export interface Pelanggan {
    nama: string;
    noHp: string;
}

export interface Transaction {
    id: number;
    tanggal: string;
    pelanggan?: Pelanggan;
    items: CartItem[];
    total: number;
}