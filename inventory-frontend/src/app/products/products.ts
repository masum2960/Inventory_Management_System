
import { Component, OnInit, ChangeDetectorRef, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Auth } from '../services/auth';

/** Manages products, searching, pagination and inventory stock operations. */
@Component({
  selector: 'app-products',
  imports: [CommonModule, FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {

  /** Product identifier received from the dashboard. */
  @Input() stockProductId: string | null = null;
  /** Initial stock filter received from the dashboard. */
  @Input() dashboardFilter = 'all';

  /** Product records loaded for the current page. */
  products: any[] = [];
  /** Products currently displayed in the table. */
  filteredProducts: any[] = [];

  /** Error message displayed when an operation fails. */
  errorMessage = '';
  /** Current product search term. */
  searchTerm = '';

  /** Controls visibility of the add product form. */
  showAddForm = false;
  /** Indicates whether a save operation is running. */
  saving = false;
  /** Feedback from the add product operation. */
  saveMessage = '';

  // Add Product
  /** Form details for creating a new product. */
  newProduct = {
    product_id: '',
    sku: '',
    name: '',
    category: '',
    supplier: '',
    price: 0,
    quantity: 0,
    min_level: 0
  };

  // Edit and Delete Product
  /** Identifier of the product being edited. */
  editingProductId = '';
  /** Feedback from product editing and deletion. */
  editMessage = '';
  /** Indicates whether a product update is running. */
  savingEdit = false;
  /** Identifier of the product being deleted. */
  deletingId = '';

  /** Editable product information. */
  editProduct = {
    sku: '',
    name: '',
    category: '',
    supplier: '',
    price: 0
  };

  /** Current product page number. */
  pageNumber = 1;
  /** Number of products requested per page. */
  pageSize = 10;
  /** Indicates whether another product page may exist. */
  hasNextPage = false;
  /** Indicates whether filtered results are displayed. */
  isSearching = false;

  // Stock Update
  /** Product selected for stock adjustment. */
  selectedStockProduct: any = null;
  /** Indicates whether a stock update is running. */
  stockSaving = false;
  /** Feedback from stock operations. */
  stockMessage = '';

  /** Stock movement details entered in the form. */
  stockChange = {
    type: 'received',
    quantity: 1,
    warehouse: '',
    reason: ''
  };

  // Stock History
  /** Product selected for stock history. */
  selectedHistoryProduct = '';
  /** Stock movement records returned by the API. */
  stockMovements: any[] = [];
  /** Feedback from the stock history request. */
  historyMessage = '';

  /**
   * Initialises product management dependencies.
   * @param http Angular HTTP client.
   * @param auth Authentication service.
   * @param cdr Angular change detector.
   */
  constructor(
    private http: HttpClient,
    public auth: Auth,
    private cdr: ChangeDetectorRef
  ) { }

  // Use locally saved photos, otherwise the category illustration.

  /**
   * Returns the corresponding product SVG illustration.
   * @param product Selected product record.
   * @returns Local image path.
   */
  getProductImage(product: any): string {
    const id = String(product?.product_id ?? '').trim();
    const number = Number(id.slice(1));

    if (/^P\d{3}$/.test(id) && number >= 1 && number <= 100) {
      return `/products/${id}.svg`;
    }

    return '/products/fallback-default.svg';
  }

  /**
   * Determines the current stock status.
   * @param product Selected product record.
   * @returns Stock status code.
   */
  getProductStockStatus(product: any): 'ok' | 'low' | 'out' {
    const quantity = Number(product?.stock?.quantity ?? 0);
    const minimum = Number(
      product?.stock?.minimum_level ??
      product?.stock?.min_level ??
      product?.stock?.reorder_level ??
      product?.reorder_level ??
      0
    );

    if (quantity <= 0) return 'out';
    if (minimum > 0 && quantity <= minimum) return 'low';
    return 'ok';
  }



  /** Loads products using the initial dashboard selection or filter. */
  ngOnInit() {
    if (this.stockProductId) {
      this.loadSelectedProduct(this.stockProductId);
    } else if (this.dashboardFilter === 'low-stock') {
      this.showLowStock();
    } else if (this.dashboardFilter === 'out-of-stock') {
      this.showOutOfStock();
    } else {
      this.loadProducts(1);
    }
  }


  // Open product selected from Dashboard
  /**
   * Loads a selected product and opens its stock form.
   * @param productId Selected product identifier.
   */
  loadSelectedProduct(productId: string) {
    if (!this.auth.isLoggedIn()) {
      this.errorMessage = 'Please log in to view products.';
      return;
    }

    this.isSearching = true;
    this.errorMessage = '';

    this.http.get<any>(
      '/api/v1.0/products/' + encodeURIComponent(productId),
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: (product) => {
        this.searchTerm = product.name ?? '';
        this.filteredProducts = [product];

        this.openStockForm(product);

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error(error);

        this.errorMessage = error.status === 404
          ? 'Product not found.'
          : 'Unable to open the selected product.';

        this.cdr.markForCheck();
      }
    });
  }

  // Load Products
  /**
   * Retrieves a page of products from the API.
   * @param page Requested page number.
   */
  loadProducts(page: number) {
    if (!this.auth.isLoggedIn()) {
      this.errorMessage = 'Please log in to view products.';
      return;
    }

    this.errorMessage = '';

    this.http.get<any>(
      `/api/v1.0/products?pn=${page}&ps=${this.pageSize}`,
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: (data) => {
        this.products = Array.isArray(data)
          ? data
          : data.products ?? [];

        this.pageNumber = page;
        this.hasNextPage = this.products.length === this.pageSize;

        this.searchProducts();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = 'Unable to load products.';
        console.error(error);
        this.cdr.markForCheck();
      }
    });
  }

  /** Loads the next product page. */
  nextPage() {
    this.loadProducts(this.pageNumber + 1);
  }

  /** Loads the previous product page. */
  previousPage() {
    if (this.pageNumber > 1) {
      this.loadProducts(this.pageNumber - 1);
    }
  }

  // Search loaded products
  /** Filters locally loaded products by name. */
  searchProducts() {
    const term = this.searchTerm.toLowerCase().trim();

    this.filteredProducts = this.products.filter(product =>
      product.name.toLowerCase().includes(term)
    );
  }

  // Add Product Form
  /** Opens or closes the add product form. */
  toggleAddForm() {
    this.showAddForm = !this.showAddForm;
    this.saveMessage = '';
  }

  // Save Product
  /** Validates and submits a new product to the API. */
  saveProduct() {
    this.saveMessage = '';

    if (!this.auth.isLoggedIn()) {
      this.saveMessage = 'Please log in first.';
      return;
    }

    if (
      !this.newProduct.product_id.trim() ||
      !this.newProduct.sku.trim() ||
      !this.newProduct.name.trim() ||
      !this.newProduct.category.trim() ||
      !this.newProduct.supplier.trim()
    ) {
      this.saveMessage = 'Please fill in all fields.';
      return;
    }

    const price = Number(this.newProduct.price);
    const quantity = Number(this.newProduct.quantity);
    const minLevel = Number(this.newProduct.min_level);

    if (
      !Number.isFinite(price) || price < 0 ||
      !Number.isInteger(quantity) || quantity < 0 ||
      !Number.isInteger(minLevel) || minLevel < 0
    ) {
      this.saveMessage = 'Please enter valid price and stock values.';
      return;
    }

    const productData = {
      product_id: this.newProduct.product_id.trim(),
      sku: this.newProduct.sku.trim(),
      name: this.newProduct.name.trim(),
      category: {
        name: this.newProduct.category.trim()
      },
      supplier: {
        name: this.newProduct.supplier.trim()
      },
      price: price,
      stock: {
        quantity: quantity,
        min_level: minLevel,
        locations: [
          {
            warehouse: 'WH-MAIN',
            quantity: quantity
          }
        ]
      }
    };

    this.saving = true;

    this.http.post<any>(
      '/api/v1.0/products',
      productData,
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: (product) => {
        this.saving = false;
        this.saveMessage = 'Product added successfully!';

        this.products.push(product);
        this.searchProducts();

        this.newProduct = {
          product_id: '',
          sku: '',
          name: '',
          category: '',
          supplier: '',
          price: 0,
          quantity: 0,
          min_level: 0
        };

        this.cdr.markForCheck();
      },
      error: (error) => {
        this.saving = false;

        this.saveMessage =
          error.error?.error || 'Unable to save product.';

        console.error('Save Product error:', error.status);
        this.cdr.markForCheck();
      }
    });
  }

  // Edit Product
  /**
   * Loads the selected product into the edit form.
   * @param product Selected product record.
   */
  startEdit(product: any) {
    this.showAddForm = false;
    this.editMessage = '';
    this.editingProductId = product.product_id;

    this.editProduct = {
      sku: product.sku || '',
      name: product.name || '',
      category: product.category?.name || '',
      supplier: product.supplier?.name || '',
      price: product.price
    };
  }

  // Save Edited Product
  /** Validates and saves edited product details. */
  saveEdit() {
    if (!this.auth.isLoggedIn()) {
      this.editMessage = 'Please log in first.';
      return;
    }

    if (
      !this.editProduct.name.trim() ||
      !this.editProduct.sku.trim() ||
      !this.editProduct.category.trim() ||
      !this.editProduct.supplier.trim() ||
      !Number.isFinite(Number(this.editProduct.price)) ||
      Number(this.editProduct.price) < 0
    ) {
      this.editMessage = 'Please enter valid product details.';
      return;
    }

    const data = {
      sku: this.editProduct.sku,
      name: this.editProduct.name,
      category: {
        name: this.editProduct.category
      },
      supplier: {
        name: this.editProduct.supplier
      },
      price: Number(this.editProduct.price)
    };

    this.savingEdit = true;

    this.http.put<any>(
      '/api/v1.0/products/' +
      encodeURIComponent(this.editingProductId),
      data,
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: (updatedProduct) => {
        this.products = this.products.map(p =>
          p.product_id === this.editingProductId
            ? updatedProduct
            : p
        );

        this.searchProducts();
        this.editingProductId = '';
        this.editMessage = 'Product updated successfully!';
        this.savingEdit = false;

        this.cdr.markForCheck();
      },
      error: (error) => {
        this.editMessage =
          error.error?.error || 'Update failed.';

        this.savingEdit = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Delete Product
  /**
   * Confirms and deletes the selected product.
   * @param product Selected product record.
   */
  deleteProduct(product: any) {
    if (!confirm('Delete ' + product.name + '?')) {
      return;
    }

    this.deletingId = product.product_id;

    this.http.delete<any>(
      '/api/v1.0/products/' +
      encodeURIComponent(product.product_id),
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: () => {
        this.products = this.products.filter(
          p => p.product_id !== product.product_id
        );

        this.searchProducts();

        this.editMessage = 'Product deleted successfully!';
        this.deletingId = '';

        this.cdr.markForCheck();
      },
      error: (error) => {
        this.editMessage =
          error.error?.error || 'Delete failed.';

        this.deletingId = '';
        this.cdr.markForCheck();
      }
    });
  }

  // Search all database products
  /** Searches the database using the product search endpoint. */
  searchDatabase() {
    const term = this.searchTerm.trim();

    if (!term) {
      this.clearSearch();
      return;
    }

    this.errorMessage = '';
    this.isSearching = true;

    this.http.get<any>(
      '/api/v1.0/products/search',
      {
        params: { name: term },
        headers: this.auth.getAuthHeaders()
      }
    ).subscribe({
      next: (data) => {
        if (
          this.searchTerm.trim() !== term ||
          !this.isSearching
        ) {
          return;
        }

        this.filteredProducts = Array.isArray(data)
          ? data
          : data.products ?? [];

        this.cdr.markForCheck();
      },
      error: (error) => {
        if (
          this.searchTerm.trim() !== term ||
          !this.isSearching
        ) {
          return;
        }

        console.error('Search error:', error);
        this.errorMessage = 'Unable to search products.';

        this.cdr.markForCheck();
      }
    });
  }

  // Show All Products
  /** Clears the search and restores the standard product list. */
  clearSearch() {
    this.searchTerm = '';
    this.isSearching = false;
    this.errorMessage = '';

    this.filteredProducts = [...this.products];

    if (this.products.length === 0) {
      this.loadProducts(1);
    } else {
      this.cdr.markForCheck();
    }
  }

  // Show Low Stock Products
  /** Retrieves products from the low-stock endpoint. */
  showLowStock() {
    this.searchTerm = '';
    this.errorMessage = '';
    this.isSearching = true;

    this.http.get<any>(
      '/api/v1.0/products/low-stock',
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: (data) => {
        this.filteredProducts = Array.isArray(data)
          ? data
          : data.products ??
          data.low_stock_products ??
          [];

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error(error);

        this.errorMessage =
          'Unable to load low stock products.';

        this.isSearching = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Show Out of Stock Products
  /**
   * Retrieves product pages and filters products with zero stock.
   * @param page Requested page number.
   * @param allProducts Previously retrieved products.
   */
  showOutOfStock(page = 1, allProducts: any[] = []) {
    this.isSearching = true;
    this.searchTerm = '';
    this.errorMessage = '';

    this.http.get<any>(
      `/api/v1.0/products?pn=${page}&ps=100`,
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: (data) => {
        if (!this.isSearching || this.searchTerm.trim()) return;

        const products = Array.isArray(data)
          ? data
          : data.products ?? [];

        const combined = [...allProducts, ...products];

        if (products.length === 100) {
          this.showOutOfStock(page + 1, combined);
        } else {
          this.filteredProducts = combined.filter(
            product => Number(product.stock?.quantity ?? 0) === 0
          );

          this.cdr.markForCheck();
        }
      },
      error: (error) => {
        if (!this.isSearching || this.searchTerm.trim()) return;

        console.error(error);
        this.errorMessage = 'Unable to load out of stock products.';
        this.cdr.markForCheck();
      }
    });
  }

  // Open Stock Update Form
  /**
   * Prepares the stock adjustment form.
   * @param product Selected product record.
   */
  openStockForm(product: any) {
    this.selectedStockProduct = product;
    this.stockMessage = '';

    this.stockChange = {
      type: 'received',
      quantity: 1,
      warehouse:
        product.stock?.locations?.[0]?.warehouse || '',
      reason: ''
    };
  }

  // Save Stock Update
  /** Validates and submits a stock movement to the API. */
  saveStock() {
    const quantity = Number(this.stockChange.quantity);

    if (
      !this.selectedStockProduct ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      !this.stockChange.warehouse
    ) {
      this.stockMessage =
        'Please enter valid stock details.';
      return;
    }

    const product = this.selectedStockProduct;

    const data = {
      type: this.stockChange.type,
      quantity: quantity,
      warehouse: this.stockChange.warehouse,
      reason: this.stockChange.reason
    };

    this.stockSaving = true;
    this.stockMessage = '';

    this.http.put<any>(
      '/api/v1.0/products/' +
      encodeURIComponent(product.product_id) +
      '/stock',
      data,
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: (result) => {
        const change =
          data.type === 'sold' ? -quantity : quantity;

        product.stock.quantity = result.new_quantity;

        const location = product.stock.locations?.find(
          (item: any) =>
            item.warehouse === data.warehouse
        );

        if (location) {
          location.quantity += change;
        }

        this.stockMessage = 'Stock updated successfully!';
        this.stockSaving = false;
        this.selectedStockProduct = null;

        this.cdr.markForCheck();
      },
      error: (error) => {
        this.stockMessage =
          error.error?.error ||
          'Unable to update stock.';

        this.stockSaving = false;
        this.cdr.markForCheck();
      }
    });
  }

  // View Stock History
  /**
   * Retrieves stock movement history for a product.
   * @param product Selected product record.
   */
  viewStockHistory(product: any) {
    this.selectedHistoryProduct = product.product_id;
    this.stockMovements = [];
    this.historyMessage = '';

    this.http.get<any>(
      '/api/v1.0/products/' +
      encodeURIComponent(product.product_id) +
      '/stock-movements?pn=1&ps=100',
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: (data) => {
        this.stockMovements =
          data.stock_movements ?? [];

        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error(error);

        this.historyMessage =
          'Unable to load stock history.';

        this.cdr.markForCheck();
      }
    });
  }
}
