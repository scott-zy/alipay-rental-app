## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React 前端应用];
    B --> C[Supabase SDK];
    C --> D[Supabase 服务];

    subgraph "前端层"
        B
    end

    subgraph "服务层 (由 Supabase 提供)"
        D
    end
```

## 2. 技术栈描述
- **前端:** React@18 + Tailwind CSS@3 + Vite
- **初始化工具:** vite-init
- **后端:** Supabase (作为后端服务 BaaS)

## 3. 路由定义
| 路由 | 用途 |
|---|---|
| / | 首页，显示当日餐谱和营养概览 |
| /login | 登录页，允许用户进行身份验证 |
| /weekly-menu | 周度食谱页，展示和规划整周的饮食 |
| /grocery-list | 采购清单页，展示根据食谱生成的购物清单 |
| /fridge | 冰箱管理页，用于管理库存食材 |

## 4. API 定义
本项目采用 BaaS (Backend as a Service) 架构，前端应用直接通过 Supabase 客户端 SDK 与后端服务进行交互，不涉及独立的后端 API 服务。所有数据操作（CRUD）均通过 SDK 调用 Supabase 的 PostgREST API 完成。

## 5. 数据模型

### 5.1 数据模型定义
```mermaid
erDiagram
    users ||--o{ meal_plans : "has"
    users ||--o{ inventory_items : "manages"
    users ||--o{ shopping_list_items : "owns"

    meal_plans {
        uuid id PK
        uuid user_id FK
        date week_start_date
        string meal_type "breakfast, lunch, dinner"
        uuid recipe_id FK
    }

    recipes ||--o{ recipe_items : "contains"
    recipes {
        uuid id PK
        string name
        string instructions
    }

    recipe_items {
        uuid recipe_id FK
        uuid food_id FK
        float quantity
        string unit
    }

    foods {
        uuid id PK
        string name
        float protein_per_100g
        float fat_per_100g
        float carbs_per_100g
        string category "vegetable, meat, etc."
    }

    inventory_items {
        uuid id PK
        uuid user_id FK
        uuid food_id FK
        float quantity
        string unit
        date purchase_date
        date expiry_date
        string storage_type "fridge, freezer"
    }

    shopping_list_items {
        uuid id PK
        uuid user_id FK
        uuid food_id FK
        float quantity
        string unit
        boolean purchased
    }

    meal_plans }|..|| recipes : "links to"
    recipe_items }|..|| foods : "links to"
    inventory_items }|..|| foods : "links to"
    shopping_list_items }|..|| foods : "links to"
```

### 5.2 数据定义语言 (DDL)

```sql
-- 用户表 (由 Supabase Auth 自动管理，此处为简化表示)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email VARCHAR(255) UNIQUE
);

-- 食材库
CREATE TABLE foods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    category VARCHAR(50), -- e.g., meat, vegetable, fruit, dairy, carb
    protein_per_100g FLOAT DEFAULT 0,
    fat_per_100g FLOAT DEFAULT 0,
    carbs_per_100g FLOAT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 食谱表
CREATE TABLE recipes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 食谱-食材关联表
CREATE TABLE recipe_items (
    recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
    food_id UUID REFERENCES foods(id) ON DELETE RESTRICT,
    quantity FLOAT NOT NULL,
    unit VARCHAR(50), -- e.g., g, ml, piece
    PRIMARY KEY (recipe_id, food_id)
);

-- 用户周度饮食计划表
CREATE TABLE meal_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    recipe_id UUID REFERENCES recipes(id) ON DELETE CASCADE,
    meal_date DATE NOT NULL,
    meal_type VARCHAR(50) NOT NULL, -- breakfast, lunch, dinner
    UNIQUE(user_id, meal_date, meal_type)
);

-- 冰箱库存表
CREATE TABLE inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    food_id UUID REFERENCES foods(id) ON DELETE RESTRICT,
    quantity FLOAT NOT NULL,
    unit VARCHAR(50),
    purchase_date DATE DEFAULT CURRENT_DATE,
    expiry_date DATE,
    storage_type VARCHAR(50), -- fridge, freezer, pantry
    consumed BOOLEAN DEFAULT FALSE
);

-- 采购清单表
CREATE TABLE shopping_list_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    food_id UUID REFERENCES foods(id) ON DELETE RESTRICT,
    quantity FLOAT NOT NULL,
    unit VARCHAR(50),
    purchased BOOLEAN DEFAULT FALSE
);

-- RLS (Row Level Security) 策略示例
-- 用户只能访问自己的数据
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_can_access_own_meal_plans" ON meal_plans FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_can_access_own_inventory" ON inventory_items FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

ALTER TABLE shopping_list_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "user_can_access_own_shopping_list" ON shopping_list_items FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 公共数据可以被所有认证用户读取
ALTER TABLE foods ENABLE ROW LEVEL SECURITY;
CREATE POLICY "authenticated_users_can_read_foods" ON foods FOR SELECT
    USING (auth.role() = 'authenticated');

ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "authenticated_users_can_read_recipes" ON recipes FOR SELECT
    USING (auth.role() = 'authenticated');
```
