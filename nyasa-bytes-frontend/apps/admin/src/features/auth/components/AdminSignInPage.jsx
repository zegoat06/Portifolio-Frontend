import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '@shared/app/useApp.js'
import { ApiError } from '@shared/api/httpClient.js'
import { validateSignInForm } from '@shared/lib/validation.js'
import { Logo } from '@shared/components/common/Logo.jsx'
import { FormField } from '@shared/components/common/FormField.jsx'
import { Button } from '@shared/components/common/Button.jsx'
import { getPublicSiteUrl } from '@shared/lib/urls.js'

export function AdminSignInPage() {
  const { signIn, notify, isLiveApi, api } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/admin'

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showResetInfo, setShowResetInfo] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = validateSignInForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    setAuthError('')
    try {
      const session = await signIn(values.email, values.password)
      if (session?.mfaRequired) {
        setAuthError('Multi-factor verification is required for this Administrator account.')
        return
      }
      notify({
        title: `Signed in as ${session.role}`,
        description: 'Welcome to the Nyasa Bytes Content Studio.',
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setAuthError(err.detail)
      } else {
        setAuthError('Unable to sign in. Check your credentials and try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResetClick() {
    setShowResetInfo((v) => !v)
    if (isLiveApi && values.email.trim()) {
      try {
        await api.authApi.requestPasswordReset(values.email.trim())
      } catch {
        // Endpoint always returns 202 when reachable
      }
    }
  }

  return (
    <div className="auth-split">
      <section className="auth-split__brand">
        <a href={getPublicSiteUrl()} aria-label="Back to Nyasa Bytes public site">
          <Logo dark size={34} />
        </a>
        <div className="nb-stack-4" style={{ marginTop: 24 }}>
          <span className="nb-eyebrow nb-eyebrow--light" style={{ marginBottom: 0 }}>
            Nyasa Bytes / Staff workspace
          </span>
          <h1 className="auth-split__headline">The workspace behind Nyasa Bytes.</h1>
          <p className="auth-split__desc">
            Manage services, Academy programmes, community events and enquiries in one place.
          </p>
          <span className="nb-eyebrow nb-eyebrow--muted" style={{ color: '#9ab2be', marginTop: 12 }}>
            Staff access only
          </span>
        </div>
      </section>

      <section className="auth-split__form-wrap">
        <form className="auth-card" onSubmit={handleSubmit} noValidate>
          <div>
            <span className="nb-eyebrow">Account access</span>
            <h1>Sign in</h1>
            <p style={{ color: 'var(--nb-text-muted)', marginTop: 8 }}>
              Use your staff account to continue.
            </p>
          </div>

          {authError && (
            <div className="nb-alert nb-alert--error" role="alert">
              {authError}
            </div>
          )}

          <FormField id="staff-email" label="Work email" required error={errors.email}>
            <input
              id="staff-email"
              type="email"
              className={`nb-input${errors.email ? ' nb-input--error' : ''}`}
              value={values.email}
              maxLength={254}
              onChange={(e) => {
                setValues((v) => ({ ...v, email: e.target.value }))
                if (errors.email) setErrors((err) => ({ ...err, email: '' }))
              }}
              placeholder="name@company.com"
            />
          </FormField>

          <FormField id="staff-password" label="Password" required error={errors.password}>
            <input
              id="staff-password"
              type="password"
              className={`nb-input${errors.password ? ' nb-input--error' : ''}`}
              value={values.password}
              maxLength={128}
              onChange={(e) => {
                setValues((v) => ({ ...v, password: e.target.value }))
                if (errors.password) setErrors((err) => ({ ...err, password: '' }))
              }}
              placeholder="Enter your password"
            />
          </FormField>

          <div>
            <button
              type="button"
              className="nb-link"
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
              onClick={handleResetClick}
            >
              Forgot password?
            </button>
            {showResetInfo && (
              <div className="nb-alert nb-alert--info" style={{ marginTop: 10 }}>
                {isLiveApi
                  ? 'If that email exists, a single-use password reset link has been sent.'
                  : 'Contact your Nyasa Bytes administrator to reset a staff password.'}
              </div>
            )}
          </div>

          <div>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </div>

          {!isLiveApi && (
            <div className="auth-demo-box">
              <strong>Development sign-in:</strong> Any valid email and password signs in locally.
              Use <code>content@...</code> or <code>training@...</code> to preview role labels.
            </div>
          )}

          <p style={{ fontSize: 13, color: 'var(--nb-text-subtle)', borderTop: '1px solid var(--nb-divider)', paddingTop: 16 }}>
            Need access? Contact your Nyasa Bytes administrator.
          </p>
        </form>
      </section>
    </div>
  )
}
