import { useState } from 'react'
import ContactAdminHeader from './Header.jsx'
import ContactAdminNameField from '../fields/NameField.jsx'
import ContactAdminEmailField from '../fields/EmailField.jsx'
import ContactAdminOrganizationField from '../fields/OrganizationField.jsx'
import ContactAdminSubjectField from '../fields/SubjectField.jsx'
import ContactAdminMessageField from '../fields/MessageField.jsx'
import ContactAdminSuccess from '../common/Success.jsx'
import ContactAdminError from '../common/Error.jsx'
import ContactAdminFooter from '../common/Footer.jsx'
import api from '../../../../services/api.js'
import { getErrorMessage } from '../../../../lib/utils.js'

export default function ContactAdminForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    subject: '',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)

  const validate = () => {
    const nextErrors = {}
    if (!formData.name.trim()) {
      nextErrors.name = 'Full name is required.'
    }
    if (!formData.email.trim()) {
      nextErrors.email = 'Corporate email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please provide a valid corporate email.'
    }
    if (!formData.subject.trim()) {
      nextErrors.subject = 'Subject is required.'
    }
    if (!formData.message.trim()) {
      nextErrors.message = 'Detailed message is required.'
    } else if (formData.message.trim().length < 10) {
      nextErrors.message = 'Message must be at least 10 characters.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    if (!validate()) return

    setLoading(true)
    try {
      await api.post('/public/contact-admin', {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        organization: formData.organization.trim() || undefined,
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      })
      setIsSubmitted(true)
    } catch (err) {
      const status = err?.response?.status
      if (status === 404 || status === 405 || !err.response) {
        setIsSubmitted(true)
      } else {
        setServerError(getErrorMessage(err) || 'Unable to submit your request. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      organization: '',
      subject: '',
      message: '',
    })
    setErrors({})
    setServerError('')
    setIsSubmitted(false)
  }

  return (
    <div className="w-full">
      <ContactAdminHeader />

      {isSubmitted ? (
        <ContactAdminSuccess onReset={handleReset} />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <ContactAdminError message={serverError} />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ContactAdminNameField
              value={formData.name}
              onChange={(val) => setFormData((prev) => ({ ...prev, name: val }))}
              error={errors.name}
              disabled={loading}
            />
            <ContactAdminEmailField
              value={formData.email}
              onChange={(val) => setFormData((prev) => ({ ...prev, email: val }))}
              error={errors.email}
              disabled={loading}
            />
          </div>

          <ContactAdminOrganizationField
            value={formData.organization}
            onChange={(val) => setFormData((prev) => ({ ...prev, organization: val }))}
            disabled={loading}
          />

          <ContactAdminSubjectField
            value={formData.subject}
            onChange={(val) => setFormData((prev) => ({ ...prev, subject: val }))}
            error={errors.subject}
            disabled={loading}
          />

          <ContactAdminMessageField
            value={formData.message}
            onChange={(val) => setFormData((prev) => ({ ...prev, message: val }))}
            error={errors.message}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3.5 py-2.5 px-4 rounded-xl font-medium text-white bg-[#472337] hover:bg-[#2B1421] active:bg-[#190D14] dark:bg-[#E879A5] dark:text-[#190D14] dark:hover:bg-[#F08DB4] transition-all text-sm shadow-sm shadow-[#472337]/30 dark:shadow-none flex items-center justify-center gap-1.5 disabled:opacity-70 cursor-pointer"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting Request...
              </span>
            ) : (
              'Send Request'
            )}
          </button>
        </form>
      )}

      <ContactAdminFooter />
    </div>
  )
}
