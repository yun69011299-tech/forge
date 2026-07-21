## 1. 架构设计

```mermaid
flowchart TB
    subgraph FE["前端层（纯前端 HTML 应用）"]
        UI["单页 HTML UI"]
        JS["Vanilla JS 逻辑层"]
        Store["LocalStorage 持久化层"]
    end
    subgraph DATA["数据层"]
        Seed["内置种子数据：训练计划/动作库/食物库"]
        User["用户数据：饮食记录/训练打卡/体重记录"]
    end
    subgraph EXT["外部能力"]
        Print["浏览器打印 API（导出 PDF）"]
        Download["Blob 下载（JSON 导出）"]
    end
    UI --> JS
    JS --> Store
    Store --> Seed
    Store --> User
    JS --> Print
    JS --> Download
```

## 2. 技术说明

- **前端**：原生 HTML5 + CSS3 + Vanilla JavaScript（ES2020），不引入框架
- **样式方案**：原生 CSS + CSS 变量，Tailwind 不引入（保持单文件可分发）
- **图表**：手写 SVG 折线图与圆环图（无外部依赖，便于打印导出）
- **图标**：内联 SVG（Lucide 风格手写）
- **字体**：Google Fonts CDN（Bebas Neue / Noto Sans SC / Space Grotesk）
- **数据持久化**：LocalStorage（键名 `gym.v1.*`），结构化 JSON
- **初始化工具**：无构建工具，直接打开 `index.html` 即可运行
- **后端**：无（用户明确要求 HTML 单文件方案）
- **数据库**：无（LocalStorage 替代）

## 3. 路由定义

| 路由（hash） | 用途 |
|--------------|------|
| `#/dashboard` | 总览仪表盘，默认首页 |
| `#/diet` | 饮食管理 |
| `#/training` | 训练计划 |
| `#/tutorials` | 动作教程 |
| `#/progress` | 进度追踪 |
| `#/export` | 数据导出 |

路由采用 `location.hash` 实现，无需服务器支持。

## 4. API 定义

无后端 API。所有数据通过 `Storage` 模块（封装 LocalStorage）读写：

```typescript
// 存储 Key 命名规范
type StorageKey =
  | 'gym.v1.profile'        // 用户档案：身高/起始体重/目标体重/起始日期
  | 'gym.v1.weight'         // 体重记录数组 [{date, weight, note}]
  | 'gym.v1.diet'           // 饮食记录 [{date, meal, food, kcal, p, c, f}]
  | 'gym.v1.training'       // 训练打卡 [{date, planId, completed, rpe, duration, note}]
  | 'gym.v1.facility'       // 设施使用记录 [{date, zone, minutes}]
  | 'gym.v1.measurements'   // 围度记录 [{date, waist, hip, chest, thigh, arm}]
  | 'gym.v1.favorites';     // 收藏动作/食物 ID 列表
```

## 5. 服务器架构图

不适用（纯前端应用）。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    Profile ||--o{ Weight : has
    Profile ||--o{ DietLog : has
    Profile ||--o{ TrainingLog : has
    Profile ||--o{ Measurement : has
    TrainingPlan ||--o{ Exercise : contains
    Exercise }o--|| Tutorial : references
    DietLog }o--|| FoodLibrary : references

    Profile {
        string id PK
        number height_cm
        number start_weight_kg
        number target_weight_kg
        date start_date
    }
    Weight {
        date date PK
        number weight_kg
        string note
    }
    DietLog {
        date date PK
        string meal
        string food_name
        number kcal
        number protein_g
        number carb_g
        number fat_g
    }
    TrainingLog {
        date date PK
        string plan_id FK
        boolean completed
        number rpe
        number duration_min
    }
    Measurement {
        date date PK
        number waist_cm
        number hip_cm
        number chest_cm
        number thigh_cm
        number arm_cm
    }
```

### 6.2 数据定义语言

不适用（无 SQL 数据库，使用 LocalStorage JSON 存储）。

### 6.3 种子数据规划

- **训练计划**：3 阶段 × 12 周 = 36 周排课，每周 4–5 次训练
- **动作库**：≥ 40 个动作，覆盖胸/背/腿/肩/臂/核心，含杠铃/哑铃/器械/自重四类器械
- **食物库**：≥ 60 种常见食物，含中餐、外卖、健身餐，标注热量与三大营养素
- **设施分类**：有氧区（跑步机/椭圆机/动感单车/划船机）、力量区（自由重量/综合器械）、操房（团课）、拉伸区、体测区
