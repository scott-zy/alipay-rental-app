## 1. 架构设计
由于这是一个纯本地运行的应用，我们将采用一个简单的前端架构，所有数据存储在用户的浏览器或设备本地。这种设计无需后端服务器，简化了开发和部署。

```mermaid
graph TD
    A["用户设备 (浏览器/PWA)"] --> B["React 前端应用"];
    B --> C["浏览器本地存储 (LocalStorage / IndexedDB)"];

    subgraph "客户端"
        B
        C
    end
```

## 2. 技术栈描述
- **前端框架**: React@18 + Vite。React 用于构建用户界面，Vite 提供快速的开发服务器和构建工具。
- **UI 库**: TailwindCSS@3，用于快速构建现代化的界面样式。
- **初始化工具**: `vite-init`。
- **状态管理**: `zustand`，一个轻量级的状态管理库，用于管理食谱、冰箱食材等全局状态。
- **数据存储**: 直接使用浏览器的 `LocalStorage` API，对于更复杂的数据结构，可以考虑 `IndexedDB`。
- **后端**: 无

## 3. 路由定义
作为一个单页应用 (SPA)，我们将使用 React Router 进行路由管理。

| 路由 | 用途 |
|------|------|
| `/`  | 应用主页，重定向到 `/weekly-plan` |
| `/weekly-plan` | **本周计划页面**，展示饮食日历和采购清单 |
| `/today-recipe` | **今日食谱页面**，展示当天三餐的详细做法 |
| `/fridge` | **冰箱管理页面**，管理和查看食材存储方式 |

## 4. 数据模型
由于应用纯本地运行，我们将使用 JSON 对象来组织数据，并将其序列化后存储在 `LocalStorage` 中。

### 4.1 数据模型定义
```mermaid
erDiagram
    WEEKLY_PLAN {
        string id PK "例如 '2026-W15'"
        object days
    }

    RECIPE {
        string id PK
        string name
        string ingredients
        string instructions
        string nutrients
    }

    FRIDGE_ITEM {
        string id PK
        string name
        string storage_method "冷藏/冷冻, 是否分装等"
    }

    WEEKLY_PLAN ||--o{ RECIPE : "contains"
    FRIDGE_ITEM ||--o{ RECIPE : "related to"
```

### 4.2 数据结构示例
下面是存储在 `LocalStorage` 中的数据结构示例。

**每周计划 (`weekly_plan_2026_w15`):**
```json
{
  "id": "2026-W15",
  "days": {
    "monday": {
      "breakfast": "recipe_101",
      "lunch": "recipe_102",
      "dinner": "recipe_103"
    },
    "tuesday": { ... }
  }
}
```

**食谱 (`recipe_101`):**
```json
{
  "id": "recipe_101",
  "name": "燕麦牛奶粥",
  "ingredients": "燕麦: 50g, 牛奶: 200ml",
  "instructions": "将燕麦和牛奶放入锅中，煮沸后转小火煮5分钟。",
  "nutrients": "蛋白质: 10g, 碳水: 30g, 脂肪: 8g"
}
```

**冰箱物品 (`fridge_item_beef`):**
```json
{
  "id": "fridge_item_beef",
  "name": "牛肉",
  "storage_method": "- 冷冻保存: 将牛肉切成小块，用保鲜袋分装密封，可保存3-6个月。\n- 冷藏保存: 适用于短期内食用的牛肉，建议在1-2天内吃完。"
}
```
