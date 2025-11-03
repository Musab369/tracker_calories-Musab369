/*
  # Daily Calorie Tracker Schema

  1. New Tables
    - `food_items`
      - `id` (uuid, primary key)
      - `name` (text, unique) - Name of the food item
      - `calories_per_100g` (integer) - Calories per 100 grams
      - `price_category` (text) - One of: cheap, mid, premium
      - `created_at` (timestamptz) - When the item was added
    
    - `daily_logs`
      - `id` (uuid, primary key)
      - `food_name` (text) - Name of food consumed
      - `calories` (integer) - Calories for this entry
      - `amount_g` (integer) - Amount in grams (optional)
      - `is_custom` (boolean) - Whether this was a custom entry
      - `consumed_at` (timestamptz) - When the food was consumed
      - `created_at` (timestamptz) - When the entry was created
    
    - `user_settings`
      - `id` (uuid, primary key)
      - `target_calories` (integer) - Daily calorie target
      - `updated_at` (timestamptz) - Last update time

  2. Security
    - Enable RLS on all tables
    - For MVP, allow public access (authenticated users can manage all data)
    - In production, these would be user-specific with auth.uid() checks

  3. Important Notes
    - Using public access for simplicity in this demo
    - All tables have proper defaults and constraints
    - Price categories are enforced at application level
*/

CREATE TABLE IF NOT EXISTS food_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  calories_per_100g integer NOT NULL CHECK (calories_per_100g >= 0),
  price_category text NOT NULL CHECK (price_category IN ('cheap', 'mid', 'premium')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daily_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  food_name text NOT NULL,
  calories integer NOT NULL CHECK (calories >= 0),
  amount_g integer CHECK (amount_g > 0),
  is_custom boolean DEFAULT false,
  consumed_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_calories integer DEFAULT 2000 CHECK (target_calories > 0),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to food_items"
  ON food_items FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to food_items"
  ON food_items FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to food_items"
  ON food_items FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from food_items"
  ON food_items FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read access to daily_logs"
  ON daily_logs FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to daily_logs"
  ON daily_logs FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to daily_logs"
  ON daily_logs FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from daily_logs"
  ON daily_logs FOR DELETE
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public read access to user_settings"
  ON user_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow public insert to user_settings"
  ON user_settings FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow public update to user_settings"
  ON user_settings FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

INSERT INTO food_items (name, calories_per_100g, price_category) VALUES
  ('White Rice', 130, 'cheap'),
  ('Chicken Breast', 165, 'mid'),
  ('Salmon', 208, 'premium'),
  ('Banana', 89, 'cheap'),
  ('Apple', 52, 'cheap'),
  ('Broccoli', 34, 'cheap'),
  ('Beef Steak', 271, 'premium'),
  ('Eggs', 155, 'cheap'),
  ('Pasta', 131, 'cheap'),
  ('Avocado', 160, 'mid')
ON CONFLICT (name) DO NOTHING;

INSERT INTO user_settings (target_calories) VALUES (2000)
ON CONFLICT DO NOTHING;