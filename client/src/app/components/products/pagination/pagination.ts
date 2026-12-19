import { Component, inject, input } from '@angular/core';
import { NgbPagination } from '@ng-bootstrap/ng-bootstrap';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-pagination',
  imports: [NgbPagination],
  templateUrl: './pagination.html',
  styleUrl: './pagination.css',
})
export class Pagination {
  readonly productService = inject(ProductService);
  readonly total = input.required<number>();
}
