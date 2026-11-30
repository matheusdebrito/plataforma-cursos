// Types do módulo Users

import { User } from '@prisma/client';

export interface UpdateProfileDTO {
  name?: string;
  avatarUrl?: string;
}

export interface UserStats {
  ownedCourses: number;
  sharedCourses: number;
  totalLessons: number;
}

export type SafeUser = Omit<User, 'passwordHash'>;

export interface UserProfileResponse {
  user: SafeUser;
  stats: UserStats;
}
