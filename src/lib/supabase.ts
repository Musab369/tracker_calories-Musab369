import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface FoodItem {
  id: string;
  name: string;
  calories_per_100g: number;
  price_category: 'cheap' | 'mid' | 'premium';
  created_at: string;
}

export interface DailyLog {
  id: string;
  food_name: string;
  calories: number;
  amount_g: number | null;
  is_custom: boolean;
  consumed_at: string;
  created_at: string;
}

export interface UserSettings {
  id: string;
  target_calories: number;
  updated_at: string;
}
