
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { tap } from 'rxjs';

/** Manages Basic authentication and the current user role. */
@Injectable({
  providedIn: 'root'
})
export class Auth {
  /** Role returned for the authenticated user. */
  role = '';

/**
 * Stores the authenticated user role.
 * @param role Role returned by the API.
 */
setRole(role: string) {
  this.role = role;
}

/**
 * Checks whether the current user is logged in as an administrator.
 * @returns Administrator access status.
 */
isAdmin() {
  return this.isLoggedIn() && this.role === 'admin';
}

  /** Basic authentication header stored in memory. */
  private authHeader = '';

  /**
   * Initialises the authentication service.
   * @param http Angular HTTP client.
   */
  constructor(private http: HttpClient) {}

  /**
   * Authenticates the supplied user credentials.
   * @param username User login identifier.
   * @param password User password.
   * @returns Observable containing the login response.
   */
  login(username: string, password: string) {
    const credentials = btoa(username + ':' + password);

    const headers = new HttpHeaders({
      Authorization: 'Basic ' + credentials
    });

    return this.http.post<any>(
      '/api/v1.0/login',
      {},
      { headers }
    ).pipe(
      tap(() => {
        this.authHeader = 'Basic ' + credentials;
      })
    );
  }

  /**
   * Creates HTTP headers for authenticated API requests.
   * @returns HTTP authentication headers.
   */
  getAuthHeaders() {
    return new HttpHeaders({
      Authorization: this.authHeader
    });
  }

  /**
   * Checks whether an authentication session exists.
   * @returns Current login status.
   */
  isLoggedIn() {
    return this.authHeader !== '';
  }

  /** Clears the stored authentication header and user role. */
  logout() {
    this.authHeader = '';
    this.role = '';
  }
}
