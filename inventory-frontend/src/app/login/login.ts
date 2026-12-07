import { Component, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Auth } from '../services/auth';

/** Handles user login and navigation to registration. */
@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  /** Username entered in the login form. */
  username = '';
  /** Password entered in the login form. */
  password = '';
  /** Feedback from the login operation. */
  message = '';
  /** Indicates whether authentication is running. */
  loading = false;

  /** Emits a request to open registration. */
  @Output() registerClick = new EventEmitter<void>();

/** Notifies the parent component to display registration. */
openRegister() {
  this.registerClick.emit();
}

  /**
   * Initialises login dependencies.
   * @param auth Authentication service.
   * @param cdr Angular change detector.
   */
  constructor(
  private auth: Auth,
  private cdr: ChangeDetectorRef
) {}

  
/** Authenticates the user and stores the returned role. */
login() {
  if (this.loading) {
    return;
  }

  this.message = '';
  this.loading = true;

  this.auth.login(this.username, this.password)
    .subscribe({
      next: (response) => {
        this.auth.setRole(response.role);
        console.log('Login response received');

        this.loading = false;
        this.message = 'Login successful!';
        this.password = '';

        this.cdr.markForCheck();
      },
      error: (error) => {
        this.loading = false;
        this.message = 'Login failed. Please check your credentials.';

        console.error('Login error:', error.status);

        this.cdr.markForCheck();
      }
    });
  }
}
