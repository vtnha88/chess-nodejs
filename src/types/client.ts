import type { ReactNode } from 'react'

export type AuthFormProps = {
  title: string;
  description: string;
  usernameField?: ReactNode;
  options?: ReactNode;
  registering?: boolean;
  action: string;
  prompt: string;
  switchLabel: string;
  onSwitch: () => void;
  onSubmit?: (data: FormData) => Promise<void>;
}

export type LoginFormData = {
  email: string;
  password: string;
}

export type RegisterFormData = LoginFormData & {
  username: string;
}
