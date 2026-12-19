import { CurrencyPipe, TitleCasePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { CartService } from '../../../services/cart-service';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, TitleCasePipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  readonly cartService = inject(CartService);
  readonly orderConfirmed = signal<boolean>(false);
  readonly orderReference = signal<string>('');

  readonly shipping = computed(() =>
    this.cartService.subtotal() >= 2000 || this.cartService.subtotal() === 0
      ? 0
      : 60
  );

  readonly grandTotal = computed(
    () => this.cartService.subtotal() + this.shipping()
  );

  placeOrder(): void {
    if (this.cartService.items().length === 0) return;

    const ref = `NTI-${Math.floor(100000 + Math.random() * 900000)}`;
    this.orderReference.set(ref);
    this.orderConfirmed.set(true);
    this.cartService.clear();
    toast.success(`Order ${ref} confirmed!`);
  }
}
