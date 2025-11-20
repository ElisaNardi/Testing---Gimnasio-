// src/app/auth/roles.ts
// Constantes para role ids según seed del backend
export const ROLE = {
  PROFESOR: 1,
  CLIENTE: 2,
} as const;

export type RoleId = typeof ROLE[keyof typeof ROLE];
