import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, firstValueFrom, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ApiProductResponse,
  ApiProductStatsResponse,
  ApiProductsResponse,
} from '../models/api-response';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  readonly apiLink = `${environment.apiLink}/products`;

  // Query state signals
  readonly category = signal<string>('');
  readonly sort = signal<string>('');
  readonly page = signal<number>(1);
  readonly limit = signal<number>(12);
  readonly searchInput = signal<string>('');
  readonly id = signal<string>('');
  readonly loadDeleted = signal<boolean>(false);

  // Debounced search signal (resets pagination to page 1 on new query)
  readonly search = toSignal(
    toObservable(this.searchInput).pipe(
      debounceTime(450),
      distinctUntilChanged(),
      tap(() => this.page.set(1))
    ),
    { initialValue: '' }
  );

  // Pinned Hero spotlight product (always shows Apple AirPods Max Silver headphones)
  readonly spotlightProduct = httpResource<ApiProductsResponse>(() => ({
    url: this.apiLink,
    params: {
      search: 'Apple AirPods Max Silver',
      limit: 1,
    },
  }));

  // Dedicated stable feed for Home page so /products filters/page never alter Home
  readonly homeProducts = httpResource<ApiProductsResponse>(() => ({
    url: this.apiLink,
    params: {
      sort: '-createdAt -_id',
      page: 1,
      limit: 8,
    },
  }));

  // Reactive GET /products?category=...&search=...&sort=...&page=...&limit=...
  readonly products = httpResource<ApiProductsResponse>(() => ({
    url: this.apiLink,
    params: {
      ...(this.category() && { category: this.category() }),
      ...(this.search().trim() && { search: this.search().trim() }),
      ...(this.sort() && { sort: this.sort() }),
      page: this.page(),
      limit: this.limit(),
    },
  }));

  // Reactive GET /products/:id (skips request when id is empty)
  readonly product = httpResource<ApiProductResponse>(() =>
    this.id() ? `${this.apiLink}/${this.id()}` : undefined
  );

  // Reactive GET /products/get-stats
  readonly stats = httpResource<ApiProductStatsResponse>(
    () => `${this.apiLink}/get-stats`
  );

  // Opt-in admin resource: GET /products/deleted-products
  readonly deletedProducts = httpResource<ApiProductsResponse>(() =>
    this.loadDeleted() ? `${this.apiLink}/deleted-products` : undefined
  );

  resetFilters(): void {
    this.category.set('');
    this.sort.set('');
    this.searchInput.set('');
    this.page.set(1);
  }

  refreshAll(): void {
    this.spotlightProduct.reload();
    this.homeProducts.reload();
    this.products.reload();
    this.stats.reload();
    if (this.loadDeleted()) {
      this.deletedProducts.reload();
    }
  }

  async createProduct(formData: FormData): Promise<ApiProductResponse> {
    const res = await firstValueFrom(
      this.http.post<ApiProductResponse>(this.apiLink, formData)
    );
    this.refreshAll();
    return res;
  }

  async updateProduct(id: string, formData: FormData): Promise<ApiProductResponse> {
    const res = await firstValueFrom(
      this.http.patch<ApiProductResponse>(`${this.apiLink}/${id}`, formData)
    );
    this.refreshAll();
    if (this.id() === id) {
      this.product.reload();
    }
    return res;
  }

  async softDeleteProduct(id: string): Promise<ApiProductResponse> {
    const res = await firstValueFrom(
      this.http.delete<ApiProductResponse>(`${this.apiLink}/${id}`)
    );
    this.refreshAll();
    return res;
  }

  async restoreProduct(id: string): Promise<ApiProductResponse> {
    const res = await firstValueFrom(
      this.http.patch<ApiProductResponse>(`${this.apiLink}/${id}/restore`, {})
    );
    this.refreshAll();
    return res;
  }

  async hardDeleteProduct(id: string): Promise<{ status: string; message: string }> {
    const res = await firstValueFrom(
      this.http.delete<{ status: string; message: string }>(`${this.apiLink}/${id}/hard`)
    );
    this.refreshAll();
    return res;
  }
}
