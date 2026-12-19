export type UserRole = 'user' | 'admin';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isConfirmed: boolean;
  tokenVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface JwtPayload {
  _id: string;
  role: UserRole;
  tokenVersion: number;
  iat?: number;
  exp?: number;
}

export interface ApiUsersResponse {
  status: string;
  results: number;
  data: {
    users: IUser[];
  };
}

export interface ApiUserResponse {
  status: string;
  message?: string;
  data: {
    user: IUser;
  };
}

export interface ApiAuthResponse {
  status: string;
  message?: string;
  token?: string;
  data?: {
    user: IUser;
  };
}
