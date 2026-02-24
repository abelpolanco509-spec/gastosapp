export interface User {
  id: number;
  name: string;
  email: string;
  country: string;
  country_code: string;
  currency: string;
  profile_picture: string | null;
  profile_picture_scale: number;
  savings_goal: number;
  spending_limit: number;
}

export interface Transaction {
  id: number;
  user_id: number;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  description: string;
  frequency: 'once' | 'daily' | 'weekly' | 'biweekly' | 'monthly';
}

export interface AuthResponse {
  token: string;
  user: User;
}
