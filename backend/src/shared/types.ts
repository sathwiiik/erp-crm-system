export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export type UserRole = 'admin' | 'sales' | 'warehouse' | 'accounts';
export type CustomerStatus = 'Lead' | 'Active' | 'Inactive';
export type CustomerType = 'Retail' | 'Wholesale' | 'Distributor';
export type MovementType = 'IN' | 'OUT';
export type ChallanStatus = 'Draft' | 'Confirmed' | 'Cancelled';

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string | null;
  businessName: string | null;
  gstNumber: string | null;
  customerType: CustomerType;
  address: string | null;
  status: CustomerStatus;
  followUpDate: string | null;
  notes: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minStockAlert: number;
  location: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  quantityChanged: number;
  movementType: MovementType;
  reason: string | null;
  createdBy: string;
  createdByName?: string;
  createdAt: string;
}

export interface SalesChallan {
  id: string;
  challanNumber: string;
  customerId: string;
  customerName?: string;
  customerMobile?: string;
  customerAddress?: string;
  customerBusiness?: string;
  totalQuantity: number;
  totalAmount: number;
  status: ChallanStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  items?: ChallanItem[];
}

export interface ChallanItem {
  id: string;
  challanId: string;
  productId: string;
  productName: string;
  productSku: string;
  unitPrice: number;
  quantity: number;
  total: number;
}
