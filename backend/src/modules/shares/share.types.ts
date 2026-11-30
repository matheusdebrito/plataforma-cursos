// Types do módulo Shares

import { User } from '@prisma/client';

export interface ShareCourseDTO {
  userId: string;
  permission: 'VIEW' | 'EDIT';
}

export interface ShareResponse {
  courseId: string;
  userId: string;
  permission: 'VIEW' | 'EDIT';
  sharedAt: Date;
  user: Pick<User, 'id' | 'login' | 'name' | 'avatarUrl'>;
}
