import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { toast } from 'ngx-sonner';
import { UserService } from '../../../services/user-service';

@Component({
  selector: 'app-manage-users',
  imports: [DatePipe, TitleCasePipe],
  templateUrl: './manage-users.html',
  styleUrl: './manage-users.css',
})
export class ManageUsers implements OnInit {
  readonly userService = inject(UserService);

  readonly showDeletedTab = signal<boolean>(false);
  readonly busyId = signal<string | null>(null);

  ngOnInit(): void {
    this.userService.loadActive.set(true);
    this.userService.loadDeleted.set(true);
  }

  switchTab(deleted: boolean): void {
    this.showDeletedTab.set(deleted);
    this.userService.refreshAll();
  }

  async softDelete(id: string): Promise<void> {
    this.busyId.set(id);
    try {
      await this.userService.softDeleteUser(id);
      toast.success('User soft-deleted');
    } catch (err: unknown) {
      const msg =
        (err as { error?: { message?: string } })?.error?.message ||
        'Failed to delete user';
      toast.error(msg);
    } finally {
      this.busyId.set(null);
    }
  }

  async restore(id: string): Promise<void> {
    this.busyId.set(id);
    try {
      await this.userService.restoreUser(id);
      toast.success('User restored');
    } catch (err: unknown) {
      const msg =
        (err as { error?: { message?: string } })?.error?.message ||
        'Failed to restore user';
      toast.error(msg);
    } finally {
      this.busyId.set(null);
    }
  }

  async hardDelete(id: string): Promise<void> {
    this.busyId.set(id);
    try {
      await this.userService.hardDeleteUser(id);
      toast.success('User permanently deleted');
    } catch (err: unknown) {
      const msg =
        (err as { error?: { message?: string } })?.error?.message ||
        'Failed to permanently delete user';
      toast.error(msg);
    } finally {
      this.busyId.set(null);
    }
  }
}
