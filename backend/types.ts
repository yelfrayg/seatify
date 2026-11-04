type ServiceResponse<T> = {
  success: boolean;
  data?: T;
  error?: string | null;
};

type SeatStatus = 'FREE' | 'RESERVED' | 'TAKEN';

export type { ServiceResponse, SeatStatus };