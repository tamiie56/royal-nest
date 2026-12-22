import { useState, type FormEvent } from 'react'
import { signIn, signUp } from './auth'
import Shell from './shared'

export default function AuthPage({ mode }: { mode: 'signin' | 'signup' }) {
  const [error, setError] = useState('')
  const up = mode === 'signup'
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    const failed = up ? await signUp(v.name, v.phone, v.email, v.password) : await signIn(v.email, v.password)
    setError(failed)
    if (!failed) location.assign('/')
  }
  return (
    <Shell>
      <main className="mx-auto min-h-[70vh] max-w-sm px-4 py-12">
        <form className="space-y-3 rounded-xl border-t-4 border-brass bg-white p-6 shadow" onSubmit={submit}>
          <h1 className="font-brand text-3xl text-navy">{up ? 'Create account' : 'Sign in'}</h1>
          {up && <>
            <input name="name" required placeholder="Full name" className="input" />
            <input name="phone" type="tel" required pattern="[+0-9 \-]{7,16}" placeholder="Phone" className="input" />
          </>}
          <input name="email" type="email" required placeholder="Email" className="input" />
          <input name="password" type="password" required minLength={up ? 8 : undefined} autoComplete={up ? 'new-password' : 'current-password'} placeholder={up ? 'Password (8 characters or more)' : 'Password'} className="input" />
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button className="btn w-full">{up ? 'Sign up' : 'Sign in'}</button>
          <p className="text-center text-sm">{up ? 'Already have an account? ' : 'New here? '}<a className="font-semibold underline" href={up ? '/signin' : '/signup'}>{up ? 'Sign in' : 'Sign up'}</a></p>
        </form>
        <p className="mt-6 text-center"><a href="/admin" className="text-xs text-slate-500 underline">Admin Panel</a></p>
      </main>
    </Shell>
  )
}
