import { Injectable, computed, effect, signal } from '@angular/core';
import { IProduct } from '../models/api-response';

export interface CartItem {
  product: IProduct;
  qty: number;
}

const CART_STORAGE_KEY = 'nti_shop_cart';

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  readonly items = signal<CartItem[]>(loadInitialCart());

  readonly totalCount = computed(() =>
    this.items().reduce((sum, item) => sum + item.qty, 0)
  );

  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.product.price * item.qty, 0)
  );

  constructor() {
    effect(() => {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items()));
    });
  }

  addItem(product: IProduct, qty = 1): void {
    if (product.stock <= 0) return;

    this.items.update((list) => {
      const existing = list.find((entry) => entry.product._id === product._id);
      if (existing) {
        const nextQty = Math.min(existing.qty + qty, product.stock);
        return list.map((entry) =>
          entry.product._id === product._id ? { ...entry, qty: nextQty } : entry
        );
      }
      return [...list, { product, qty: Math.min(qty, product.stock) }];
    });
  }

  updateQty(productId: string, qty: number): void {
    if (qty <= 0) {
      this.removeItem(productId);
      return;
    }

    this.items.update((list) =>
      list.map((entry) =>
        entry.product._id === productId
          ? { ...entry, qty: Math.min(qty, entry.product.stock) }
          : entry
      )
    );
  }

  removeItem(productId: string): void {
    this.items.update((list) =>
      list.filter((entry) => entry.product._id !== productId)
    );
  }

  clear(): void {
    this.items.set([]);
  }
}
