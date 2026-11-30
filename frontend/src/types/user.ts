// Types de usuário (frontend)

export interface SafeUser {
  id: string;
  login: string;
  name?: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  user: SafeUser;
  stats: {
    ownedCourses: number;
    sharedCourses: number;
    totalLessons: number;
  };
}

export interface LoginCredentials {
  login: string;
  password: string;
}

export interface RegisterData {
  login: string;
  password: string;
  name?: string;
  confirmPassword: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateProfileData {
  name?: string;
  avatarUrl?: string;
}
