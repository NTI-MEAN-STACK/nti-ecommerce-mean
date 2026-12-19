import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-search',
  imports: [FormsModule],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search {
  readonly productService = inject(ProductService);

  clearSearch(): void {
    this.productService.searchInput.set('');
    this.productService.page.set(1);
  }
}
