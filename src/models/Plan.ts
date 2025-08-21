export interface Plan {
  id: number;
  name: string;
  speed: string;
  monthly_payment: number;
  data_limit: number;
  created_at: Date;
  updated_at: Date;
}