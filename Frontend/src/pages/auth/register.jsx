import { useState } from 'react'
import { Link } from 'react-router-dom'

import bgImage from '../../assets/bgImage.png'
import vaultLogo from '../../assets/v.svg'
import arrowIcon from '../../assets/arrow.svg'
import eyeIcon from '../../assets/eye.svg'
import googleIcon from '../../assets/google.svg'

function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleFormInput = (event) => {
    const password = event.currentTarget.elements.password
    const confirmInput = event.currentTarget.elements.confirm

    confirmInput.setCustomValidity(
      confirmInput.value === password.value ? '' : 'Passwords do not match'
    )
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const form = event.currentTarget
    const formData = new FormData(form)
    const name = formData.get('name')
    const email = formData.get('email')
    const password = formData.get('password')

    setLoading(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, password }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.message || 'Registration failed. Please try again.')
        return
      }

      if (result.data?.token) {
        localStorage.setItem('token', result.data.token)
      }

      form.reset()
      setSuccess(`Account created for ${result.data?.user?.email || email}!`)
    } catch {
      setError('Unable to reach the server. Please make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f6f0e6] font-sans leading-[1.6] text-ink">

      {/* Background */}
      <img
        src={bgImage}
        alt=""
        className="pointer-events-none fixed inset-0 h-full w-full object-cover object-bottom"
      />

      {/* Header */}
      <header className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-6 md:px-10 md:py-10">

        <Link to="/" aria-label="Vault home" className="flex items-center">
          <img
            src={vaultLogo}
            alt=""
            className="-mr-1 h-[30px] w-[28px]"
          />
          <span className="font-brand text-[26.4px] leading-none tracking-wide">
            AULT.
          </span>
        </Link>

        <button
          type="button"
          onClick={() => window.history.back()}
          className="flex items-center gap-1 text-sm font-bold"
        >
          <img
            src={arrowIcon}
            alt=""
            className="h-[18px] w-[18px] rotate-180"
          />
          Back
        </button>
      </header>

      {/* Main */}
      <main className="relative flex min-h-screen items-center justify-center px-4 py-24">

        <div className="flex w-full max-w-[448px] flex-col gap-4 rounded-lg border-2 border-ink bg-[#f8f8f8] px-6 py-7 shadow-[5px_6px_0_0_#1a1a1af0,0_12px_24px_0_#1a1a1a29] sm:px-9">

          {/* Heading */}
          <div>
            <h1 className="font-heading text-[30px] font-bold leading-10 tracking-[-0.02em] sm:text-[34px]">
              Create your account
            </h1>

            <p className="mt-[5px] text-base text-muted">
              Start collecting inspiration and building your creative library.
            </p>
          </div>

          {/* Register Form */}
          <form
            onSubmit={handleRegister}
            onInput={handleFormInput}
            className="flex flex-col gap-4"
          >

            <div className="flex flex-col gap-[10px]">

              {/* Full name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold"
                >
                  Full name
                </label>

                <div className="mt-1 flex h-11 items-center rounded-md border-[1.25px] border-ink bg-[#f1f1f1] focus-within:ring-2 focus-within:ring-[#a94305]">

                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                    className="h-full w-full min-w-0 bg-transparent px-[14px] text-sm outline-none placeholder:text-muted"
                  />

                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold"
                >
                  Email address
                </label>

                <div className="mt-1 flex h-11 items-center rounded-md border-[1.25px] border-ink bg-[#f1f1f1] focus-within:ring-2 focus-within:ring-[#a94305]">

                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="h-full w-full min-w-0 bg-transparent px-[14px] text-sm outline-none placeholder:text-muted"
                  />

                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold"
                >
                  Password
                </label>

                <div className="mt-1 flex h-11 items-center rounded-md border-[1.25px] border-ink bg-[#f1f1f1] focus-within:ring-2 focus-within:ring-[#a94305]">

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Create a password"
                    className="h-full w-full min-w-0 bg-transparent px-[14px] text-sm outline-none placeholder:text-muted"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="flex h-10 w-[42px] shrink-0 items-center justify-center"
                  >
                    <img
                      src={eyeIcon}
                      alt=""
                      className="h-5 w-5"
                    />
                  </button>

                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label
                  htmlFor="confirm"
                  className="block text-sm font-semibold"
                >
                  Confirm password
                </label>

                <div className="mt-1 flex h-11 items-center rounded-md border-[1.25px] border-ink bg-[#f1f1f1] focus-within:ring-2 focus-within:ring-[#a94305]">

                  <input
                    id="confirm"
                    name="confirm"
                    type={showConfirm ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    className="h-full w-full min-w-0 bg-transparent px-[14px] text-sm outline-none placeholder:text-muted"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    aria-pressed={showConfirm}
                    className="flex h-10 w-[42px] shrink-0 items-center justify-center"
                  >
                    <img
                      src={eyeIcon}
                      alt=""
                      className="h-5 w-5"
                    />
                  </button>

                </div>
              </div>

            </div>

            {/* Terms */}
            <label className="flex items-center gap-[10px] text-xs font-medium text-muted">
              <input
                type="checkbox"
                required
                className="h-[17px] w-[17px] shrink-0 accent-[#dd5b07]"
              />
              <span>
                I agree to the{' '}
                <a href="#" className="font-semibold text-ink underline">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="font-semibold text-ink underline">
                  Privacy Policy
                </a>
                .
              </span>
            </label>

            {/* Status messages */}
            {error && (
              <p role="alert" className="rounded-md border border-red-600 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            {success && (
              <p role="status" className="rounded-md border border-green-700 bg-green-50 px-3 py-2 text-sm text-green-800">
                {success}
              </p>
            )}

            {/* Buttons */}
            <div className="flex flex-col gap-[10px]">

              <button
                type="submit"
                disabled={loading}
                className="h-11 rounded-full border-[1.5px] border-ink bg-[#dd5b07] text-sm font-bold shadow-[0_2px_0_0_#1a1a1a] active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Creating account...' : 'Create account'}
              </button>

              <div className="flex items-center gap-[11px] text-xs font-medium text-muted">
                <span className="h-px flex-1 bg-[#c6c6c6]" />
                or continue with
                <span className="h-px flex-1 bg-[#c6c6c6]" />
              </div>

              <button
                type="button"
                onClick={() => console.log('Google sign up coming soon')}
                className="flex h-11 items-center justify-center gap-[9px] rounded-full border-[1.25px] border-ink text-sm font-semibold hover:bg-white"
              >
                <img
                  src={googleIcon}
                  alt=""
                  className="h-[18px] w-[18px]"
                />
                Sign up with Google
              </button>

            </div>

          </form>

          {/* Login */}
          <p className="text-center text-sm text-muted">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-ink underline"
            >
              Log in
            </Link>
          </p>

        </div>
      </main>
    </div>
  )
}

export default Register
