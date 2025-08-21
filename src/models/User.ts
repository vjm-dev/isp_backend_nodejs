export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  plan_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  phone: string;
  planName: string;
  monthlyPayment: number;
  data_usage: DataUsage;
  lastUpdated: string;
}

export interface DataUsage {
  start_date: string;
  end_date: string;
  used: number;
  limit: number;
  daily_usage: DailyUsage[];
}

export interface DailyUsage {
  date: string;
  download: number;
  upload: number;
}