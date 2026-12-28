import { supabase } from '../lib/supabase'
import type { RegisterFormData, LoginFormData } from '../types/client'

/** Create a Supabase account with the username stored in user metadata. Email confirmation may delay sign-in. */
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

  if (error?.code === 'user_already_exists' || error?.code === 'email_exists') {
    throw new Error('This email is already registered. Please log in instead.')
  }
  if (error) throw error

  return data
}

/** Sign in with email and password and forward any Supabase error to the login form. */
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

/** Sign out through Supabase so session listeners can return the player to the authentication screen. */
export const logout = async () => {
  const { error } = await supabase.auth.signOut()

  if (error) throw error
}
