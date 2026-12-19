import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { IProduct } from '../../../models/api-response';
import { CartService } from '../../../services/cart-service';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink, CurrencyPipe, DatePipe, TitleCasePipe],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails {
  readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  readonly qty = signal<number>(1);

  constructor() {
    effect(() => {
      this.productService.id.set(this.id());
      this.qty.set(1);
    });
  }

  incrementQty(stock: number): void {
    if (this.qty() < stock) {
      this.qty.update((q) => q + 1);
    }
  }

  decrementQty(): void {
    if (this.qty() > 1) {
      this.qty.update((q) => q - 1);
    }
  }

  addToCart(product: IProduct): void {
    this.cartService.addItem(product, this.qty());
    toast.success(`Added ${this.qty()} × ${product.name} to cart`);
  }

  buyNow(product: IProduct): void {
    this.cartService.addItem(product, this.qty());
    this.router.navigateByUrl('/cart');
  }
}
