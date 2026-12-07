export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription?: string | null;
  iconName?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServicePayload {
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription?: string;
  iconName?: string;
  imageUrl?: string;
  isActive?: boolean;
  displayOrder?: number;
}

export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'ARCHIVED';

export interface LeadItem {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  serviceSlug?: string | null;
  message: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLeadPayload {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceSlug?: string;
  message: string;
}

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export interface AvailabilitySlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface AvailabilityResponse {
  date: string;
  slots: AvailabilitySlot[];
}

export interface BookingItem {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string | null;
  serviceSlug?: string | null;
  bookingDate: string;
  startTime: string;
  endTime: string;
  notes?: string | null;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingPayload {
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  serviceSlug?: string;
  bookingDate: string;
  startTime: string;
  notes?: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(
      `Erro na API (${response.status}): ${errorText || response.statusText}`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const servicesApi = {
  list(activeOnly = false): Promise<ServiceItem[]> {
    const query = activeOnly ? '?activeOnly=true' : '';
    return request<ServiceItem[]>(`/services${query}`);
  },
  create(data: CreateServicePayload): Promise<ServiceItem> {
    return request<ServiceItem>('/services', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  update(id: string, data: Partial<CreateServicePayload>): Promise<ServiceItem> {
    return request<ServiceItem>(`/services/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },
  remove(id: string): Promise<void> {
    return request<void>(`/services/${id}`, {
      method: 'DELETE',
    });
  },
};

export const leadsApi = {
  list(): Promise<LeadItem[]> {
    return request<LeadItem[]>('/leads');
  },
  create(data: CreateLeadPayload): Promise<LeadItem> {
    return request<LeadItem>('/leads', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  updateStatus(id: string, status: LeadStatus): Promise<LeadItem> {
    return request<LeadItem>(`/leads/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

export const bookingsApi = {
  availability(date: string): Promise<AvailabilityResponse> {
    return request<AvailabilityResponse>(
      `/bookings/availability?date=${encodeURIComponent(date)}`,
    );
  },
  list(): Promise<BookingItem[]> {
    return request<BookingItem[]>('/bookings');
  },
  create(data: CreateBookingPayload): Promise<BookingItem> {
    return request<BookingItem>('/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  updateStatus(id: string, status: BookingStatus): Promise<BookingItem> {
    return request<BookingItem>(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};
