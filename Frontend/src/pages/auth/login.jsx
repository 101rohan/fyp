
import { useState } from 'react'
import { Link } from 'react-router-dom'

import bgImage from '../../assets/bgImage.png'
import vaultLogo from '../../assets/v.svg'
import arrowIcon from '../../assets/arrow.svg'
import eyeIcon from '../../assets/eye.svg'
import googleIcon from '../../assets/google.svg'

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const formData = new FormData(event.currentTarget)
    const email = formData.get('email')
    const password = formData.get('password')

    setLoading(true)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        setError(result.message || 'Login failed. Please try again.')
        return
      }

      if (result.data?.token) {
        localStorage.setItem('token', result.data.token)
      }

      setSuccess(`Welcome back, ${result.data?.user?.name || 'user'}!`)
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

        <div className="flex w-full max-w-[448px] flex-col gap-[26px] rounded-lg border-2 border-ink bg-[#f8f8f8] p-6 shadow-[5px_6px_0_0_#1a1a1af0,0_12px_24px_0_#1a1a1a29] sm:p-9">

          {/* Heading */}
          <div>
            <h1 className="text-[34px] font-bold leading-[46px] tracking-[-0.0525em] sm:text-[42px]">
              Welcome back.
            </h1>

            <p className="mt-[7px] text-base text-muted">
              Your creative space is waiting for you.
            </p>
          </div>

          {/* Login Form */}
          <form
            onSubmit={handleLogin}
            className="flex flex-col gap-[26px]"
          >

            <div className="flex flex-col gap-4">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="text-sm font-semibold"
                >
                  Email address
                </label>

                <div className="mt-[7px] flex h-[50px] items-center rounded-md border-[1.25px] border-ink bg-[#f1f1f1] focus-within:ring-2 focus-within:ring-[#a94305]">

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

                <div className="flex items-center justify-between font-semibold">

                  <label
                    htmlFor="password"
                    className="text-sm"
                  >
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-xs text-[#a94305] underline"
                  >
                    Forgot password?
                  </Link>

                </div>

                <div className="mt-[7px] flex h-[50px] items-center rounded-md border-[1.25px] border-ink bg-[#f1f1f1] focus-within:ring-2 focus-within:ring-[#a94305]">

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="h-full w-full min-w-0 bg-transparent px-[14px] text-sm outline-none placeholder:text-muted"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="flex h-[46px] w-[46px] shrink-0 items-center justify-center"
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
            <div className="flex flex-col gap-[14px]">

              <button
                type="submit"
                disabled={loading}
                className="h-12 rounded-full border-[1.5px] border-ink bg-[#dd5b07] text-sm font-bold shadow-[0_2px_0_0_#1a1a1a] active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Logging in...' : 'Log in'}
              </button>

              <div className="flex items-center gap-[11px] text-xs font-medium text-muted">
                <span className="h-px flex-1 bg-[#c6c6c6]" />
                or
                <span className="h-px flex-1 bg-[#c6c6c6]" />
              </div>

              <button
                type="button"
                onClick={() => console.log('Google login coming soon')}
                className="flex h-12 items-center justify-center gap-[9px] rounded-full border-[1.25px] border-ink text-sm font-semibold hover:bg-white"
              >
                <img
                  src={googleIcon}
                  alt=""
                  className="h-[18px] w-[18px]"
                />
                Continue with Google
              </button>

            </div>

          </form>

          {/* Signup */}
          <p className="text-center text-sm text-muted">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-bold text-ink underline"
            >
              Sign up
            </Link>
          </p>

        </div>
      </main>
    </div>
  )
}

export default Login
