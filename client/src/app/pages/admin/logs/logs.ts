import { DatePipe, JsonPipe, UpperCasePipe } from '@angular/common';
import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toast } from 'ngx-sonner';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface ISystemLog {
  _id: string;
  level: 'info' | 'warn' | 'error';
  action: string;
  message: string;
  meta: Record<string, unknown>;
  createdAt: string;
}

interface ApiLogsResponse {
  status: string;
  results: number;
  total: number;
  page: number;
  limit: number;
  data: {
    logs: ISystemLog[];
  };
}

@Component({
  selector: 'app-logs',
  imports: [DatePipe, JsonPipe, UpperCasePipe, FormsModule],
  templateUrl: './logs.html',
  styleUrl: './logs.css',
})
export class Logs {
  private readonly http = inject(HttpClient);
  private readonly apiLink = `${environment.apiLink}/logs`;

  readonly level = signal<string>('');
  readonly clearing = signal<boolean>(false);

  readonly logsResource = httpResource<ApiLogsResponse>(() => ({
    url: this.apiLink,
    params: {
      ...(this.level() && { level: this.level() }),
      limit: 50,
    },
  }));

  async clearAll(): Promise<void> {
    this.clearing.set(true);
    try {
      await firstValueFrom(this.http.delete(this.apiLink));
      toast.success('System logs cleared');
      this.logsResource.reload();
    } catch (err: unknown) {
      const msg =
        (err as { error?: { message?: string } })?.error?.message ||
        'Failed to clear logs';
      toast.error(msg);
    } finally {
      this.clearing.set(false);
    }
  }
}
