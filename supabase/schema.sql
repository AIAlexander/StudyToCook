-- Create a table for public profiles
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  dish_points integer default 10,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- Create a table for dishes
create table dishes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  description text,
  image_url text,
  steps jsonb, -- array of strings
  ingredients jsonb, -- array of strings or objects
  tags text[],
  tips text[], -- array of strings (tips)
  tricks text[], -- array of strings (cooking tricks)
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up RLS for dishes
alter table dishes enable row level security;

create policy "Dishes are viewable by everyone." on dishes
  for select using (true);

create policy "Users can insert their own dishes." on dishes
  for insert with check (auth.uid() = user_id);

create policy "Users can update own dishes." on dishes
  for update using (auth.uid() = user_id);

create policy "Users can delete own dishes." on dishes
  for delete using (auth.uid() = user_id);

-- Create a table for transactions (point history)
create table transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  amount integer not null,
  type text not null check (type in ('purchase', 'usage', 'bonus', 'refund')),
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up RLS for transactions
alter table transactions enable row level security;

create policy "Users can view own transactions." on transactions
  for select using (auth.uid() = user_id);

-- Function to handle new user creation
create function public.handle_new_user()
returns trigger as $$
begin
  -- 1. Create profile with 10 points
  insert into public.profiles (id, email, dish_points)
  values (new.id, new.email, 10);
  
  -- 2. Record the bonus transaction
  insert into public.transactions (user_id, amount, type, description)
  values (new.id, 10, 'bonus', '新用户注册赠送');
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to call the function on new user creation
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to update updated_at column
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language 'plpgsql';

create trigger update_profiles_updated_at
    before update on profiles
    for each row
    execute procedure update_updated_at_column();

create policy "Users can insert own transactions." on transactions
  for insert with check (auth.uid() = user_id);
