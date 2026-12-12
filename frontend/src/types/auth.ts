export type UserRole = "guest" | "host" | "admin";

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface RegisterData {
  full_name: string;
  email: string;
  password: string;
  role: UserRole;
}
