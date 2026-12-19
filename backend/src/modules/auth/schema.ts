import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Укажите корректный email'),
  password: z.string().min(6, 'Пароль не короче 6 символов').max(72, 'Пароль не длиннее 72 символов'),
  name: z.string().trim().min(2, 'Имя не короче 2 символов').max(80, 'Имя не длиннее 80 символов'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Укажите корректный email'),
  password: z.string().min(1, 'Введите пароль'),
});

export type RegisterBody = z.infer<typeof registerSchema>;
export type LoginBody = z.infer<typeof loginSchema>;
