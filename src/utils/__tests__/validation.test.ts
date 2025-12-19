import { describe, it, expect } from 'vitest'
import { 
  validateProduct, 
  isValidUrl, 
  truncateText, 
  formatPrice,
  sanitizeHtml 
} from '../validation'

describe('validateProduct', () => {
  it('validates title is required', () => {
    const errors = validateProduct({ price: 10 })
    expect(errors).toHaveLength(1)
    expect(errors[0].field).toBe('title')
    expect(errors[0].message).toContain('required')
  })

  it('validates title max length', () => {
    const longTitle = 'x'.repeat(201)
    const errors = validateProduct({ title: longTitle, price: 10 })
    expect(errors.some(e => e.field === 'title' && e.message.includes('200'))).toBe(true)
  })

  it('validates price is positive', () => {
    const errors = validateProduct({ title: 'Product', price: -5 })
    expect(errors.some(e => e.field === 'price' && e.message.includes('positive'))).toBe(true)
  })

  it('validates description max length', () => {
    const longDesc = 'x'.repeat(1001)
    const errors = validateProduct({ title: 'Product', price: 10, description: longDesc })
    expect(errors.some(e => e.field === 'description' && e.message.includes('1000'))).toBe(true)
  })

  it('validates image URL format', () => {
    const errors = validateProduct({ title: 'Product', price: 10, image: 'not-a-url' })
    expect(errors.some(e => e.field === 'image')).toBe(true)
  })

  it('passes validation for valid product', () => {
    const errors = validateProduct({
      title: 'Valid Product',
      price: 19.99,
      description: 'A valid description',
      image: 'https://example.com/image.jpg'
    })
    expect(errors).toHaveLength(0)
  })
})

describe('isValidUrl', () => {
  it('accepts valid HTTP URLs', () => {
    expect(isValidUrl('http://example.com')).toBe(true)
  })

  it('accepts valid HTTPS URLs', () => {
    expect(isValidUrl('https://example.com/path/to/image.jpg')).toBe(true)
  })

  it('rejects invalid URLs', () => {
    expect(isValidUrl('not-a-url')).toBe(false)
    expect(isValidUrl('ftp://example.com')).toBe(false)
    expect(isValidUrl('')).toBe(false)
  })
})

describe('truncateText', () => {
  it('truncates text longer than max length', () => {
    const result = truncateText('This is a long text', 10)
    expect(result).toBe('This is a ...')
  })

  it('keeps text shorter than max length', () => {
    const result = truncateText('Short', 10)
    expect(result).toBe('Short')
  })

  it('handles undefined text', () => {
    const result = truncateText(undefined, 10)
    expect(result).toBe('')
  })
})

describe('formatPrice', () => {
  it('formats price with 2 decimals', () => {
    expect(formatPrice(10)).toBe('$10.00')
    expect(formatPrice(19.99)).toBe('$19.99')
    expect(formatPrice(0)).toBe('$0.00')
  })

  it('handles undefined price', () => {
    expect(formatPrice(undefined)).toBe('Price N/A')
  })

  it('handles NaN', () => {
    expect(formatPrice(NaN)).toBe('Price N/A')
  })
})

describe('sanitizeHtml', () => {
  it('escapes HTML special characters', () => {
    const result = sanitizeHtml('<script>alert("xss")</script>')
    expect(result).not.toContain('<script>')
    expect(result).toContain('&lt;script&gt;')
  })

  it('handles undefined text', () => {
    expect(sanitizeHtml(undefined)).toBe('')
  })
})
