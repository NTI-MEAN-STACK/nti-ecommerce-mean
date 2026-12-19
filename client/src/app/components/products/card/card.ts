import { CurrencyPipe, TitleCasePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { IProduct } from '../../../models/api-response';
import { TruncPipe } from '../../../pipes/trunc-pipe';

@Component({
  selector: 'app-card',
  imports: [CurrencyPipe, TitleCasePipe, TruncPipe],
  templateUrl: './card.html',
  styleUrl: './card.css',
})
export class Card {
  readonly product = input.required<IProduct>();

  // Deterministic rating & sale indicators
  readonly rating = computed(() => {
    const code = this.product()._id.charCodeAt(this.product()._id.length - 1) || 5;
    return (4.2 + (code % 8) * 0.1).toFixed(1);
  });

  // ~1 in 3 in-stock products carry a Sale tag so promos stand out clearly
  readonly isOnSale = computed(() => {
    const prod = this.product();
    if (prod.stock <= 0) return false;
    const hash = parseInt(prod._id.slice(-2), 16);
    return Number.isNaN(hash) ? false : hash % 3 === 0;
  });

  readonly originalPrice = computed(() =>
    Math.round((this.product().price * 1.2) / 10) * 10
  );
}
