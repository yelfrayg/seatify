type ServiceResponse<T> = {
  success: boolean;
  data?: T;
  statusCode?: number;
  error?: string | null;
};

type SeatStatus = 'FREE' | 'RESERVED' | 'TAKEN';

type IdempotencyKeyStatus = 'PROCESSING' | 'COMPLETED' | 'FAILED';

export type { ServiceResponse, SeatStatus, IdempotencyKeyStatus };