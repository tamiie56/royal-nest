// Demo-only accounts kept in this browser. Replace with server-side auth before launch.
export interface User {
  name: string
  phone: string
  email: string
  hash: string
}
const USERS = 'royal-nest-users'
const SESSION = 'royal-nest-session'

const users = (): User[] => {
  try {
    return JSON.parse(localStorage.getItem(USERS) ?? '[]')
  } catch {
    return []
  }
}
const digest = async (text: string) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))),
    b => b.toString(16).padStart(2, '0'),
  ).join('')

export const getUser = () => users().find(u => u.email === localStorage.getItem(SESSION))
export const signOut = () => localStorage.removeItem(SESSION)

export async function signUp(name: string, phone: string, email: string, password: string) {
  const id = email.trim().toLowerCase()
  if (users().some(u => u.email === id))
    return 'An account with this email already exists. Sign in instead.'
  localStorage.setItem(
    USERS,
    JSON.stringify([
      ...users(),
      { name: name.trim(), phone: phone.trim(), email: id, hash: await digest(id + password) },
    ]),
  )
  localStorage.setItem(SESSION, id)
  return ''
}

export async function signIn(email: string, password: string) {
  const id = email.trim().toLowerCase()
  const hash = await digest(id + password)
  if (!users().some(u => u.email === id && u.hash === hash))
    return 'Email or password is incorrect.'
  localStorage.setItem(SESSION, id)
  return ''
}
