import { Component, inject, signal } from '@angular/core';
import {
  FieldTree,
  FormField,
  email,
  form,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { AuthService } from '../../../services/auth-service';

@Component({
  selector: 'app-login',
  imports: [FormField, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly showPassword = signal<boolean>(false);

  readonly loginModel = signal({
    email: this.authService.getPendingEmail(),
    password: '',
  });

  readonly loginForm = form(this.loginModel, (schema) => {
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Please enter a valid email address' });

    required(schema.password, { message: 'Password is required' });
    minLength(schema.password, 6, {
      message: 'Password must be at least 6 characters',
    });
  });

  showError<T>(field: FieldTree<T>): boolean {
    const state = field();
    return state.errors().length > 0 && (state.touched() || state.dirty());
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();

    await submit(this.loginForm, async (fieldTree) => {
      try {
        const credentials = fieldTree().value();
        await this.authService.login(credentials);
        this.authService.clearPendingEmail();

        toast.success('Welcome back!');
        const destination = this.authService.isAdmin() ? '/admin' : '/home';
        this.router.navigateByUrl(destination);
      } catch (err: unknown) {
        const message =
          (err as { error?: { message?: string } })?.error?.message ||
          'Login failed';
        toast.error(message);

        if (message.toLowerCase().includes('confirm')) {
          this.authService.setPendingEmail(fieldTree().value().email);
          this.router.navigateByUrl('/auth/confirm-email');
        }
      }
    });
  }
}
