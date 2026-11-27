/** The signed-in user, as returned by the backend (`toPublicUser`). */
export type User = {
  id: string;
  email: string | null;
  name: string | null;
  role: 'user' | 'admin';
  createdAt: string;
};

/** Response of `POST /auth/google` and `POST /auth/apple`. */
export type SignInResponse = {
  token: string;
  expiresAt: string;
  user: User;
};

export type Session = {
  token: string;
  expiresAt: string;
  user: User;
};
