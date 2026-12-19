import { Component, OnInit, inject, signal } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { toast } from 'ngx-sonner';
import { AddModal } from '../../../components/products/add-modal/add-modal';
import { AdminCard } from '../../../components/products/admin-card/admin-card';
import { DeleteModal } from '../../../components/products/delete-modal/delete-modal';
import { EditModal } from '../../../components/products/edit-modal/edit-modal';
import { Filter } from '../../../components/products/filter/filter';
import { Pagination } from '../../../components/products/pagination/pagination';
import { Placeholder } from '../../../components/products/placeholder/placeholder';
import { Search } from '../../../components/products/search/search';
import { Sort } from '../../../components/products/sort/sort';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-manage-products',
  imports: [AdminCard, Placeholder, Filter, Sort, Search, Pagination],
  templateUrl: './manage-products.html',
  styleUrl: './manage-products.css',
})
export class ManageProducts implements OnInit {
  readonly productService = inject(ProductService);
  private readonly modalService = inject(NgbModal);

  readonly showDeletedTab = signal<boolean>(false);

  ngOnInit(): void {
    this.productService.loadDeleted.set(true);
  }

  switchTab(deleted: boolean): void {
    this.showDeletedTab.set(deleted);
    if (deleted) {
      this.productService.deletedProducts.reload();
    } else {
      this.productService.products.reload();
    }
  }

  openAddModal(): void {
    this.modalService.open(AddModal, { size: 'lg', centered: true });
  }

  openEditModal(id: string): void {
    this.productService.id.set(id);
    this.modalService.open(EditModal, { size: 'lg', centered: true });
  }

  openDeleteModal(id: string, hardOnly = false): void {
    this.productService.id.set(id);
    const modalRef = this.modalService.open(DeleteModal, { centered: true });
    if (hardOnly) {
      modalRef.componentInstance.hardMode.set(true);
    }
  }

  async restoreProduct(id: string): Promise<void> {
    try {
      await this.productService.restoreProduct(id);
      toast.success('Product restored to active catalog');
    } catch (err: unknown) {
      const msg =
        (err as { error?: { message?: string } })?.error?.message ||
        'Failed to restore product';
      toast.error(msg);
    }
  }
}
