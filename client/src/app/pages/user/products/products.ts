import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { Card } from '../../../components/products/card/card';
import { Filter } from '../../../components/products/filter/filter';
import { Pagination } from '../../../components/products/pagination/pagination';
import { Placeholder } from '../../../components/products/placeholder/placeholder';
import { Search } from '../../../components/products/search/search';
import { Sort } from '../../../components/products/sort/sort';
import { IProduct } from '../../../models/api-response';
import { CartService } from '../../../services/cart-service';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-products',
  imports: [RouterLink, Card, Placeholder, Filter, Sort, Search, Pagination],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {
  readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);

  addToCart(product: IProduct): void {
    this.cartService.addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  }
}
