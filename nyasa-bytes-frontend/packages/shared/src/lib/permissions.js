export const ROLE_PERMISSIONS = {
  Administrator: ['overview', 'services', 'training', 'registrations', 'community', 'projects', 'content', 'enquiries', 'media', 'settings'],
  'Content Manager': ['overview', 'services', 'training', 'community', 'projects', 'content', 'media'],
  'Training Manager': ['overview', 'training', 'registrations', 'community'],
  'Enquiry Manager': ['overview', 'enquiries'],
}

export function canAccessRole(role, permission) {
  if (role === 'Administrator') return true
  return ROLE_PERMISSIONS[role]?.includes(permission) || false
}
