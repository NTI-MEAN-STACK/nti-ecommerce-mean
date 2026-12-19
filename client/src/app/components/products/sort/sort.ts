import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-sort',
  imports: [FormsModule],
  templateUrl: './sort.html',
  styleUrl: './sort.css',
})
export class Sort {
  readonly productService = inject(ProductService);

  onSortChange(value: string): void {
    this.productService.sort.set(value);
    this.productService.page.set(1);
  }
}
