import { z } from 'zod';

const challanItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1, 'Quantity must be positive'),
});

export const createChallanSchema = z.object({
  body: z.object({
    customerId: z.string().min(1, 'Customer is required'),
    items: z.array(challanItemSchema).min(1, 'At least one product is required'),
    status: z.enum(['Draft', 'Confirmed']).default('Draft'),
  }),
});

export const updateChallanStatusSchema = z.object({
  body: z.object({
    status: z.enum(['Confirmed', 'Cancelled']),
  }),
});

export const challanQuerySchema = z.object({
  query: z.object({
    status: z.enum(['Draft', 'Confirmed', 'Cancelled']).optional(),
    customerId: z.string().optional(),
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('15'),
  }),
});

export type CreateChallanInput = z.infer<typeof createChallanSchema>['body'];
export type ChallanItemInput = z.infer<typeof challanItemSchema>;
