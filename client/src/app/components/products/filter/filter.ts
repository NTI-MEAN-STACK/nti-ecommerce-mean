import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-filter',
  imports: [FormsModule],
  templateUrl: './filter.html',
  styleUrl: './filter.css',
})
export class Filter {
  readonly productService = inject(ProductService);

  onCategoryChange(value: string): void {
    this.productService.category.set(value);
    this.productService.page.set(1);
  }
}
