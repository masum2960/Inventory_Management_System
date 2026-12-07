
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Auth } from '../services/auth';

/** Manages product categories using the inventory API. */
@Component({
  selector: 'app-categories',
  imports: [FormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories implements OnInit {

  /** Category records returned by the API. */
  categories: any[] = [];
  /** Categories matching the current search. */
  filteredCategories: any[] = [];
  /** Current category search term. */
  searchTerm = '';
  /** Displays category loading errors. */
  errorMessage = '';
  /** Feedback from category operations. */
  message = '';

  /** Controls visibility of the category form. */
  showForm = false;
  /** Identifier of the category being edited. */
  editingId = '';
  /** Indicates whether a save operation is running. */
  saving = false;
  /** Identifier of the category being deleted. */
  deletingId = '';

  /** Category details entered in the form. */
  formData = {
    category_id: '',
    name: '',
    slug: '',
    description: ''
  };

  /** Current category page number. */
  pageNumber = 1;
/** Number of categories displayed per page. */
pageSize = 10;

/** Returns categories for the current page. */
get pagedCategories() {
  const start = (this.pageNumber - 1) * this.pageSize;
  return this.filteredCategories.slice(start, start + this.pageSize);
}

/** Moves to the next category page. */
nextPage() {
  if (this.pageNumber * this.pageSize < this.filteredCategories.length) {
    this.pageNumber++;
  }
}

/** Moves to the previous category page. */
previousPage() {
  if (this.pageNumber > 1) {
    this.pageNumber--;
  }
}

  /**
   * Initialises category management dependencies.
   * @param http Angular HTTP client.
   * @param auth Authentication service.
   * @param cdr Angular change detector.
   */
  constructor(
    private http: HttpClient,
    public auth: Auth,
    private cdr: ChangeDetectorRef
  ) {}

  /** Loads categories when the component starts. */
  ngOnInit() {
    this.loadCategories();
  }

  /** Retrieves categories from the API. */
  loadCategories() {
    this.http.get<any[]>('/api/v1.0/categories', {
      headers: this.auth.getAuthHeaders()}).subscribe({
      next: (data) => {
        this.categories = data;
        this.searchCategories();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Unable to load categories.';
        this.cdr.markForCheck();
      }
    });
  }

  /** Filters categories by name and resets pagination. */
  searchCategories() {
    const term = this.searchTerm.toLowerCase().trim();

    this.filteredCategories = this.categories.filter(category =>
      category.name?.toLowerCase().includes(term)
    );
    this.pageNumber = 1;
  }

  /** Opens an empty category creation form. */
  addCategory() {
    this.editingId = '';
    this.showForm = true;
    this.message = '';

    this.formData = {
      category_id: '',
      name: '',
      slug: '',
      description: ''
    };
  }

  /**
   * Loads category details into the edit form.
   * @param category Selected category record.
   */
  editCategory(category: any) {
    this.editingId = category.category_id;
    this.showForm = true;
    this.message = '';

    this.formData = {
      category_id: category.category_id,
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || ''
    };
  }

  /** Validates and saves category information. */
  saveCategory() {
    if (!this.formData.category_id.trim() ||
        !this.formData.name.trim()) {
      this.message = 'Category ID and Name are required.';
      return;
    }

    const data = {
      category_id: this.formData.category_id.trim(),
      name: this.formData.name.trim(),
      slug: this.formData.slug.trim(),
      description: this.formData.description.trim()
    };

    const url = this.editingId
      ? '/api/v1.0/categories/' + encodeURIComponent(this.editingId)
      : '/api/v1.0/categories';

    this.saving = true;

    const request = this.editingId
      ? this.http.put(url, data, {
          headers: this.auth.getAuthHeaders()
        })
      : this.http.post(url, data, {
          headers: this.auth.getAuthHeaders()
        });

    request.subscribe({
      next: () => {
        this.message = this.editingId
          ? 'Category updated successfully!'
          : 'Category added successfully!';

        this.saving = false;
        this.showForm = false;
        this.editingId = '';
        this.loadCategories();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.message = error.error?.error || 'Unable to save category.';
        this.saving = false;
        this.cdr.markForCheck();
      }
    });
  }

  /**
   * Confirms and deletes a category.
   * @param category Selected category record.
   */
  deleteCategory(category: any) {
    if (!confirm('Delete ' + category.name + '?')) return;

    this.deletingId = category.category_id;

    this.http.delete(
      '/api/v1.0/categories/' +
        encodeURIComponent(category.category_id),
      { headers: this.auth.getAuthHeaders() }
    ).subscribe({
      next: () => {
        this.message = 'Category deleted successfully!';
        this.deletingId = '';
        this.loadCategories();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.message = error.error?.error || 'Unable to delete category.';
        this.deletingId = '';
        this.cdr.markForCheck();
      }
    });
  }
}
