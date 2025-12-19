import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Product } from '../types/product'
import * as api from '../services/productService'

// CES-13: Enhanced data fetching with caching and error handling
export function useAllProducts() {
  return useQuery<Product[], Error>({
    queryKey: ['products'],
    queryFn: api.fetchAllProducts,
    staleTime: 1000 * 60 * 5, // 5 minutes - data cached for performance
    gcTime: 1000 * 60 * 10, // 10 minutes - keep in cache
    retry: 2, // Retry failed requests twice
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    refetchOnWindowFocus: true, // Refresh when user returns to tab
  })
}

export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Product) => api.createProduct(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
    onError: (error: Error) => {
      console.error('Failed to create product:', error.message)
    },
  })
}

export function useUpdateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Product> }) => api.updateProduct(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
    onError: (error: Error) => {
      console.error('Failed to update product:', error.message)
    },
  })
}

export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.deleteProduct(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
    onError: (error: Error) => {
      console.error('Failed to delete product:', error.message)
    },
  })
}
