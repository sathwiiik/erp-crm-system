import { z } from 'zod';

export const createCustomerSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200),
    mobile: z.string().min(1, 'Mobile is required').max(20),
    email: z.string().email().optional().nullable(),
    businessName: z.string().max(200).optional().nullable(),
    gstNumber: z.string().max(50).optional().nullable(),
    customerType: z.enum(['Retail', 'Wholesale', 'Distributor']),
    address: z.string().max(500).optional().nullable(),
    followUpDate: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});

export const updateCustomerSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    mobile: z.string().min(1).max(20).optional(),
    email: z.string().email().optional().nullable(),
    businessName: z.string().max(200).optional().nullable(),
    gstNumber: z.string().max(50).optional().nullable(),
    customerType: z.enum(['Retail', 'Wholesale', 'Distributor']).optional(),
    address: z.string().max(500).optional().nullable(),
    status: z.enum(['Lead', 'Active', 'Inactive']).optional(),
    followUpDate: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});

export const addNoteSchema = z.object({
  body: z.object({
    note: z.string().min(1, 'Note is required'),
  }),
});

export const customerQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    status: z.enum(['Lead', 'Active', 'Inactive']).optional(),
    type: z.enum(['Retail', 'Wholesale', 'Distributor']).optional(),
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('15'),
  }),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>['body'];
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>['body'];
export type CustomerQueryInput = z.infer<typeof customerQuerySchema>['query'];
