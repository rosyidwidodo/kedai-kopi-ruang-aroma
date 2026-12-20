create table products(
  id bigint generated always as identity primary key,
  name text not null, description text, price integer not null,
  img text, stock integer not null default 50, active boolean not null default true);
create table orders(
  id bigint generated always as identity primary key,
  order_id text unique not null, customer_name text, customer_email text, customer_phone text,
  items jsonb not null, total integer not null, status text not null default 'pending',
  payment_type text, created_at timestamptz not null default now());
-- RLS aktif tanpa policy: hanya server (service key) yang bisa akses data
alter table products enable row level security;
alter table orders enable row level security;
insert into products(name,description,price,img) values
('Black Coffee','Kopi hitam tanpa campuran, rasa pahit khas kopi',18000,'img/Menu/1.jpg'),
('Cappuccino','Espresso dengan susu berbusa tebal, rasa creamy',22000,'img/Menu/2.jpg'),
('Espresso','Kopi sangat pekat, cocok untuk yang suka rasa kuat',20000,'img/Menu/3.jpg'),
('Ice Vanilla Latte','Kopi susu dingin dengan aroma vanilla yang manis',18000,'img/Menu/4.jpg'),
('Latte Ice Cream','Perpaduan es krim dan kopi susu, rasa unik',22000,'img/Menu/5.jpg'),
('Luwak White Coffee','Kopi unik dari biji kopi luwak, lembut dan wangi',20000,'img/Menu/6.jpg');
