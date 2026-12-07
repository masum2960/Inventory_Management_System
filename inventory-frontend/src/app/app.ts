
import { Auth } from './services/auth';
import { Component } from '@angular/core';
import { Dashboard } from './dashboard/dashboard';
import { Products } from './products/products';
import { Login } from './login/login';
import { Categories } from './categories/categories';
import { Suppliers } from './suppliers/suppliers';
import { Users } from './users/users';
import { Register } from './register/register';

/** Root component that manages page navigation and the current login session. */
@Component({
  selector: 'app-root',
  imports: [
    Dashboard,
    Products,
    Login,
    Categories,
    Suppliers,
    Users,
    Register
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  /** Name of the page currently displayed. */
  currentPage = 'login';

  /** Product identifier passed to the stock update view. */
  selectedStockProductId: string | null = null;
  /** Initial product filter selected from the dashboard. */
  dashboardProductFilter = 'all';

  /**
   * Initialises the component or service with its injected dependencies.
   * @param auth Authentication service.
   */
  constructor(public auth: Auth) {}

  /**
   * Navigates to a page after checking login requirements and clears product selection.
   * @param page Requested destination page or filter.
   */
  showPage(page: string) {
    if (!this.auth.isLoggedIn() &&
        page !== 'login' &&
        page !== 'register') {
      this.currentPage = 'login';
      return;
    }

    this.selectedStockProductId = null;
    this.dashboardProductFilter = 'all';
    this.currentPage = page;
  }

  /**
   * Opens the suppliers or products page and applies the low-stock filter when requested.
   * @param page Requested destination page or filter.
   */
  openDashboardPage(page: string) {
    if (!this.auth.isLoggedIn()) {
      this.currentPage = 'login';
      return;
    }

    this.selectedStockProductId = null;

    this.dashboardProductFilter =
      page === 'low-stock' ? 'low-stock' : 'all';

    this.currentPage =
      page === 'suppliers' ? 'suppliers' : 'products';
  }

  /**
   * Opens the products page with the selected product ready for stock updating.
   * @param productId Identifier of the selected product.
   */
  openLowStockProduct(productId: string) {
    if (!this.auth.isLoggedIn()) {
      this.currentPage = 'login';
      return;
    }

    this.dashboardProductFilter = 'all';
    this.selectedStockProductId = productId;
    this.currentPage = 'products';
  }

  /** Clears the authentication session and returns to the login page. */
  logout() {
    this.auth.logout();
    this.selectedStockProductId = null;
    this.dashboardProductFilter = 'all';
    this.currentPage = 'login';
  }
}
