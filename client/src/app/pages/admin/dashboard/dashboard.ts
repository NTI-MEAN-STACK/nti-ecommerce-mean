import { CurrencyPipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, CurrencyPipe, DecimalPipe, TitleCasePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  readonly productService = inject(ProductService);

  readonly totalCategories = computed(
    () => this.productService.stats.value()?.results ?? 0
  );

  readonly totalProducts = computed(() => {
    const stats = this.productService.stats.value()?.data.stats ?? [];
    return stats.reduce((sum, item) => sum + item.count, 0);
  });
}
