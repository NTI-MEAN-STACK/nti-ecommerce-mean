import { Component, OnDestroy, effect, input, output, signal } from '@angular/core';
import {
  FieldTree,
  FormField,
  form,
  maxLength,
  min,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { IProduct, ProductFormValue } from '../../../models/api-response';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const INITIAL_PRODUCT: ProductFormValue = {
  name: '',
  description: '',
  price: 1,
  category: 'electronics',
  stock: 0,
};

@Component({
  selector: 'app-product-form',
  imports: [FormField],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
})
export class ProductForm implements OnDestroy {
  readonly product = input<IProduct | undefined>();
  readonly submitting = input<boolean>(false);
  readonly submittedProduct = output<FormData>();

  readonly productModel = signal<ProductFormValue>({ ...INITIAL_PRODUCT });

  readonly productForm = form(this.productModel, (schema) => {
    required(schema.name, { message: 'Product name is required' });
    minLength(schema.name, 3, { message: 'Name must be at least 3 characters' });
    maxLength(schema.name, 100, { message: 'Name must be at most 100 characters' });

    required(schema.description, { message: 'Description is required' });
    minLength(schema.description, 10, {
      message: 'Description must be at least 10 characters',
    });
    maxLength(schema.description, 1000, {
      message: 'Description must be at most 1000 characters',
    });

    required(schema.price, { message: 'Price is required' });
    min(schema.price, 1, { message: 'Price must be positive' });

    required(schema.category, { message: 'Category is required' });

    min(schema.stock, 0, { message: 'Stock cannot be negative' });
  });

  readonly imageFile = signal<File | null>(null);
  readonly imageError = signal<string>('');
  readonly imagePreview = signal<string>('');
  private objectUrl: string | null = null;

  constructor() {
    effect(() => {
      const existing = this.product();
      this.revokeObjectUrl();

      if (existing) {
        this.productModel.set({
          name: existing.name,
          description: existing.description,
          price: existing.price,
          category: existing.category,
          stock: existing.stock,
        });
        this.imagePreview.set(existing.image?.url || '');
      } else {
        this.productModel.set({ ...INITIAL_PRODUCT });
        this.imagePreview.set('');
      }

      this.imageFile.set(null);
      this.imageError.set('');
    });
  }

  ngOnDestroy(): void {
    this.revokeObjectUrl();
  }

  private revokeObjectUrl(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  showError<T>(field: FieldTree<T>): boolean {
    const state = field();
    return state.errors().length > 0 && (state.touched() || state.dirty());
  }

  onImageChange(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      this.imageError.set('Allowed image formats: JPG, JPEG, PNG, WEBP');
      this.imageFile.set(null);
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      this.imageError.set('Image size must be 5 MB or less');
      this.imageFile.set(null);
      return;
    }

    this.revokeObjectUrl();
    this.objectUrl = URL.createObjectURL(file);
    this.imageError.set('');
    this.imageFile.set(file);
    this.imagePreview.set(this.objectUrl);
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();

    if (!this.product() && !this.imageFile()) {
      this.imageError.set('Product image is required');
    }

    await submit(this.productForm, async (fieldTree) => {
      if (!this.product() && !this.imageFile()) {
        this.imageError.set('Product image is required');
        return;
      }

      if (this.imageError()) {
        return;
      }

      const values = fieldTree().value();
      const formData = new FormData();
      formData.append('name', values.name.trim());
      formData.append('description', values.description.trim());
      formData.append('price', String(values.price));
      formData.append('category', values.category);
      formData.append('stock', String(values.stock ?? 0));

      const file = this.imageFile();
      if (file) {
        formData.append('image', file);
      }

      this.submittedProduct.emit(formData);
    });
  }
}
