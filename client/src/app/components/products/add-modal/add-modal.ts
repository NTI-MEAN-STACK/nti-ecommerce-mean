import { Component, inject, signal } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';
import { ProductService } from '../../../services/product-service';
import { ProductForm } from '../product-form/product-form';

@Component({
  selector: 'app-add-modal',
  imports: [ProductForm],
  templateUrl: './add-modal.html',
  styleUrl: './add-modal.css',
})
export class AddModal {
  readonly activeModal = inject(NgbActiveModal);
  private readonly productService = inject(ProductService);

  readonly submitting = signal<boolean>(false);

  async handleCreate(formData: FormData): Promise<void> {
    this.submitting.set(true);
    try {
      await this.productService.createProduct(formData);
      toast.success('Product created successfully');
      this.activeModal.close(true);
    } catch (err: unknown) {
      const message =
        (err as { error?: { message?: string } })?.error?.message ||
        'Failed to create product';
      toast.error(message);
    } finally {
      this.submitting.set(false);
    }
  }
}
