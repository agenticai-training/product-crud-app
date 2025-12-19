import type { Product } from '../types/product'

export interface ValidationError {
  field: string
  message: string
}

/**
 * Validates product data according to CES-13 acceptance criteria
 */
export function validateProduct(product: Partial<Product>): ValidationError[] {
  const errors: ValidationError[] = []

  // Title validation
  if (!product.title || product.title.trim().length === 0) {
    errors.push({ field: 'title', message: 'Title is required' })
  } else if (product.title.length > 200) {
    errors.push({ field: 'title', message: 'Title must be 200 characters or less' })
  }

  // Price validation
  if (product.price !== undefined) {
    if (typeof product.price !== 'number' || isNaN(product.price)) {
      errors.push({ field: 'price', message: 'Price must be a valid number' })
    } else if (product.price < 0) {
      errors.push({ field: 'price', message: 'Price must be a positive number (>= 0)' })
    }
  }

  // Description validation
  if (product.description && product.description.length > 1000) {
    errors.push({ field: 'description', message: 'Description must be 1000 characters or less' })
  }

  // Image URL validation
  if (product.image && product.image.trim().length > 0) {
    if (!isValidUrl(product.image)) {
      errors.push({ field: 'image', message: 'Image must be a valid HTTP or HTTPS URL' })
    }
  }

  return errors
}

/**
 * Validates if a string is a valid HTTP/HTTPS URL
 */
export function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(urlString)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Truncates text to specified max length with ellipsis
 */
export function truncateText(text: string | undefined, maxLength: number): string {
  if (!text) return ''
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
}

/**
 * Formats price as currency
 */
export function formatPrice(price: number | undefined): string {
  if (price === undefined || price === null || isNaN(price)) {
    return 'Price N/A'
  }
  return `$${price.toFixed(2)}`
}

/**
 * Sanitizes HTML to prevent XSS attacks (basic implementation)
 */
export function sanitizeHtml(text: string | undefined): string {
  if (!text) return ''
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}
