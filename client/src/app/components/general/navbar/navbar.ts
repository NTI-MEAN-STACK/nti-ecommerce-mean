import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../services/auth-service';
import { CartService } from '../../../services/cart-service';
import { ProductService } from '../../../services/product-service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
  readonly authService = inject(AuthService);
  readonly cartService = inject(CartService);
  readonly productService = inject(ProductService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly showPromo = signal<boolean>(true);

  ngOnInit(): void {
    const timer = setTimeout(() => {
      this.showPromo.set(false);
    }, 5000);

    this.destroyRef.onDestroy(() => clearTimeout(timer));
  }

  onQuickSearch(event: Event): void {
    event.preventDefault();
    this.router.navigateByUrl('/products');
  }
}
