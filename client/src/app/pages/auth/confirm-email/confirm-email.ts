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
  selector: 'app-confirm-email',
  imports: [FormField, RouterLink],
  templateUrl: './confirm-email.html',
  styleUrl: './confirm-email.css',
})
export class ConfirmEmail {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly resending = signal<boolean>(false);

  readonly confirmModel = signal({
    email: this.authService.getPendingEmail(),
    confirmOTP: '',
  });

  readonly confirmForm = form(this.confirmModel, (schema) => {
    required(schema.email, { message: 'Email is required' });
    email(schema.email, { message: 'Please enter a valid email address' });

    required(schema.confirmOTP, { message: 'OTP code is required' });
    minLength(schema.confirmOTP, 6, { message: 'OTP must be 6 digits' });
    maxLength(schema.confirmOTP, 6, { message: 'OTP must be 6 digits' });
  });

  showError<T>(field: FieldTree<T>): boolean {
    const state = field();
    return state.errors().length > 0 && (state.touched() || state.dirty());
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();

    await submit(this.confirmForm, async (fieldTree) => {
      try {
        const data = fieldTree().value();
        await this.authService.confirmEmail(data);
        this.authService.setPendingEmail(data.email);

        toast.success('Email confirmed successfully! Please login.');
        this.router.navigateByUrl('/auth/login');
      } catch (err: unknown) {
        const message =
          (err as { error?: { message?: string } })?.error?.message ||
          'Confirmation failed';
        toast.error(message);
      }
    });
  }

  async handleResendOTP(): Promise<void> {
    const emailValue = this.confirmModel().email.trim();
    if (!emailValue) {
      toast.error('Please enter your email first');
      return;
    }

    this.resending.set(true);
    try {
      await this.authService.resendOTP({ email: emailValue });
      toast.success('A new 6-digit OTP has been sent to your email.');
    } catch (err: unknown) {
      const message =
        (err as { error?: { message?: string } })?.error?.message ||
        'Could not resend OTP';
      toast.error(message);
    } finally {
      this.resending.set(false);
    }
  }
}
