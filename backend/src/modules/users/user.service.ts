// Service de Users

import { userRepository } from './user.repository';
import type { SafeUser, UserProfileResponse } from './user.types';

export class UserService {
  async search(query: string, currentUserId: string) {
    return userRepository.search(query, currentUserId);
  }

  async getProfile(userId: string): Promise<UserProfileResponse> {
    const profile = await userRepository.findProfile(userId);
    if (!profile) {
      throw new Error('Usuário não encontrado');
    }
    return profile;
  }

  async updateProfile(
    userId: string,
    data: { name?: string; avatarUrl?: string }
  ): Promise<SafeUser> {
    return userRepository.update(userId, data);
  }
}

export const userService = new UserService();
