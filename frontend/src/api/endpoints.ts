import api from './client';
import type {
  LoginPayload, LoginResponse, ApiResponse,
  Customer, CreateCustomerInput, PaginatedResponse,
  Product, CreateProductInput, StockMovementInput, StockMovement,
  SalesChallan, CreateChallanInput,
} from '../types';

export const authApi = {
  login: (data: LoginPayload) =>
    api.post<LoginResponse>('/auth/login', data).then((r) => r.data),
  me: () =>
    api.get('/auth/me').then((r) => r.data),
};

export const customersApi = {
  list: (params?: Record<string, any>) =>
    api.get<PaginatedResponse<Customer>>('/customers', { params }).then((r) => r.data),
  getById: (id: string) =>
    api.get<ApiResponse<Customer>>(`/customers/${id}`).then((r) => r.data),
  create: (data: CreateCustomerInput) =>
    api.post<ApiResponse<Customer>>('/customers', data).then((r) => r.data),
  update: (id: string, data: Partial<Customer>) =>
    api.put<ApiResponse<Customer>>(`/customers/${id}`, data).then((r) => r.data),
  addNote: (id: string, note: string) =>
    api.post<ApiResponse<Customer>>(`/customers/${id}/notes`, { note }).then((r) => r.data),
};

export const productsApi = {
  list: (params?: Record<string, any>) =>
    api.get<PaginatedResponse<Product>>('/products', { params }).then((r) => r.data),
  getCategories: () =>
    api.get<{ success: boolean; data: string[] }>('/products/categories').then((r) => r.data),
  getById: (id: string) =>
    api.get<ApiResponse<Product>>(`/products/${id}`).then((r) => r.data),
  create: (data: CreateProductInput) =>
    api.post<ApiResponse<Product>>('/products', data).then((r) => r.data),
  update: (id: string, data: Partial<Product>) =>
    api.put<ApiResponse<Product>>(`/products/${id}`, data).then((r) => r.data),
  updateStock: (id: string, data: StockMovementInput) =>
    api.post<ApiResponse<Product>>(`/products/${id}/stock`, data).then((r) => r.data),
  getMovements: (id: string, params?: Record<string, any>) =>
    api.get<PaginatedResponse<StockMovement>>(`/products/${id}/movements`, { params }).then((r) => r.data),
};

export const challansApi = {
  list: (params?: Record<string, any>) =>
    api.get<PaginatedResponse<SalesChallan>>('/challans', { params }).then((r) => r.data),
  getById: (id: string) =>
    api.get<ApiResponse<SalesChallan>>(`/challans/${id}`).then((r) => r.data),
  create: (data: CreateChallanInput) =>
    api.post<ApiResponse<SalesChallan>>('/challans', data).then((r) => r.data),
  updateStatus: (id: string, status: string) =>
    api.put<ApiResponse<SalesChallan>>(`/challans/${id}/status`, { status }).then((r) => r.data),
};
