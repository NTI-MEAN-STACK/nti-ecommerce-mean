import { Component, inject, signal } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';
import { ProductService } from '../../../services/product-service';
import { ProductForm } from '../product-form/product-form';

@Component({
  selector: 'app-edit-modal',
  imports: [ProductForm],
  templateUrl: './edit-modal.html',
  styleUrl: './edit-modal.css',
})
export class EditModal {
  readonly activeModal = inject(NgbActiveModal);
  readonly productService = inject(ProductService);

  readonly submitting = signal<boolean>(false);

  async handleUpdate(formData: FormData): Promise<void> {
    const id = this.productService.id();
    if (!id) return;

    this.submitting.set(true);
    try {
      await this.productService.updateProduct(id, formData);
      toast.success('Product updated successfully');
      this.activeModal.close(true);
    } catch (err: unknown) {
      const message =
        (err as { error?: { message?: string } })?.error?.message ||
        'Failed to update product';
      toast.error(message);
    } finally {
      this.submitting.set(false);
    }
  }
}
