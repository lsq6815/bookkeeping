# 分类增删改查设计

## 背景

分类目前是 `lib/constants/categories.ts` 中的硬编码数组，账单表只保存分类字符串。用户无法新增、编辑或删除分类，也无法调整分类的视觉样式。本设计把分类升级为可管理的数据，同时保持历史账单兼容。

## 目标

- 新增底部 Tab「分类」，按支出/收入分组管理分类。
- 支持新增分类，编辑名称、emoji、贴纸底色，删除分类。
- 默认分类可编辑、可删除；每种收支各保留一个不可删除的「未分类」。
- 删除仍被账单引用的分类时，提示受影响账单数，确认后这些账单归入「未分类」。
- 「记一笔」和账单列表实时使用最新分类。

## 非目标

- 分类拖拽排序。
- 修改分类的收支类型。
- 收入与支出共享同一个分类。
- 引入第三方 emoji 选择器或图标库。

## 数据模型

新增 `categories` 表：

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | text | 分类 id，默认分类沿用 food/transport 等旧 id |
| `type` | text | `income` / `expense` |
| `label` | text | 显示名称 |
| `emoji` | text | 分类 emoji |
| `tint` | text | `peach / butter / mint / berry / cream` |
| `sort_order` | integer | 升序展示，未分类固定 9999 |
| `is_system` | integer(boolean) | 仅「未分类」为 true |
| `created_at` / `updated_at` | integer(timestamp) | 创建/更新时间 |

主键为 `(type, id)`。这样 `expense/other` 与 `income/other` 可以同时存在，且历史账单仍能按 `(type, category)` 找到分类。

迁移 `0001_*` 创建表并写入默认分类：餐饮、交通、购物、居住、娱乐、医疗、其他；工资、奖金、理财、其他；以及两种收支各一个 `uncategorized`「未分类」。种子数据保持现有 id、名称和 emoji，避免历史账单失去分类。

## 数据访问

`lib/api/categories.ts` 提供：

- `getCategories()`：按类型和排序返回全部分类。
- `getCategoryUsageCount(type, id)`：统计引用账单数。
- `addCategory()`：生成 `custom-<base36 时间>-<随机后缀>` id，排序值为当前非系统最大值 + 10。
- `updateCategory()`：更新名称、emoji、底色。
- `deleteCategory()`：拒绝系统分类；在同一数据库事务内把引用账单改为 `uncategorized`，再删除分类。

## 状态

`stores/categories.ts` 保存分类列表、加载状态和错误信息，只包含纯状态操作，避免 UI 组件把数据库模块带进测试。`lib/load-categories.ts` 负责调用 API 并写入 store，应用根布局在迁移成功后加载一次，分类页进入时刷新。

`stores/transactions.ts` 新增 `reassignCategory(type, fromId, toId)`，删除分类后同步内存中的账单。

## 界面

### 分类 Tab

- 顶部标题「分类」，`SegmentedControl` 切换支出/收入。
- 每个分类一行：底色圆形 emoji、名称；普通分类有「编辑」「删除」，系统分类显示「系统」标记。
- 列表底部「新建分类」按钮。
- 删除时先查询引用数，用 `ConfirmDialog` 提示：
  - 有引用：说明 N 笔账单将归入「未分类」。
  - 无引用：提示删除后无法恢复。

### 分类编辑页

`app/category/edit.tsx`，以 modal 呈现。

- 新建时选择支出/收入；编辑时类型固定。
- 名称输入最多 8 字，trim 后不能为空，同类型内不能重名。
- emoji 使用固定面板，底色使用五个语义 token 色块。
- 键盘弹起时不推动名称输入框；表单底部留白保证保存按钮可滚动可见；保存中禁止重复提交。

### 现有页面改造

- 「记一笔」从分类 store 读取当前类型的分类，类型切换后回落到第一个分类。
- 账单条目通过 `resolveCategory` 取名称、emoji 和底色；未知分类显示「未分类」。

## 错误处理

- 表单校验错误内联显示，保存按钮禁用。
- 分类加载失败在分类页显示重试卡片。
- 保存、删除失败使用系统 `Alert`，文案说明发生了什么和怎么办。
- API 层同样拒绝删除系统分类，避免绕过 UI。

## 测试

- `resolveCategory` 的命中与回退、`createCategoryId` 格式。
- 分类 store 的加载成功/失败、upsert、remove。
- 账单 store 的 `reassignCategory`。
- 新组件与分类条目的选中态、回调和可访问性。
- `npm run ui:check` 全量通过；按需做模拟器截图验收。

## 设计约束

- 只使用 `theme/tokens.json` 的语义色，不新增任意 hex。
- 新组件从 `components/ui/index.ts` 导出并登记到设计系统页。
- 删除等不可逆操作统一用 `ConfirmDialog`。
- 触控区不小于 44×44，并带可访问标签。
