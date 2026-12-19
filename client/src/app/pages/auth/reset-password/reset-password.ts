import { Component, inject, input, signal } from '@angular/core';
import {
  FieldTree,
  FormField,
  form,
  minLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { AuthService } from '../../../services/auth-service';

@Component({
  selector: 'app-reset-password',
  imports: [FormField, RouterLink],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
})
export class ResetPassword {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Bound from /auth/reset-password/:token via withComponentInputBinding()
  readonly token = input.required<string>();
  readonly showPassword = signal<boolean>(false);
  readonly showConfirmPassword = signal<boolean>(false);

  readonly resetModel = signal({
    password: '',
    confirmPassword: '',
  });

  readonly resetForm = form(this.resetModel, (schema) => {
    required(schema.password, { message: 'New password is required' });
    minLength(schema.password, 6, {
      message: 'Password must be at least 6 characters',
    });

    required(schema.confirmPassword, { message: 'Please confirm your password' });
    validate(schema.confirmPassword, ({ value, valueOf }) => {
      if (value() !== valueOf(schema.password)) {
        return { kind: 'mismatch', message: 'Passwords do not match' };
      }
      return null;
    });
  });

  showError<T>(field: FieldTree<T>): boolean {
    const state = field();
    return state.errors().length > 0 && (state.touched() || state.dirty());
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();

    await submit(this.resetForm, async (fieldTree) => {
      try {
        const { password } = fieldTree().value();
        await this.authService.resetPassword(this.token(), { password });

        toast.success('Password reset successfully! Please login again.');
        this.router.navigateByUrl('/auth/login');
      } catch (err: unknown) {
        const message =
          (err as { error?: { message?: string } })?.error?.message ||
          'Reset failed or token expired';
        toast.error(message);
      }
    });
  }
}
