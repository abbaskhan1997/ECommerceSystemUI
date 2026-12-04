import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user-service';

@Component({
  selector: 'app-user-profile',
  imports: [FormsModule],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.css',
})
export class UserProfile {
  // Inject UserService
  private userService = inject(UserService);

  // Store customer profile information
  name = '';
  email = '';
  role = '';

  // Manage loading and saving states
  isLoading = signal(true);
  isSaving = signal(false);

  // Store success and error messages
  successMessage = signal('');
  errorMessage = signal('');

  // Load profile when the page opens
  ngOnInit(): void {
    this.loadProfile();
  }

  // Get customer profile from backend
  loadProfile(): void {
    this.isLoading.set(true);

    this.userService.getProfile().subscribe({
      next: (response: any) => {
        this.name = response.name;
        this.email = response.email;
        this.role = response.role;

        this.isLoading.set(false);
      },

      error: () => {
        this.errorMessage.set('Failed to load profile');
        this.isLoading.set(false);
      },
    });
  }

  // Update customer profile
  updateProfile(): void {
    // Clear previous messages
    this.successMessage.set('');
    this.errorMessage.set('');

    // Prevent empty fields
    if (!this.name.trim() || !this.email.trim()) {
      this.errorMessage.set('Name and email are required');
      return;
    }

    // Prevent duplicate requests
    if (this.isSaving()) {
      return;
    }

    this.isSaving.set(true);

    // Prepare updated profile data
    const data = {
      name: this.name.trim(),
      email: this.email.trim(),
    };

    // Send updated data to backend
    this.userService.updateProfile(data).subscribe({
      next: (response: any) => {
        this.name = response.name;
        this.email = response.email;

        this.successMessage.set('Profile updated successfully');
        this.isSaving.set(false);
      },

      error: (err) => {
        if (typeof err.error === 'string') {
          this.errorMessage.set(err.error);
        } else if (err.error?.errors) {
          const errors = Object.values(err.error.errors).flat().join(' ');

          this.errorMessage.set(errors);
        } else {
          this.errorMessage.set('Failed to update profile');
        }

        this.isSaving.set(false);
      },
    });
  }
}
