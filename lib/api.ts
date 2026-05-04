export type ApiError = {
  status: number;
  message: string;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw {
      status: res.status,
      message: data.error || data.message || "Request failed",
    } satisfies ApiError;
  }

  return data as T;
}

export function getProducts() {
  return request<ProductWithInventory[]>("/api/products");
}

export function getWarehouses() {
  return request<Warehouse[]>("/api/warehouses");
}

export function getReservation(id: string) {
  return request<ReservationDetails>(`/api/reservations/${id}`);
}

export function createReservation(
  data: CreateReservationInput,
  idempotencyKey?: string,
) {
  return request<{ reservation: ReservationDetails }>("/api/reservations", {
    method: "POST",
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    body: JSON.stringify(data),
  });
}

export function confirmReservation(id: string, idempotencyKey?: string) {
  return request<{ reservation: ReservationDetails }>(
    `/api/reservations/${id}/confirm`,
    {
      method: "POST",
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    },
  );
}

export function releaseReservation(id: string) {
  return request<{ reservation: ReservationDetails }>(
    `/api/reservations/${id}/release`,
    { method: "POST" },
  );
}

export type CreateReservationInput = {
  productId: string;
  warehouseId: string;
  quantity: number;
};

export type Warehouse = {
  id: string;
  name: string;
  location: string | null;
};

export type ProductWithInventory = {
  id: string;
  name: string;
  sku: string;
  imageUrl: string;
  inventory: Array<{
    id: string;
    warehouseId: string;
    warehouseName: string;
    warehouseLocation: string | null;
    totalStock: number;
    reservedStock: number;
    availableStock: number;
  }>;
};

export type ReservationDetails = {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  status: "PENDING" | "CONFIRMED" | "RELEASED";
  expiresAt: string;
  createdAt: string;
  product: {
    id: string;
    name: string;
    sku: string;
    imageUrl: string | null;
  };
  warehouse: Warehouse;
};
