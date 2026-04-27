## 1. Architecture design

```mermaid
graph TD
    A[用户手机 - 支付宝] --> B[支付宝小程序前端]
    B --> C[Supabase Client SDK]
    C --> D[Supabase 服务]

    subgraph "Frontend Layer (Alipay)"
        B
    end

    subgraph "Backend as a Service"
        D
    end
```

## 2. Technology Description
- **Frontend**: 支付宝小程序 (AXML, ACSS, JavaScript)
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Initialization Tool**: 支付宝小程序开发者工具

## 3. Route definitions
| Route | Purpose |
|---|---|
| /pages/login/index | 管理员登录页 |
| /pages/home/index | 管理员主页，用于生成二维码和设置 |
| /pages/orders/index | 订单管理和列表页 |
| /pages/deduct/index | 订单扣款详情页 |

## 4. Data model

### 4.1 Data model definition

```mermaid
erDiagram
    ADMINS ||--|{ RENTAL_ORDERS : "manages"
    RENTAL_ORDERS ||--|{ DEDUCTIONS : "has"

    ADMINS {
        uuid id PK
        string phone_number UK
        timestamp created_at
    }

    RENTAL_ORDERS {
        uuid id PK
        string customer_name
        string customer_phone
        int deposit_amount
        date authorization_end_date
        string status
        uuid admin_id FK
        timestamp created_at
    }

    DEDUCTIONS {
        uuid id PK
        uuid order_id FK
        string type
        int amount
        timestamp created_at
    }
```

### 4.2 Data Definition Language

**Admins Table (admins)**
```sql
-- Create table for admins
CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies for admins
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
-- Allow public access for login functionality
CREATE POLICY "Public access for login" ON admins FOR SELECT USING (true);
```

**Rental Orders Table (rental_orders)**
```sql
-- Create table for rental orders
CREATE TABLE rental_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(50) NOT NULL,
    deposit_amount INTEGER NOT NULL, -- Store amount in cents to avoid floating point issues
    authorization_end_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    admin_id UUID REFERENCES admins(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_orders_admin_id ON rental_orders(admin_id);
CREATE INDEX idx_orders_customer_phone ON rental_orders(customer_phone);

-- RLS Policies for rental_orders
ALTER TABLE rental_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view their own orders" ON rental_orders
    FOR SELECT USING (auth.uid() = admin_id);
CREATE POLICY "Admins can insert their own orders" ON rental_orders
    FOR INSERT WITH CHECK (auth.uid() = admin_id);
CREATE POLICY "Admins can update their own orders" ON rental_orders
    FOR UPDATE USING (auth.uid() = admin_id);
```

**Deductions Table (deductions)**
```sql
-- Create table for deductions
CREATE TABLE deductions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES rental_orders(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- e.g., '车辆租金', '违章罚款', '车损停运', '其他费用'
    amount INTEGER NOT NULL, -- Store amount in cents
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_deductions_order_id ON deductions(order_id);

-- RLS Policies for deductions
ALTER TABLE deductions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage deductions for their orders" ON deductions
    FOR ALL USING (
        auth.uid() = (SELECT admin_id FROM rental_orders WHERE id = order_id)
    );
```
