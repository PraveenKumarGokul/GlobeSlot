export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency
  }).format(amount)
}

export function formatUserName(user) {
  if (!user) return ''
  return user.name || user.fullName || user.email || 'User'
}
