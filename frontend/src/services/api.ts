import {
  ApiResponse,
  PaginatedResponse,
  Product,
  ProductImage,
  Category,
  Order,
  Settings,
  DashboardData,
  AdminUser
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private getHeaders(isFormData = false): HeadersInit {
    const headers: Record<string, string> = {};
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
      headers['Accept'] = 'application/json';
    }

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('atelier_admin_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const isFormData = options.body instanceof FormData;
    const headers = { ...this.getHeaders(isFormData), ...(options.headers as Record<string, string>) };

    try {
      const res = await fetch(url, { ...options, headers });
      const text = await res.text();
      let data: any = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch (e) {
        throw new Error(`Invalid response from API (${res.status}): ${text.slice(0, 150)}`);
      }

      if (!res.ok) {
        throw new Error(data.message || `Request failed with status ${res.status}`);
      }

      return data;
    } catch (err: any) {
      console.error(`API Error on [${options.method || 'GET'}] ${endpoint}:`, err);
      throw err;
    }
  }

  // -------------------------------------------------------------
  // Public Storefront Endpoints
  // -------------------------------------------------------------

  async getProducts(params?: {
    category?: string | number;
    q?: string;
    sort?: string;
    featured?: number;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Product>> {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          query.set(key, String(val));
        }
      });
    }
    const qStr = query.toString();
    return this.request<PaginatedResponse<Product>>(`/products${qStr ? `?${qStr}` : ''}`);
  }

  async getProduct(identifier: string | number): Promise<ApiResponse<Product>> {
    return this.request<ApiResponse<Product>>(`/products/${identifier}`);
  }

  async getRelatedProducts(productId: number): Promise<ApiResponse<Product[]>> {
    return this.request<ApiResponse<Product[]>>(`/products/${productId}/related`);
  }

  async getCategories(): Promise<ApiResponse<Category[]>> {
    return this.request<ApiResponse<Category[]>>('/categories');
  }

  async createOrder(payload: {
    customer_name: string;
    customer_phone: string;
    customer_email?: string;
    delivery_address: string;
    city: string;
    delivery_method: string;
    notes?: string;
    items: { product_id: number; quantity: number }[];
  }): Promise<ApiResponse<any>> {
    return this.request<ApiResponse<any>>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getOrderByRef(reference: string): Promise<ApiResponse<Order>> {
    return this.request<ApiResponse<Order>>(`/orders/${reference}`);
  }

  async getSettings(): Promise<ApiResponse<Settings>> {
    return this.request<ApiResponse<Settings>>('/settings');
  }

  // -------------------------------------------------------------
  // Admin Endpoints
  // -------------------------------------------------------------

  async adminLogin(email: string, password: string): Promise<ApiResponse<{ token: string; admin: AdminUser }>> {
    return this.request<ApiResponse<{ token: string; admin: AdminUser }>>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async adminMe(): Promise<ApiResponse<AdminUser>> {
    return this.request<ApiResponse<AdminUser>>('/admin/me');
  }

  async adminChangePassword(current_password: string, new_password: string): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>('/admin/change-password', {
      method: 'POST',
      body: JSON.stringify({ current_password, new_password }),
    });
  }

  async adminGetDashboard(): Promise<ApiResponse<DashboardData>> {
    return this.request<ApiResponse<DashboardData>>('/admin/dashboard');
  }

  async adminGetProducts(params?: { q?: string; category_id?: number | string; page?: number; limit?: number }): Promise<PaginatedResponse<Product>> {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') query.set(key, String(val));
      });
    }
    const qStr = query.toString();
    return this.request<PaginatedResponse<Product>>(`/admin/products${qStr ? `?${qStr}` : ''}`);
  }

  async adminGetProduct(id: number): Promise<ApiResponse<Product>> {
    return this.request<ApiResponse<Product>>(`/admin/products/${id}`);
  }

  async adminCreateProduct(payload: Partial<Product> & { images?: (string | ProductImage)[]; marketing_images?: (string | ProductImage)[] }): Promise<ApiResponse<Product>> {
    return this.request<ApiResponse<Product>>('/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async adminUpdateProduct(id: number, payload: Partial<Product> & { images?: (string | ProductImage)[]; marketing_images?: (string | ProductImage)[] }): Promise<ApiResponse<Product>> {
    return this.request<ApiResponse<Product>>(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async adminToggleProduct(id: number, field: 'is_active' | 'is_featured'): Promise<ApiResponse<any>> {
    return this.request<ApiResponse<any>>(`/admin/products/${id}/toggle/${field}`, {
      method: 'POST',
    });
  }

  async adminDeleteProduct(id: number): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>(`/admin/products/${id}`, {
      method: 'DELETE',
    });
  }

  async adminGetCategories(): Promise<ApiResponse<Category[]>> {
    return this.request<ApiResponse<Category[]>>('/admin/categories');
  }

  async adminCreateCategory(payload: Partial<Category>): Promise<ApiResponse<Category>> {
    return this.request<ApiResponse<Category>>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async adminUpdateCategory(id: number, payload: Partial<Category>): Promise<ApiResponse<Category>> {
    return this.request<ApiResponse<Category>>(`/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async adminDeleteCategory(id: number): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>(`/admin/categories/${id}`, {
      method: 'DELETE',
    });
  }

  async adminGetOrders(params?: { status?: string; q?: string; page?: number; limit?: number }): Promise<PaginatedResponse<Order>> {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') query.set(key, String(val));
      });
    }
    const qStr = query.toString();
    return this.request<PaginatedResponse<Order>>(`/admin/orders${qStr ? `?${qStr}` : ''}`);
  }

  async adminGetOrder(id: number): Promise<ApiResponse<Order>> {
    return this.request<ApiResponse<Order>>(`/admin/orders/${id}`);
  }

  async adminUpdateOrderStatus(id: number, status: string, admin_notes?: string): Promise<ApiResponse<Order>> {
    return this.request<ApiResponse<Order>>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, admin_notes }),
    });
  }

  async adminDeleteOrder(id: number): Promise<ApiResponse<null>> {
    return this.request<ApiResponse<null>>(`/admin/orders/${id}`, {
      method: 'DELETE',
    });
  }

  async adminUploadImage(file: File): Promise<ApiResponse<{ url: string; filename: string; urls?: string[] }>> {
    const formData = new FormData();
    formData.append('image', file);

    return this.request<ApiResponse<{ url: string; filename: string; urls?: string[] }>>('/admin/upload', {
      method: 'POST',
      body: formData,
    });
  }

  async adminUploadImages(files: File[]): Promise<ApiResponse<{ url: string; urls: string[]; images: { url: string; filename: string }[] }>> {
    const formData = new FormData();
    files.forEach((f) => formData.append('images[]', f));

    return this.request<ApiResponse<{ url: string; urls: string[]; images: { url: string; filename: string }[] }>>('/admin/upload', {
      method: 'POST',
      body: formData,
    });
  }

  async adminGetSettings(): Promise<ApiResponse<Settings>> {
    return this.request<ApiResponse<Settings>>('/admin/settings');
  }

  async adminUpdateSettings(settings: Partial<Settings>): Promise<ApiResponse<Settings>> {
    return this.request<ApiResponse<Settings>>('/admin/settings', {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  }
}

export const api = new ApiClient();
