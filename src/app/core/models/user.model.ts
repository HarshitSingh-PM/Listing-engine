export type UserRole = 'admin' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  team: 'listing' | 'procurement' | 'inspection';
  avatarColor: string;
  active: boolean;
  createdAt: string;
}
