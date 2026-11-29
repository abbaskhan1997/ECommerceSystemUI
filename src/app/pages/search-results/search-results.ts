import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SearchService } from '../../services/search-service';
import { of } from 'rxjs';
import { map, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-search-results',
  imports: [],
  templateUrl: './search-results.html',
  styleUrl: './search-results.css',
})
export class SearchResults {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private searchService = inject(SearchService);
  private destroyRef = inject(DestroyRef);

  searchText = signal('');
  searchResults = signal<any>(null);
  isLoading = signal(false);
  errorMessage = signal('');

  totalResults = computed(() => {
    const results = this.searchResults();

    if (!results) {
      return 0;
    }

    return results.schools.length +
           results.classes.length +
           results.categories.length +
           results.products.length;
  });

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        map(params => (params.get('search') ?? '').trim()),
        distinctUntilChanged(),

        switchMap(search => {
          this.searchText.set(search);
          this.searchResults.set(null);
          this.errorMessage.set('');
          this.isLoading.set(false);

          if (!search) {
            return of(null);
          }

          this.isLoading.set(true);

          return this.searchService.globalSearch(search).pipe(
            catchError(() => {
              this.errorMessage.set('Failed to load search results.');
              return of(null);
            })
          );
        }),

        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(response => {
        this.searchResults.set(response);
        this.isLoading.set(false);
      });
  }

  openSchool(school: any): void {
    this.router.navigate(['/classes'], {
      queryParams: {
        schoolId: school.id
      }
    });
  }

  openClass(schoolClass: any): void {
    this.router.navigate(['/categories'], {
      queryParams: {
        schoolId: schoolClass.schoolId,
        schoolClassId: schoolClass.id
      }
    });
  }

  openCategory(category: any): void {
    this.router.navigate(['/products'], {
      queryParams: {
        categoryId: category.id,
        schoolId: category.schoolId,
        schoolClassId: category.schoolClassId
      }
    });
  }

  openProduct(product: any): void {
    this.router.navigate(['/products', product.id]);
  }
}