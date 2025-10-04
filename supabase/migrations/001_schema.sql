-- DominoPOS Database Schema
-- Production-ready Pizza Shop POS System
-- Supabase Migration: 001_schema.sql

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================
-- ENUMS
-- =============================================

-- User roles in the system
CREATE TYPE user_role AS ENUM ('admin', 'cashier', 'kitchen', 'rider', 'manager');

-- Order status tracking
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled', 'completed');

-- Payment methods
CREATE TYPE payment_method AS ENUM ('cash', 'card', 'digital_wallet', 'loyalty_points', 'split');

-- Payment status
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded', 'partially_refunded');

-- Order types
CREATE TYPE order_type AS ENUM ('dine_in', 'takeaway', 'delivery');

-- Product categories
CREATE TYPE product_category AS ENUM ('pizza', 'appetizer', 'beverage', 'dessert', 'combo', 'side');

-- Inventory unit types
CREATE TYPE inventory_unit AS ENUM ('kg', 'g', 'l', 'ml', 'piece', 'box', 'packet');

-- =============================================
-- CORE TABLES
-- =============================================

-- Branches/Stores
CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    manager_id UUID,
    is_active BOOLEAN DEFAULT true,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User profiles (extends Supabase auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role user_role NOT NULL DEFAULT 'cashier',
    branch_id UUID REFERENCES branches(id),
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone VARCHAR(20) UNIQUE,
    email VARCHAR(255),
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    date_of_birth DATE,
    loyalty_points INTEGER DEFAULT 0,
    total_orders INTEGER DEFAULT 0,
    total_spent DECIMAL(10,2) DEFAULT 0,
    preferred_branch_id UUID REFERENCES branches(id),
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product categories
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category_type product_category NOT NULL,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Products
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category_id UUID REFERENCES categories(id),
    base_price DECIMAL(10,2) NOT NULL,
    cost_price DECIMAL(10,2),
    sku VARCHAR(50) UNIQUE,
    image_url TEXT,
    is_available BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    preparation_time INTEGER DEFAULT 0, -- in minutes
    calories INTEGER,
    allergens TEXT[], -- array of allergen names
    nutritional_info JSONB DEFAULT '{}',
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product modifiers (sizes, toppings, etc.)
CREATE TABLE modifiers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    modifier_type VARCHAR(50) NOT NULL, -- 'size', 'topping', 'crust', 'sauce', etc.
    is_required BOOLEAN DEFAULT false,
    max_selections INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Modifier options (Small, Medium, Large, etc.)
CREATE TABLE modifier_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    modifier_id UUID REFERENCES modifiers(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    price_adjustment DECIMAL(10,2) DEFAULT 0,
    is_default BOOLEAN DEFAULT false,
    is_available BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product-modifier relationships
CREATE TABLE product_modifiers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    modifier_id UUID REFERENCES modifiers(id) ON DELETE CASCADE,
    is_required BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(product_id, modifier_id)
);

-- Ingredients
CREATE TABLE ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    unit inventory_unit NOT NULL,
    cost_per_unit DECIMAL(10,4) NOT NULL,
    supplier VARCHAR(100),
    shelf_life_days INTEGER,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product ingredients (recipe)
CREATE TABLE product_ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    ingredient_id UUID REFERENCES ingredients(id) ON DELETE CASCADE,
    quantity DECIMAL(10,4) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(product_id, ingredient_id)
);

-- Inventory tracking
CREATE TABLE inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    ingredient_id UUID REFERENCES ingredients(id) ON DELETE CASCADE,
    current_stock DECIMAL(10,4) NOT NULL DEFAULT 0,
    minimum_stock DECIMAL(10,4) NOT NULL DEFAULT 0,
    maximum_stock DECIMAL(10,4),
    last_restocked TIMESTAMP WITH TIME ZONE,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(branch_id, ingredient_id)
);

-- Inventory transactions
CREATE TABLE inventory_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    ingredient_id UUID REFERENCES ingredients(id) ON DELETE CASCADE,
    transaction_type VARCHAR(20) NOT NULL, -- 'in', 'out', 'adjustment', 'waste'
    quantity DECIMAL(10,4) NOT NULL,
    reason TEXT,
    reference_id UUID, -- order_id, adjustment_id, etc.
    user_id UUID REFERENCES profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Coupons and discounts
CREATE TABLE coupons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    discount_type VARCHAR(20) NOT NULL, -- 'percentage', 'fixed_amount'
    discount_value DECIMAL(10,2) NOT NULL,
    minimum_order_amount DECIMAL(10,2) DEFAULT 0,
    maximum_discount DECIMAL(10,2),
    usage_limit INTEGER,
    used_count INTEGER DEFAULT 0,
    valid_from TIMESTAMP WITH TIME ZONE NOT NULL,
    valid_until TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(20) UNIQUE NOT NULL,
    branch_id UUID REFERENCES branches(id) NOT NULL,
    customer_id UUID REFERENCES customers(id),
    order_type order_type NOT NULL,
    status order_status DEFAULT 'pending',
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
    tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    table_number VARCHAR(10), -- for dine-in orders
    delivery_address TEXT, -- for delivery orders
    delivery_phone VARCHAR(20),
    delivery_instructions TEXT,
    estimated_delivery_time TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    cashier_id UUID REFERENCES profiles(id),
    kitchen_notes TEXT,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'preparing', 'ready', 'served'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order item modifiers
CREATE TABLE order_item_modifiers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_item_id UUID REFERENCES order_items(id) ON DELETE CASCADE,
    modifier_id UUID REFERENCES modifiers(id),
    modifier_option_id UUID REFERENCES modifier_options(id),
    price_adjustment DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Coupon usage
CREATE TABLE coupon_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    coupon_id UUID REFERENCES coupons(id),
    discount_amount DECIMAL(10,2) NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    payment_method payment_method NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status payment_status DEFAULT 'pending',
    transaction_id VARCHAR(100), -- Stripe payment intent ID, etc.
    reference_number VARCHAR(100),
    processed_by UUID REFERENCES profiles(id),
    processed_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Receipts
CREATE TABLE receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    receipt_number VARCHAR(20) UNIQUE NOT NULL,
    printed_at TIMESTAMP WITH TIME ZONE,
    printed_by UUID REFERENCES profiles(id),
    receipt_data JSONB NOT NULL, -- Full receipt data for reprinting
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Kitchen display system orders
CREATE TABLE kitchen_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    order_item_id UUID REFERENCES order_items(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'preparing', 'ready', 'served'
    priority INTEGER DEFAULT 0, -- 0=normal, 1=high, 2=urgent
    estimated_time INTEGER, -- minutes
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    assigned_to UUID REFERENCES profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================

-- Performance indexes
CREATE INDEX idx_orders_branch_status ON orders(branch_id, status);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_status ON order_items(status);
CREATE INDEX idx_kitchen_orders_status ON kitchen_orders(status);
CREATE INDEX idx_kitchen_orders_priority ON kitchen_orders(priority);
CREATE INDEX idx_inventory_branch_ingredient ON inventory(branch_id, ingredient_id);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_profiles_branch_role ON profiles(branch_id, role);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_available ON products(is_available);

-- =============================================
-- FUNCTIONS AND TRIGGERS
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_branches_updated_at BEFORE UPDATE ON branches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_modifiers_updated_at BEFORE UPDATE ON modifiers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_modifier_options_updated_at BEFORE UPDATE ON modifier_options FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ingredients_updated_at BEFORE UPDATE ON ingredients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_coupons_updated_at BEFORE UPDATE ON coupons FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_order_items_updated_at BEFORE UPDATE ON order_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_kitchen_orders_updated_at BEFORE UPDATE ON kitchen_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
DECLARE
    branch_prefix VARCHAR(3);
    order_count INTEGER;
    new_order_number VARCHAR(20);
BEGIN
    -- Get branch prefix (first 3 letters of branch name)
    SELECT UPPER(LEFT(name, 3)) INTO branch_prefix FROM branches WHERE id = NEW.branch_id;
    
    -- Get order count for today
    SELECT COUNT(*) INTO order_count 
    FROM orders 
    WHERE branch_id = NEW.branch_id 
    AND DATE(created_at) = CURRENT_DATE;
    
    -- Generate order number: BRANCH-YYYYMMDD-XXXX
    new_order_number := branch_prefix || '-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD((order_count + 1)::TEXT, 4, '0');
    
    NEW.order_number := new_order_number;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply order number trigger
CREATE TRIGGER generate_order_number_trigger
    BEFORE INSERT ON orders
    FOR EACH ROW
    EXECUTE FUNCTION generate_order_number();

-- Function to update inventory when order is completed
CREATE OR REPLACE FUNCTION update_inventory_on_order_completion()
RETURNS TRIGGER AS $$
DECLARE
    item RECORD;
    ingredient RECORD;
    required_quantity DECIMAL(10,4);
BEGIN
    -- Only process when order status changes to 'completed'
    IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
        -- Loop through all order items
        FOR item IN 
            SELECT oi.*, p.id as product_id
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = NEW.id
        LOOP
            -- Loop through all ingredients for this product
            FOR ingredient IN
                SELECT pi.ingredient_id, pi.quantity
                FROM product_ingredients pi
                WHERE pi.product_id = item.product_id
            LOOP
                -- Calculate required quantity (product quantity * ingredient quantity)
                required_quantity := item.quantity * ingredient.quantity;
                
                -- Update inventory
                UPDATE inventory 
                SET current_stock = current_stock - required_quantity,
                    last_updated = NOW()
                WHERE branch_id = NEW.branch_id 
                AND ingredient_id = ingredient.ingredient_id;
                
                -- Record inventory transaction
                INSERT INTO inventory_transactions (
                    branch_id, ingredient_id, transaction_type, 
                    quantity, reason, reference_id, user_id
                ) VALUES (
                    NEW.branch_id, ingredient.ingredient_id, 'out',
                    required_quantity, 'Order completed: ' || NEW.order_number, 
                    NEW.id, NEW.cashier_id
                );
            END LOOP;
        END LOOP;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply inventory update trigger
CREATE TRIGGER update_inventory_on_order_completion_trigger
    AFTER UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_inventory_on_order_completion();

-- Function to create kitchen orders when order items are added
CREATE OR REPLACE FUNCTION create_kitchen_orders()
RETURNS TRIGGER AS $$
BEGIN
    -- Create kitchen order for each new order item
    INSERT INTO kitchen_orders (order_id, order_item_id, status, priority)
    VALUES (NEW.order_id, NEW.id, 'pending', 0);
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply kitchen order creation trigger
CREATE TRIGGER create_kitchen_orders_trigger
    AFTER INSERT ON order_items
    FOR EACH ROW
    EXECUTE FUNCTION create_kitchen_orders();

-- Function to update customer statistics
CREATE OR REPLACE FUNCTION update_customer_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- Only process when order status changes to 'completed'
    IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status != 'completed') THEN
        -- Update customer statistics
        UPDATE customers 
        SET total_orders = total_orders + 1,
            total_spent = total_spent + NEW.total_amount,
            updated_at = NOW()
        WHERE id = NEW.customer_id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply customer stats update trigger
CREATE TRIGGER update_customer_stats_trigger
    AFTER UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_customer_stats();

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

-- Enable RLS on all tables
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE modifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE modifier_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_modifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_item_modifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupon_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE kitchen_orders ENABLE ROW LEVEL SECURITY;

-- RLS Policies (basic - can be enhanced based on specific requirements)
-- Profiles can only see their own profile
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Branch-based access for most tables
CREATE POLICY "Branch access for orders" ON orders FOR ALL USING (
    branch_id IN (
        SELECT branch_id FROM profiles WHERE id = auth.uid()
    )
);

CREATE POLICY "Branch access for order_items" ON order_items FOR ALL USING (
    order_id IN (
        SELECT id FROM orders WHERE branch_id IN (
            SELECT branch_id FROM profiles WHERE id = auth.uid()
        )
    )
);

-- Similar policies for other tables...

-- =============================================
-- SEED DATA
-- =============================================

-- Insert default branch
INSERT INTO branches (id, name, address, phone, email) VALUES 
('00000000-0000-0000-0000-000000000001', 'Main Branch', '123 Pizza Street, City, State 12345', '+1-555-0123', 'main@dominopos.com');

-- Insert default categories
INSERT INTO categories (name, description, category_type, sort_order) VALUES 
('Pizzas', 'Fresh baked pizzas with various toppings', 'pizza', 1),
('Appetizers', 'Starters and sides', 'appetizer', 2),
('Beverages', 'Soft drinks and beverages', 'beverage', 3),
('Desserts', 'Sweet treats', 'dessert', 4),
('Combos', 'Value meals and combinations', 'combo', 5);

-- Insert sample modifiers
INSERT INTO modifiers (name, description, modifier_type, is_required, max_selections, sort_order) VALUES 
('Size', 'Pizza size selection', 'size', true, 1, 1),
('Crust', 'Crust type selection', 'crust', true, 1, 2),
('Toppings', 'Additional toppings', 'topping', false, 10, 3),
('Sauce', 'Sauce selection', 'sauce', false, 1, 4);

-- Insert modifier options
INSERT INTO modifier_options (modifier_id, name, price_adjustment, is_default, sort_order) VALUES 
-- Size options
((SELECT id FROM modifiers WHERE name = 'Size'), 'Small (10")', 0.00, true, 1),
((SELECT id FROM modifiers WHERE name = 'Size'), 'Medium (12")', 3.00, false, 2),
((SELECT id FROM modifiers WHERE name = 'Size'), 'Large (14")', 6.00, false, 3),
((SELECT id FROM modifiers WHERE name = 'Size'), 'Extra Large (16")', 9.00, false, 4),
-- Crust options
((SELECT id FROM modifiers WHERE name = 'Crust'), 'Original', 0.00, true, 1),
((SELECT id FROM modifiers WHERE name = 'Crust'), 'Thin', 0.00, false, 2),
((SELECT id FROM modifiers WHERE name = 'Crust'), 'Thick', 2.00, false, 3),
-- Topping options
((SELECT id FROM modifiers WHERE name = 'Toppings'), 'Extra Cheese', 1.50, false, 1),
((SELECT id FROM modifiers WHERE name = 'Toppings'), 'Pepperoni', 2.00, false, 2),
((SELECT id FROM modifiers WHERE name = 'Toppings'), 'Mushrooms', 1.50, false, 3),
((SELECT id FROM modifiers WHERE name = 'Toppings'), 'Bell Peppers', 1.50, false, 4),
((SELECT id FROM modifiers WHERE name = 'Toppings'), 'Onions', 1.00, false, 5),
((SELECT id FROM modifiers WHERE name = 'Toppings'), 'Olives', 1.50, false, 6),
-- Sauce options
((SELECT id FROM modifiers WHERE name = 'Sauce'), 'Tomato', 0.00, true, 1),
((SELECT id FROM modifiers WHERE name = 'Sauce'), 'BBQ', 0.50, false, 2),
((SELECT id FROM modifiers WHERE name = 'Sauce'), 'Alfredo', 1.00, false, 3);

-- Insert sample products
INSERT INTO products (name, description, category_id, base_price, cost_price, sku, preparation_time, calories) VALUES 
('Margherita Pizza', 'Classic pizza with tomato sauce, mozzarella, and fresh basil', (SELECT id FROM categories WHERE name = 'Pizzas'), 12.99, 6.50, 'PIZZA-001', 15, 280),
('Pepperoni Pizza', 'Traditional pizza topped with pepperoni and mozzarella', (SELECT id FROM categories WHERE name = 'Pizzas'), 14.99, 7.50, 'PIZZA-002', 15, 320),
('Supreme Pizza', 'Loaded with pepperoni, sausage, mushrooms, bell peppers, and onions', (SELECT id FROM categories WHERE name = 'Pizzas'), 18.99, 9.50, 'PIZZA-003', 18, 380),
('Chicken Wings', 'Crispy chicken wings with your choice of sauce', (SELECT id FROM categories WHERE name = 'Appetizers'), 8.99, 4.50, 'APP-001', 12, 250),
('Garlic Bread', 'Fresh bread with garlic butter and herbs', (SELECT id FROM categories WHERE name = 'Appetizers'), 4.99, 2.00, 'APP-002', 8, 180),
('Coca Cola', 'Classic cola drink', (SELECT id FROM categories WHERE name = 'Beverages'), 2.99, 1.00, 'BEV-001', 0, 140),
('Pepsi', 'Refreshing cola drink', (SELECT id FROM categories WHERE name = 'Beverages'), 2.99, 1.00, 'BEV-002', 0, 140),
('Chocolate Cake', 'Rich chocolate cake slice', (SELECT id FROM categories WHERE name = 'Desserts'), 5.99, 2.50, 'DES-001', 5, 350);

-- Insert sample ingredients
INSERT INTO ingredients (name, description, unit, cost_per_unit, supplier, shelf_life_days) VALUES 
('Pizza Dough', 'Fresh pizza dough ball', 'piece', 0.50, 'Local Bakery', 2),
('Tomato Sauce', 'Pizza tomato sauce', 'ml', 0.02, 'Food Supplier Co', 7),
('Mozzarella Cheese', 'Shredded mozzarella cheese', 'g', 0.05, 'Dairy Farm', 5),
('Pepperoni', 'Sliced pepperoni', 'g', 0.08, 'Meat Supplier', 10),
('Mushrooms', 'Fresh mushrooms', 'g', 0.03, 'Vegetable Co', 3),
('Bell Peppers', 'Fresh bell peppers', 'g', 0.04, 'Vegetable Co', 5),
('Onions', 'Fresh onions', 'g', 0.02, 'Vegetable Co', 7),
('Chicken Wings', 'Fresh chicken wings', 'kg', 4.50, 'Poultry Farm', 2),
('Garlic', 'Fresh garlic', 'g', 0.01, 'Vegetable Co', 14),
('Bread', 'Fresh bread loaf', 'piece', 1.00, 'Local Bakery', 1);

-- Insert product-ingredient relationships (recipes)
INSERT INTO product_ingredients (product_id, ingredient_id, quantity) VALUES 
-- Margherita Pizza
((SELECT id FROM products WHERE name = 'Margherita Pizza'), (SELECT id FROM ingredients WHERE name = 'Pizza Dough'), 1),
((SELECT id FROM products WHERE name = 'Margherita Pizza'), (SELECT id FROM ingredients WHERE name = 'Tomato Sauce'), 50),
((SELECT id FROM products WHERE name = 'Margherita Pizza'), (SELECT id FROM ingredients WHERE name = 'Mozzarella Cheese'), 100),
-- Pepperoni Pizza
((SELECT id FROM products WHERE name = 'Pepperoni Pizza'), (SELECT id FROM ingredients WHERE name = 'Pizza Dough'), 1),
((SELECT id FROM products WHERE name = 'Pepperoni Pizza'), (SELECT id FROM ingredients WHERE name = 'Tomato Sauce'), 50),
((SELECT id FROM products WHERE name = 'Pepperoni Pizza'), (SELECT id FROM ingredients WHERE name = 'Mozzarella Cheese'), 100),
((SELECT id FROM products WHERE name = 'Pepperoni Pizza'), (SELECT id FROM ingredients WHERE name = 'Pepperoni'), 50),
-- Chicken Wings
((SELECT id FROM products WHERE name = 'Chicken Wings'), (SELECT id FROM ingredients WHERE name = 'Chicken Wings'), 0.5);

-- Insert product-modifier relationships
INSERT INTO product_modifiers (product_id, modifier_id, is_required) VALUES 
-- All pizzas have size and crust
((SELECT id FROM products WHERE name = 'Margherita Pizza'), (SELECT id FROM modifiers WHERE name = 'Size'), true),
((SELECT id FROM products WHERE name = 'Margherita Pizza'), (SELECT id FROM modifiers WHERE name = 'Crust'), true),
((SELECT id FROM products WHERE name = 'Margherita Pizza'), (SELECT id FROM modifiers WHERE name = 'Toppings'), false),
((SELECT id FROM products WHERE name = 'Margherita Pizza'), (SELECT id FROM modifiers WHERE name = 'Sauce'), false),
((SELECT id FROM products WHERE name = 'Pepperoni Pizza'), (SELECT id FROM modifiers WHERE name = 'Size'), true),
((SELECT id FROM products WHERE name = 'Pepperoni Pizza'), (SELECT id FROM modifiers WHERE name = 'Crust'), true),
((SELECT id FROM products WHERE name = 'Pepperoni Pizza'), (SELECT id FROM modifiers WHERE name = 'Toppings'), false),
((SELECT id FROM products WHERE name = 'Pepperoni Pizza'), (SELECT id FROM modifiers WHERE name = 'Sauce'), false),
((SELECT id FROM products WHERE name = 'Supreme Pizza'), (SELECT id FROM modifiers WHERE name = 'Size'), true),
((SELECT id FROM products WHERE name = 'Supreme Pizza'), (SELECT id FROM modifiers WHERE name = 'Crust'), true),
((SELECT id FROM products WHERE name = 'Supreme Pizza'), (SELECT id FROM modifiers WHERE name = 'Toppings'), false),
((SELECT id FROM products WHERE name = 'Supreme Pizza'), (SELECT id FROM modifiers WHERE name = 'Sauce'), false);

-- Insert initial inventory for main branch
INSERT INTO inventory (branch_id, ingredient_id, current_stock, minimum_stock, maximum_stock) VALUES 
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Pizza Dough'), 50, 10, 100),
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Tomato Sauce'), 5000, 1000, 10000),
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Mozzarella Cheese'), 2000, 500, 5000),
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Pepperoni'), 1000, 200, 2000),
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Mushrooms'), 500, 100, 1000),
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Bell Peppers'), 300, 50, 500),
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Onions'), 400, 100, 800),
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Chicken Wings'), 20, 5, 50),
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Garlic'), 100, 20, 200),
((SELECT id FROM branches WHERE name = 'Main Branch'), (SELECT id FROM ingredients WHERE name = 'Bread'), 20, 5, 50);

-- Insert sample coupons
INSERT INTO coupons (code, name, description, discount_type, discount_value, minimum_order_amount, valid_from, valid_until) VALUES 
('WELCOME10', 'Welcome Discount', '10% off for new customers', 'percentage', 10.00, 20.00, NOW(), NOW() + INTERVAL '30 days'),
('SAVE5', 'Fixed Discount', '$5 off orders over $25', 'fixed_amount', 5.00, 25.00, NOW(), NOW() + INTERVAL '60 days'),
('PIZZA20', 'Pizza Special', '20% off all pizzas', 'percentage', 20.00, 15.00, NOW(), NOW() + INTERVAL '7 days');

-- =============================================
-- VIEWS FOR COMMON QUERIES
-- =============================================

-- View for order summary with customer info
CREATE VIEW order_summary AS
SELECT 
    o.id,
    o.order_number,
    o.branch_id,
    b.name as branch_name,
    o.customer_id,
    c.first_name || ' ' || c.last_name as customer_name,
    c.phone as customer_phone,
    o.order_type,
    o.status,
    o.subtotal,
    o.tax_amount,
    o.discount_amount,
    o.total_amount,
    o.table_number,
    o.delivery_address,
    o.notes,
    o.cashier_id,
    p.display_name as cashier_name,
    o.created_at,
    o.updated_at
FROM orders o
LEFT JOIN branches b ON o.branch_id = b.id
LEFT JOIN customers c ON o.customer_id = c.id
LEFT JOIN profiles p ON o.cashier_id = p.id;

-- View for kitchen display orders
CREATE VIEW kitchen_display AS
SELECT 
    ko.id,
    ko.order_id,
    o.order_number,
    o.order_type,
    o.table_number,
    oi.id as order_item_id,
    pr.name as product_name,
    oi.quantity,
    oi.notes as item_notes,
    ko.status,
    ko.priority,
    ko.estimated_time,
    ko.started_at,
    ko.completed_at,
    ko.assigned_to,
    p.display_name as assigned_to_name,
    ko.created_at,
    EXTRACT(EPOCH FROM (NOW() - ko.created_at))/60 as minutes_since_created
FROM kitchen_orders ko
JOIN orders o ON ko.order_id = o.id
JOIN order_items oi ON ko.order_item_id = oi.id
JOIN products pr ON oi.product_id = pr.id
LEFT JOIN profiles p ON ko.assigned_to = p.id
WHERE o.status NOT IN ('cancelled', 'completed')
ORDER BY ko.priority DESC, ko.created_at ASC;

-- View for inventory alerts
CREATE VIEW inventory_alerts AS
SELECT 
    i.id,
    i.branch_id,
    b.name as branch_name,
    i.ingredient_id,
    ing.name as ingredient_name,
    i.current_stock,
    i.minimum_stock,
    i.maximum_stock,
    CASE 
        WHEN i.current_stock <= i.minimum_stock THEN 'critical'
        WHEN i.current_stock <= (i.minimum_stock * 1.5) THEN 'warning'
        ELSE 'ok'
    END as alert_level,
    i.last_restocked,
    i.last_updated
FROM inventory i
JOIN branches b ON i.branch_id = b.id
JOIN ingredients ing ON i.ingredient_id = ing.id
WHERE i.current_stock <= (i.minimum_stock * 1.5)
ORDER BY alert_level DESC, i.current_stock ASC;

-- =============================================
-- FUNCTIONS FOR COMMON OPERATIONS
-- =============================================

-- Function to get order total with modifiers
CREATE OR REPLACE FUNCTION calculate_order_total(order_uuid UUID)
RETURNS DECIMAL(10,2) AS $$
DECLARE
    total DECIMAL(10,2) := 0;
    item_total DECIMAL(10,2);
    modifier_total DECIMAL(10,2);
BEGIN
    -- Calculate total for each order item
    FOR item_total IN
        SELECT 
            oi.quantity * oi.unit_price + COALESCE(SUM(oim.price_adjustment), 0)
        FROM order_items oi
        LEFT JOIN order_item_modifiers oim ON oi.id = oim.order_item_id
        WHERE oi.order_id = order_uuid
        GROUP BY oi.id, oi.quantity, oi.unit_price
    LOOP
        total := total + item_total;
    END LOOP;
    
    RETURN total;
END;
$$ LANGUAGE plpgsql;

-- Function to check inventory availability
CREATE OR REPLACE FUNCTION check_inventory_availability(
    branch_uuid UUID,
    product_uuid UUID,
    quantity INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
    ingredient_record RECORD;
    available BOOLEAN := true;
BEGIN
    -- Check each ingredient for availability
    FOR ingredient_record IN
        SELECT 
            pi.ingredient_id,
            pi.quantity as required_quantity,
            i.current_stock
        FROM product_ingredients pi
        JOIN inventory i ON pi.ingredient_id = i.ingredient_id
        WHERE pi.product_id = product_uuid 
        AND i.branch_id = branch_uuid
    LOOP
        IF ingredient_record.current_stock < (ingredient_record.required_quantity * quantity) THEN
            available := false;
            EXIT;
        END IF;
    END LOOP;
    
    RETURN available;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- COMMENTS
-- =============================================

COMMENT ON TABLE branches IS 'Store locations and settings';
COMMENT ON TABLE profiles IS 'User profiles extending Supabase auth';
COMMENT ON TABLE customers IS 'Customer information and loyalty data';
COMMENT ON TABLE orders IS 'Main order records';
COMMENT ON TABLE order_items IS 'Individual items within orders';
COMMENT ON TABLE kitchen_orders IS 'Kitchen display system orders';
COMMENT ON TABLE inventory IS 'Current stock levels per branch';
COMMENT ON TABLE payments IS 'Payment transactions';
COMMENT ON TABLE receipts IS 'Receipt records for printing';

COMMENT ON FUNCTION calculate_order_total(UUID) IS 'Calculates total order amount including modifiers';
COMMENT ON FUNCTION check_inventory_availability(UUID, UUID, INTEGER) IS 'Checks if sufficient inventory exists for an order';
COMMENT ON FUNCTION update_inventory_on_order_completion() IS 'Automatically deducts inventory when orders are completed';
COMMENT ON FUNCTION create_kitchen_orders() IS 'Creates kitchen display orders when items are added';
