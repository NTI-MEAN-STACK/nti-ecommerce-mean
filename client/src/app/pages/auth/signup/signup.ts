import { Component, inject, signal } from '@angular/core';
import {
  FieldTree,
  FormField,
  email,
  form,
  maxLength,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { toast } from 'ngx-sonner';
import { AuthService } from '../../../services/auth-service';

@Component({
  selector: 'app-signup',
  imports: [FormField, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css',
})
export class Signup {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly showPassword = signal<boolean>(false);

  readonly signupModel = signal({
    name: '',
    email: '',
    password: '',
  });

  readonly signupForm = form(this.signupModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    minLength(schema.name, 2, { message: 'Name must be at least 2 characters' });
    maxLength(schema.name, 50, { message: 'Name must be at most 50 characters' });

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

    await submit(this.signupForm, async (fieldTree) => {
      try {
        const data = fieldTree().value();
        await this.authService.signup(data);
        this.authService.setPendingEmail(data.email);

        toast.success('Account created! Check your email for the 6-digit OTP.');
        this.router.navigateByUrl('/auth/confirm-email');
      } catch (err: unknown) {
        const message =
          (err as { error?: { message?: string } })?.error?.message ||
          'Signup failed';
        toast.error(message);
      }
    });
  }
}
