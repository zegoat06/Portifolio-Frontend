// Form validation helpers for Nyasa Bytes

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const FIELD_LIMITS = {
  title: 120,
  slug: 160,
  shortDescription: 300,
  body: 5000,
  name: 120,
  email: 254,
  message: 5000,
  fee: 50,
  duration: 80,
  date: 80,
  url: 2048,
  altText: 300,
  technology: 300,
}

function overLimit(value, limit) {
  return String(value || '').length > limit
}

export function isValidEmail(value) {
  return EMAIL_RE.test(String(value || '').trim())
}

export function isValidSlug(value) {
  return SLUG_RE.test(String(value || '').trim())
}

export function validateContactForm(values) {
  const errors = {}
  if (!values.fullName?.trim()) errors.fullName = 'Enter your full name.'
  if (!values.email?.trim()) {
    errors.email = 'Enter your email address.'
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!values.message?.trim()) errors.message = 'Tell us how we can help.'
  if (overLimit(values.fullName, FIELD_LIMITS.name)) errors.fullName = 'Keep your name to 120 characters.'
  if (overLimit(values.email, FIELD_LIMITS.email)) errors.email = 'Keep your email to 254 characters.'
  if (overLimit(values.message, FIELD_LIMITS.message)) errors.message = 'Keep your message to 5000 characters.'
  if (!values.consent) errors.consent = 'Please agree to be contacted about this enquiry.'
  return errors
}

export function validateProjectEnquiryForm(values) {
  const errors = {}
  if (!values.fullName?.trim()) errors.fullName = 'Enter your full name.'
  if (!values.email?.trim()) {
    errors.email = 'Enter your email address.'
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!values.brief?.trim()) errors.brief = 'Describe the problem you are trying to solve.'
  if (!values.consent) errors.consent = 'Please agree to be contacted about this enquiry.'
  return errors
}

export function validateCourseRegistrationForm(values) {
  const errors = {}
  if (!values.fullName?.trim()) errors.fullName = 'Enter your full name.'
  if (!values.email?.trim()) {
    errors.email = 'Enter your email address.'
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!values.consent) errors.consent = 'Please agree to be contacted about this registration.'
  return errors
}

export function validateSignInForm(values) {
  const errors = {}
  if (!values.email?.trim()) {
    errors.email = 'Enter your work email.'
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid work email address.'
  }
  if (!values.password?.trim()) errors.password = 'Enter your password.'
  return errors
}

export function validateServiceForm(values) {
  const errors = {}
  if (!values.title?.trim()) errors.title = 'Add a service title.'
  if (overLimit(values.title, FIELD_LIMITS.title)) errors.title = 'Keep the title to 120 characters.'
  if (!values.slug?.trim()) {
    errors.slug = 'Add a URL slug.'
  } else if (!isValidSlug(values.slug)) {
    errors.slug = 'Use lowercase letters, numbers, and hyphens only.'
  }
  if (!values.shortDescription?.trim()) errors.shortDescription = 'Add a short description.'
  if (overLimit(values.shortDescription, FIELD_LIMITS.shortDescription)) {
    errors.shortDescription = 'Keep the short description to 300 characters.'
  }
  if (overLimit(values.detailedExplanation, FIELD_LIMITS.body)) {
    errors.detailedExplanation = 'Keep the detailed explanation to 5000 characters.'
  }
  return errors
}

export function validateCourseForm(values) {
  const errors = {}
  if (!values.title?.trim()) errors.title = 'Add a course title.'
  if (overLimit(values.title, FIELD_LIMITS.title)) errors.title = 'Keep the title to 120 characters.'
  if (!values.slug?.trim()) {
    errors.slug = 'Add a URL slug.'
  } else if (!isValidSlug(values.slug)) {
    errors.slug = 'Use lowercase letters, numbers, and hyphens only.'
  }
  if (!values.shortDescription?.trim()) errors.shortDescription = 'Add a short description.'
  if (overLimit(values.shortDescription, FIELD_LIMITS.shortDescription)) {
    errors.shortDescription = 'Keep the short description to 300 characters.'
  }
  if (!values.duration?.trim()) errors.duration = 'Add a duration.'
  return errors
}

export function validateEventForm(values) {
  const errors = {}
  if (!values.title?.trim()) errors.title = 'Add an event title.'
  if (overLimit(values.title, FIELD_LIMITS.title)) errors.title = 'Keep the title to 120 characters.'
  if (overLimit(values.shortDescription, FIELD_LIMITS.shortDescription)) {
    errors.shortDescription = 'Keep the description to 300 characters.'
  }
  if (overLimit(values.registrationLink, FIELD_LIMITS.url)) {
    errors.registrationLink = 'Keep the registration link to 2048 characters.'
  }
  return errors
}

export function validateProjectForm(values) {
  const errors = {}
  if (!values.name?.trim()) errors.name = 'Add a project name.'
  if (overLimit(values.name, FIELD_LIMITS.title)) errors.name = 'Keep the name to 120 characters.'
  if (overLimit(values.problem, FIELD_LIMITS.shortDescription)) {
    errors.problem = 'Keep the problem summary to 300 characters.'
  }
  if (overLimit(values.solution, FIELD_LIMITS.shortDescription)) {
    errors.solution = 'Keep the solution summary to 300 characters.'
  }
  if (overLimit(values.technologies, FIELD_LIMITS.technology)) {
    errors.technologies = 'Keep the technology list to 300 characters.'
  }
  return errors
}
