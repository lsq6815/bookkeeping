# 账单条目编辑设计

## 背景

首页「最近账单」列表目前只支持长按删除，账单记错金额、分类或备注时只能删掉重记。本次为单个账单项增加编辑能力，复用已有的「记一笔」表单交互，保持新建与编辑体验一致。

## 目标

- 点按首页账单条目，以 modal 打开「编辑账单」页。
- 可修改收支类型、金额、分类、备注；保存后列表即时更新。
- 长按删除的现有交互保持不变。
- 新建与编辑共用同一份表单实现，避免字段与校验逻辑重复。

## 非目标

- 不修改账单日期与创建时间，不引入日期选择器。
- 不新增账单详情页。
- 不改变账单项的视觉布局、触控区与删除流程。
- 不新增按 id 查询单条账单的 API。

## 数据模型

无 schema 变更，无迁移。保存编辑时只更新 `amount / type / category / description`，并刷新 `updated_at`；`date`、`created_at` 与 `id` 保持不变。

## 数据访问

`lib/api/transactions.ts` 新增：

```ts
export interface TransactionPatch {
  amount: number;
  type: TransactionType;
  category: string;
  description: string | null;
}

export async function updateTransaction(id: number, patch: TransactionPatch) {
  // 写入 patch 与 updatedAt，返回更新后的记录
}
```

返回值为更新后的 `Transaction`；记录不存在时返回 `undefined`，由表单提示保存失败。

## 状态

`stores/transactions.ts` 新增 `updateTransaction(transaction)`：按 `id` 替换数组内对应记录，其余记录与顺序不变。

表单保存时先调用 API，再用返回值更新 store，最后 `router.back()`。列表无需重新拉取数据。

编辑页从 store 查找账单，因为入口只来自首页列表，而首页进入时已经把账单写入 store。若找不到（例如热重载或异常状态），显示「账单不存在」与「返回」按钮，不渲染表单。

## 界面

### 账单条目

`TransactionItem` 新增必填 `onPress`。可访问提示改为「点按可编辑，长按可删除」。视觉、尺寸、长按删除均不变。

### 编辑账单页

新增 `app/transaction/edit.tsx`，在 `app/_layout.tsx` 注册为 modal，标题「编辑账单」。

- 通过 `/transaction/edit?id=<id>` 进入。
- 顶部支出/收入分段控件可切换；切换后分类自动回落到新类型的第一项，与「记一笔」一致。
- 金额、分类、备注字段与校验规则完全复用现有表单。
- 底部按钮文案「保存 / 保存中…」，保存中禁止重复提交。
- 底部提示文案为「修改会立即同步到账单列表」。
- 键盘弹起时只滚动被遮挡的输入框：金额可见时不移动页面；备注被遮挡时滚动，并保持备注与保存按钮可见（复用 `useKeyboardAwareScroll`）。

### 表单抽取

`app/transaction/new.tsx` 的页面主体抽成 `components/TransactionForm.tsx`，props 为 `{ transaction?: Transaction }`：

- 不传：新建模式，默认支出、空金额、当前类型第一个分类，保存调用 `addTransaction`。
- 传入：编辑模式，用账单现有值初始化表单，保存调用 `updateTransaction`。

`app/transaction/new.tsx` 与 `app/transaction/edit.tsx` 只保留页面外壳、路由参数与标题。

## 错误处理

- 金额无效：沿用「金额无效 / 请输入大于 0 的金额」。
- 缺少分类：沿用「缺少分类 / 请先选择一个分类」。
- API 抛错：`Alert` 标题「保存失败」，展示错误信息；非 `Error` 时用「请稍后重试」。
- API 返回空记录：`Alert` 标题「保存失败」，内容「未能保存账单」。
- 编辑页找不到账单：居中提示「账单不存在」与一句说明，提供「返回」按钮。

## 测试

- `lib/__tests__/api-transactions.test.ts`：`updateTransaction` 传入 id、patch 与 `updatedAt`。
- `stores/__tests__/transactions.test.ts`：按 id 替换记录；id 不存在时列表保持不变。
- 新增 `__tests__/screens/edit-transaction.test.tsx`：
  - 表单回填账单现有金额、类型、分类、备注；
  - 保存调用更新 API、同步 store 并返回；
  - 切换收支类型后分类回落到新类型第一项；
  - 账单不存在时展示提示与返回按钮；
  - 保存失败与非 `Error` 兜底文案。
- `__tests__/screens/home.test.tsx`：点按账单项跳转 `/transaction/edit` 且参数 `id` 正确。
- `__tests__/screens/new-transaction.test.tsx` 保持通过，验证抽取后新建流程无回归。
- 完成后运行 `npm run ui:check`。

## 设计约束

- 不新增颜色、字号或圆角 token；编辑页复用 `SegmentedControl / Input / Chip / Button / SectionLabel`。
- 页面文字使用 `AppText`，输入使用 `Input`，按钮使用 `Button`。
- 可点击元素保留可访问角色与 44×44 触控区。
- 同步更新 `DESIGN.md`：
  - `TransactionItem` 规则改为点按编辑、长按删除；
  - 业务组件表补充 `TransactionForm`；
  - 页面模式新增「编辑账单」小节。
