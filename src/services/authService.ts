import { supabase } from '../lib/supabase'
import type { RegisterFormData, LoginFormData } from '../types/client'

export const register = async ({
  email,
  password,
  username,
}: RegisterFormData) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username },
    },
  })

  if (error) throw error

  return data
}

export const login = async ({
  email,
  password,
}: LoginFormData) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error

  return data
}

export const logout = async () => {
  const { error } = await supabase.auth.signOut()

  if (error) throw error
}
