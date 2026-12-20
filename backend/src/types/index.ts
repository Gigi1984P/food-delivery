export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface OrderPayload {
  userId: number;
  restaurantId: number;
  totalAmount: number;
}
