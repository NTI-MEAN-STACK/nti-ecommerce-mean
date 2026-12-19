import { Component, input, output } from '@angular/core';
import { IProduct } from '../../../models/api-response';
import { Card } from '../card/card';

@Component({
  selector: 'app-admin-card',
  imports: [Card],
  templateUrl: './admin-card.html',
  styleUrl: './admin-card.css',
})
export class AdminCard {
  readonly product = input.required<IProduct>();
  readonly isDeletedView = input<boolean>(false);

  readonly editClicked = output<string>();
  readonly deleteClicked = output<string>();
  readonly restoreClicked = output<string>();
  readonly hardDeleteClicked = output<string>();
}
