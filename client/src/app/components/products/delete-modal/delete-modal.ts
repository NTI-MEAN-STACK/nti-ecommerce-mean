import { Component, inject, signal } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-delete-modal',
  imports: [],
  templateUrl: './delete-modal.html',
  styleUrl: './delete-modal.css',
})
export class DeleteModal {
  readonly activeModal = inject(NgbActiveModal);
  readonly productService = inject(ProductService);

  readonly hardMode = signal<boolean>(false);
  readonly submitting = signal<boolean>(false);

  async confirmDelete(hard: boolean): Promise<void> {
    const id = this.productService.id();
    if (!id) return;

    this.submitting.set(true);
    try {
      if (hard) {
        await this.productService.hardDeleteProduct(id);
        toast.success('Product permanently deleted');
      } else {
        await this.productService.softDeleteProduct(id);
        toast.success('Product moved to trash (soft-deleted)');
      }
      this.activeModal.close(true);
    } catch (err: unknown) {
      const message =
        (err as { error?: { message?: string } })?.error?.message ||
        'Delete operation failed';
      toast.error(message);
    } finally {
      this.submitting.set(false);
    }
  }
}
