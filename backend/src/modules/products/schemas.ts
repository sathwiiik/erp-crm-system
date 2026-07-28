import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200),
    sku: z.string().min(1, 'SKU is required').max(100),
    category: z.string().min(1, 'Category is required').max(100),
    unitPrice: z.number().min(0, 'Unit price cannot be negative'),
    currentStock: z.number().int().min(0).optional().default(0),
    minStockAlert: z.number().int().min(0).optional().default(0),
    location: z.string().max(200).optional().nullable(),
  }),
});

export const updateProductSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    sku: z.string().min(1).max(100).optional(),
    category: z.string().min(1).max(100).optional(),
    unitPrice: z.number().min(0).optional(),
    minStockAlert: z.number().int().min(0).optional(),
    location: z.string().max(200).optional().nullable(),
  }),
});

export const stockMovementSchema = z.object({
  body: z.object({
    quantity: z.number().int().min(1, 'Quantity must be positive'),
    movementType: z.enum(['IN', 'OUT']),
    reason: z.string().max(500).optional(),
  }),
});

export const productQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    category: z.string().optional(),
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('15'),
  }),
});

export type CreateProductInput = z.infer<typeof createProductSchema>['body'];
export type UpdateProductInput = z.infer<typeof updateProductSchema>['body'];
export type StockMovementInput = z.infer<typeof stockMovementSchema>['body'];
