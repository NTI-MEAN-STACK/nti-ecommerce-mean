import { CurrencyPipe, SlicePipe, TitleCasePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { Card } from '../../../components/products/card/card';
import { Placeholder } from '../../../components/products/placeholder/placeholder';
import { IProduct, ProductCategory } from '../../../models/api-response';
import { CartService } from '../../../services/cart-service';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, SlicePipe, CurrencyPipe, TitleCasePipe, Card, Placeholder],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  readonly featuredProduct = computed(
    () =>
      this.productService.spotlightProduct.value()?.data.products[0] ??
      this.productService.homeProducts.value()?.data.products[0] ??
      null
  );

  readonly categories: {
    key: ProductCategory | '';
    label: string;
    subtitle: string;
    icon: string;
  }[] = [
    { key: '', label: 'All Products', subtitle: 'Full store catalog', icon: 'bi-grid-fill' },
    { key: 'electronics', label: 'Electronics', subtitle: 'Audio, gadgets & tech', icon: 'bi-laptop' },
    { key: 'clothes', label: 'Fashion', subtitle: 'Apparel & essentials', icon: 'bi-bag-heart' },
    { key: 'sports', label: 'Sports', subtitle: 'Training & outdoor gear', icon: 'bi-trophy' },
  ];

  browseCategory(category: ProductCategory | ''): void {
    this.productService.resetFilters();
    this.productService.category.set(category);
  }

  addToCart(product: IProduct): void {
    this.cartService.addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  }

  buyNow(product: IProduct): void {
    this.cartService.addItem(product, 1);
    this.router.navigateByUrl('/cart');
  }
}
