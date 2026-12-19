import { Component, inject, signal } from '@angular/core';
import {
  FieldTree,
  FormField,
  email,
  form,
  required,
  submit,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { AuthService } from '../../../services/auth-service';

@Component({
  selector: 'app-forget-password',
  imports: [FormField, RouterLink],
  templateUrl: './forget-password.html',
  styleUrl: './forget-password.css',
})
export class ForgetPassword {
  private readonly authService = inject(AuthService);

  readonly forgetModel = signal({ email: '' });
  readonly sent = signal<boolean>(false);

  readonly forgetForm = form(this.forgetModel, (schema) => {
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Please enter a valid email address' });
  });

  showError<T>(field: FieldTree<T>): boolean {
    const state = field();
    return state.errors().length > 0 && (state.touched() || state.dirty());
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();

    await submit(this.forgetForm, async (fieldTree) => {
      try {
        await this.authService.forgetPassword(fieldTree().value());
        this.sent.set(true);
        toast.success('If this email exists, a reset link has been sent.');
      } catch (err: unknown) {
        const message =
          (err as { error?: { message?: string } })?.error?.message ||
          'Failed to send reset link';
        toast.error(message);
      }
    });
  }
}
