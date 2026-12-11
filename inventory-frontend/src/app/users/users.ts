
import { FormsModule } from '@angular/forms';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Auth } from '../services/auth';

/**
 * Manages user records through the protected users API.
 */
@Component({
  selector: 'app-users',
  imports: [FormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users implements OnInit {

  /** User records returned by the API. */
  users: any[] = [];

  /** Users matching the current search. */
  filteredUsers: any[] = [];

  /** Current user search term. */
  searchTerm = '';

  /** Displays user loading errors. */
  errorMessage = '';

  /** Current user page number. */
  pageNumber = 1;

  /** Number of users displayed per page. */
  pageSize = 10;

  /** Identifier of the user being edited. */
  editingUserId = '';

  /** Indicates whether a user update is running. */
  savingEdit = false;

  /** Identifier of the user being deleted. */
  deletingId = '';

  /** Feedback from user management operations. */
  userMessage = '';

  /** Editable user name and email. */
  editUser = {
    name: '',
    email: ''
  };

  /**
   * Initialises user management dependencies.
   * @param http Angular HTTP client.
   * @param auth Authentication service.
   * @param cdr Angular change detector.
   */
  constructor(
    private http: HttpClient,
    private auth: Auth,
    private cdr: ChangeDetectorRef
  ) {}

  /** Loads users when the component starts. */
  ngOnInit() {
    this.loadUsers();
  }

  /** Retrieves user records from the protected API. */
  loadUsers() {
    this.http.get<any[]>('/api/v1.0/users', {
      headers: this.auth.getAuthHeaders()
    }).subscribe({
      next: (data) => {
        this.users = data;
        this.errorMessage = '';
        this.searchUsers();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = error.status === 403
          ? 'Admin access is required.'
          : 'Unable to load users.';
        this.cdr.markForCheck();
      }
    });
  }

  /** Searches users by name, identifier or email. */
  searchUsers() {
    const term = this.searchTerm.toLowerCase().trim();

    this.filteredUsers = this.users.filter(user =>
      (user.name || '').toLowerCase().includes(term) ||
      (user.user_id || '').toLowerCase().includes(term) ||
      (user.email || '').toLowerCase().includes(term)
    );

    this.pageNumber = 1;
  }

  /**
   * Returns user records for the current page.
   * @returns Users displayed on the current page.
   */
  get pagedUsers() {
    const start = (this.pageNumber - 1) * this.pageSize;
    return this.filteredUsers.slice(start, start + this.pageSize);
  }

  /** Moves to the next user page. */
  nextPage() {
    if (this.pageNumber * this.pageSize < this.filteredUsers.length) {
      this.pageNumber++;
    }
  }

  /** Moves to the previous user page. */
  previousPage() {
    if (this.pageNumber > 1) {
      this.pageNumber--;
    }
  }

  /**
   * Loads the selected user into the edit form.
   * @param user Selected user record.
   */
  startEdit(user: any) {
    this.editingUserId = user.user_id;
    this.userMessage = '';

    this.editUser = {
      name: user.name || '',
      email: user.email || ''
    };
  }

  /** Validates and saves edited user information. */
  saveEdit() {
    if (!this.editUser.name.trim() ||
        !this.editUser.email.trim()) {
      this.userMessage = 'Name and Email are required.';
      return;
    }

    this.savingEdit = true;
    this.userMessage = '';

    const data = {
      name: this.editUser.name.trim(),
      email: this.editUser.email.trim()
    };

    this.http.put<any>(
      '/api/v1.0/users/' +
        encodeURIComponent(this.editingUserId),
      data,
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: () => {
        this.savingEdit = false;
        this.editingUserId = '';
        this.userMessage = 'User updated successfully!';
        this.loadUsers();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.savingEdit = false;
        this.userMessage =
          error.error?.error || 'Unable to update user.';
        this.cdr.markForCheck();
      }
    });
  }

  /**
   * Confirms and deletes the selected user.
   * @param user Selected user record.
   */
  deleteUser(user: any) {
    if (!confirm('Delete user ' + user.user_id + '?')) {
      return;
    }

    this.deletingId = user.user_id;
    this.userMessage = '';

    this.http.delete<any>(
      '/api/v1.0/users/' +
        encodeURIComponent(user.user_id),
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: () => {
        this.deletingId = '';
        this.userMessage = 'User deleted successfully!';
        this.loadUsers();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.deletingId = '';
        this.userMessage =
          error.error?.error || 'Unable to delete user.';
        this.cdr.markForCheck();
      }
    });
  }
}
