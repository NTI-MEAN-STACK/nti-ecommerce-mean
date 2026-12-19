import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth-service';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, TitleCasePipe, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  readonly authService = inject(AuthService);

  ngOnInit(): void {
    this.authService.loadProfile.set(true);
    this.authService.profile.reload();
  }
}
