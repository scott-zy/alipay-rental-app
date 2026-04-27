## 1. 架构设计

该系统采用前后端分离的架构，前端为支付宝小程序，后端服务则利用 Supabase 提供的能力，简化开发和部署。

```mermaid
graph TD
    subgraph "用户端"
        A["支付宝小程序 (用户)"]
    end

    subgraph "管理端"
        B["支付宝小程序 (公司员工)"]
    end

    subgraph "服务端 (Backend as a Service)"
        C[Supabase]
    end

    subgraph "第三方服务"
        D[支付宝开放平台]
    end

    A --> C
    B --> C
    A --> D
```

## 2. 技术栈描述

- **前端**: 支付宝小程序。可使用原生语法或 Taro/uni-app 等支持多端编译的框架进行开发，以提高效率。
- **后端**: Supabase。利用其提供的数据库（PostgreSQL）、认证和即时 API 功能。
- **初始化工具**: vite-init (如果使用 Taro/React)。

## 3. 路由定义 (用户端小程序)

| 路由/页面路径 | 用途 |
|---|---|
| pages/index/index | 首页，提供扫码入口和品牌展示。 |
| pages/scan/scan | 扫码处理页，唤起扫码并处理结果。 |
| pages/auth/auth | 芝麻信用授权页，引导用户完成授权。 |
| pages/vehicle/detail | 车辆详情页，展示车辆信息并处理预订逻辑。 |
| pages/order/list | 我的订单列表页。 |
| pages/order/detail | 订单详情页。 |

## 4. API 定义
由于采用 Supabase，大部分数据操作通过其自动生成的 RESTful API 或 SDK 完成，无需自行编写大量后端 API。核心交互在于与支付宝开放平台的对接。

### 4.1 支付宝芝麻信用授权
- **接口**: `my.zmCreditBorrow` (支付宝小程序 JSAPI)
- **描述**: 唤起芝麻信用免押金的授权页面，完成信用额度的预授权（冻结）。
- **关键参数**: `out_order_no` (外部订单号), `zm_order_no` (芝麻订单号), `credit_amount` (需冻结的额度)。

### 4.2 支付宝资金操作
- **接口**: `alipay.trade.create` / `alipay.trade.pay` (服务端 API)
- **描述**: 在需要扣款时（如违章、车损），通过服务端调用支付宝支付接口，从用户的支付宝账户中扣除相应款项。

## 5. 数据模型

### 5.1 数据模型关系图

```mermaid
erDiagram
    USERS ||--o{ RENTALS : "has"
    VEHICLES ||--o{ RENTALS : "is part of"
    RENTALS ||--o{ TRANSACTIONS : "generates"

    USERS {
        uuid id PK
        string alipay_user_id
        string name
        timestamp created_at
    }

    VEHICLES {
        uuid id PK
        string plate_number
        string model
        string status "rented, available, maintenance"
        timestamp created_at
    }

    RENTALS {
        uuid id PK
        uuid user_id FK
        uuid vehicle_id FK
        string zm_order_no
        string status "active, finished, cancelled"
        timestamp start_time
        timestamp end_time
        float amount
        timestamp created_at
    }

    TRANSACTIONS {
        uuid id PK
        uuid rental_id FK
        string type "release, deduct"
        float amount
        string status "success, failed"
        timestamp created_at
    }
```

### 5.2 数据表定义 (DDL)

```sql
-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alipay_user_id VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 车辆表
CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plate_number VARCHAR(50) UNIQUE NOT NULL,
    model VARCHAR(100),
    status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'rented', 'maintenance')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 租赁订单表
CREATE TABLE rentals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    vehicle_id UUID REFERENCES vehicles(id),
    zm_order_no VARCHAR(255) UNIQUE NOT NULL, -- 芝麻订单号
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'finished', 'cancelled')),
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    amount NUMERIC(10, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 交易记录表（押金操作）
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rental_id UUID REFERENCES rentals(id),
    type VARCHAR(20) NOT NULL CHECK (type IN ('release', 'deduct')), -- 'release' for releasing deposit, 'deduct' for deduction
    amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'success' CHECK (status IN ('success', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 设置行级安全策略 (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rentals ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- 授权 anon 角色只读权限
GRANT SELECT ON users, vehicles, rentals, transactions TO anon;

-- 授权 authenticated 角色完全权限
GRANT ALL ON users, vehicles, rentals, transactions TO authenticated;
```
