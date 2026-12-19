import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiUserResponse, ApiUsersResponse } from '../models/iuser';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  readonly apiLink = `${environment.apiLink}/users`;

  readonly loadActive = signal<boolean>(false);
  readonly loadDeleted = signal<boolean>(false);

  readonly users = httpResource<ApiUsersResponse>(() =>
    this.loadActive() ? this.apiLink : undefined
  );

  readonly deletedUsers = httpResource<ApiUsersResponse>(() =>
    this.loadDeleted() ? `${this.apiLink}/deleted-users` : undefined
  );

  refreshAll(): void {
    if (this.loadActive()) {
      this.users.reload();
    }
    if (this.loadDeleted()) {
      this.deletedUsers.reload();
    }
  }

  async updateUser(id: string, body: { name?: string; email?: string }): Promise<ApiUserResponse> {
    const res = await firstValueFrom(
      this.http.patch<ApiUserResponse>(`${this.apiLink}/${id}`, body)
    );
    this.refreshAll();
    return res;
  }

  async softDeleteUser(id: string): Promise<ApiUserResponse> {
    const res = await firstValueFrom(
      this.http.delete<ApiUserResponse>(`${this.apiLink}/${id}`)
    );
    this.refreshAll();
    return res;
  }

  async restoreUser(id: string): Promise<ApiUserResponse> {
    const res = await firstValueFrom(
      this.http.patch<ApiUserResponse>(`${this.apiLink}/${id}/restore`, {})
    );
    this.refreshAll();
    return res;
  }

  async hardDeleteUser(id: string): Promise<{ status: string; message: string }> {
    const res = await firstValueFrom(
      this.http.delete<{ status: string; message: string }>(`${this.apiLink}/${id}/hard`)
    );
    this.refreshAll();
    return res;
  }
}
