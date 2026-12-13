# DESIGN.md — 奶油手帐设计规范

> 本文件是这个 App 的 UI 唯一事实来源（SSOT）。任何页面、组件、颜色、字号、间距的改动，先读这里；改完同步更新这里。

## 1. 视觉主张

**温暖、手帐、克制可爱。**

- 底色像奶油纸，主色像蜜桃果酱，文字像可可粉。
- 可爱来自圆角、贴纸、虚线和手写感标题，不来自高饱和撞色或大量动画。
- 金额和分类永远优先于装饰；装饰不能遮挡、缩小或干扰阅读。
- 一屏只允许一个视觉焦点：首页是汇总金额，记一笔页是金额输入。

## 2. 色板

所有颜色定义在 `theme/tokens.json`，由 Tailwind 与 `lib/theme.ts` 共用。页面只能使用下列语义 token。

| Token | 值 | Tailwind 示例 | 用途 |
|---|---|---|---|
| `cream.50` | `#FFFBF5` | `bg-cream-50` | 页面底色 |
| `cream.100` | `#FFF4E6` | `bg-cream-100` | 次级表面、输入区、分类贴纸底 |
| `cream.200` | `#F7E7D3` | `border-cream-200` | 卡片描边、分隔线 |
| `cream.300` | `#EFDCC8` | `border-cream-300` | 虚线、弱描边 |
| `peach.100` | `#FFE6DC` | `bg-peach-100` | 选中态浅底、贴纸 |
| `peach.400` | `#F79B82` | `bg-peach-400` | 装饰点、图标底 |
| `peach.500` | `#EE7F63` | `bg-peach-500` | 主按钮、FAB、选中态 |
| `peach.600` | `#D96A50` | `bg-peach-600` | 主色按压态 |
| `butter.100` | `#FFF2CF` | `bg-butter-100` | 收入/高亮贴纸底 |
| `butter.300` | `#FFD98C` | `bg-butter-300` | 和纸胶带、装饰点 |
| `cocoa.900` | `#4B372E` | `text-cocoa-900` | 主文字 |
| `cocoa.700` | `#6E5345` | `text-cocoa-700` | 次级文字 |
| `cocoa.400` | `#A99080` | `text-cocoa-400` | 弱文字、占位符 |
| `mint.100` | `#DFF3E9` | `bg-mint-100` | 收入胶囊底 |
| `mint.500` | `#5FAE8E` | `text-mint-500` | 收入金额 |
| `berry.100` | `#FBE2DE` | `bg-berry-100` | 支出/购物贴纸底 |
| `berry.500` | `#D96A5A` | `text-berry-500` | 支出金额 |
| `danger.500` | `#C4514A` | `text-danger-500` | 删除、错误 |

规则：

- 禁止 `gray`、`slate`、`zinc`、`neutral`、`stone` 色系。
- 禁止任意 hex class 与内联 hex；需要新颜色时先加 token。
- 收入恒为 `mint.500`，支出恒为 `berry.500`，主操作恒为 `peach.500`。
- 深色文字一律 `cocoa.900`，不要用纯黑。

## 3. 字体与字号

标题、金额、品牌字样使用 **站酷快乐体**（`ZCOOLKuaiLe_400Regular`）；正文、表单和辅助文字使用系统字体，保证中文小字可读。

| Variant | Class | 字号/行高 | 用途 |
|---|---|---|---|
| `display` | `text-display font-display` | 30/38 | 页面主标题、FAB 符号 |
| `title` | `text-title font-display` | 22/30 | 区块标题、中号金额 |
| `body` | `text-body` | 15/22 | 正文、按钮、列表主文案 |
| `caption` | `text-caption` | 12/18 | 辅助说明、日期、标签 |
| `label` | `text-caption font-semibold` | 12/18 | 小节标题 |
| `amount` | `text-amount font-display` | 34/40 | 汇总金额、金额输入 |

规则：

- 金额必须使用 `AmountText`，自动带 `tabular-nums`、正负号和收支颜色。
- 站酷快乐体只有一个字重，不要对它使用 `font-bold` 期待真实粗体。
- 同一屏字号层级不超过 4 种；不要用字号表达“更重要”以外的含义。
- 不在正文使用全大写英文、超宽字距或装饰性字体。

## 4. 间距、圆角、阴影

间距以 4 为基准。语义间距：

| Token | 值 | Class | 用途 |
|---|---|---|---|
| page | 20 | `px-page` | 页面水平留白 |
| card | 18 | `p-card` | 卡片内边距 |
| section | 28 | `mt-section` | 大区块间距 |

圆角：

| Token | 值 | Class | 用途 |
|---|---|---|---|
| sm | 12 | `rounded-sm` | 小标签、输入框内元素 |
| md | 18 | `rounded-md` | 输入框、分类贴纸 |
| lg | 24 | `rounded-lg` | 卡片、主按钮大号 |
| xl | 32 | `rounded-xl` | 大面板、空状态容器 |
| full | 999 | `rounded-full` | 胶囊、FAB、贴纸 |

阴影只有三档，统一定义在 `lib/theme.ts`：

- `shadows.card`：白卡片的暖色柔和阴影。
- `shadows.floating`：FAB、主按钮。
- `shadows.sticker`：贴纸、分段控件。

装饰规则：

- 和纸胶带：`butter.300`，高 16，宽 80 左右，`-3deg`，只放在卡片顶边。
- 贴纸角标：`StickerBadge`，最多同时出现 2 个。
- 虚线只用于空状态、提示卡和汇总卡分隔，不用于主按钮。
- 不做持续动画；按压态用透明度 0.88–0.9 与缩放 0.97。

## 5. 组件清单

基础组件统一从 `@/components/ui` 导入。

| 组件 | 文件 | 用法 | 关键规则 |
|---|---|---|---|
| `AppText` | `components/ui/AppText.tsx` | 所有文字 | 页面禁止直接使用 RN `Text` |
| `Screen` | `components/ui/Screen.tsx` | 页面容器 | 负责 SafeArea 与奶油底色 |
| `Card` | `components/ui/Card.tsx` | 卡片 | `solid/dashed/tinted/peach` 四种表面 |
| `Button` | `components/ui/Button.tsx` | 所有按钮 | `primary/secondary/ghost`，带 loading/disabled |
| `Chip` | `components/ui/Chip.tsx` | 分类选择 | 必须有 `selected` 可访问状态 |
| `SegmentedControl` | `components/ui/SegmentedControl.tsx` | 支出/收入切换 | 必须有 `selected` 可访问状态 |
| `EmojiPicker` | `components/ui/EmojiPicker.tsx` | 分类 emoji | 固定面板，选中为蜜桃浅底 + 蜜桃描边 |
| `TintPicker` | `components/ui/TintPicker.tsx` | 分类贴纸底色 | 五选一，只能使用语义 token |
| `Input` | `components/ui/Input.tsx` | 所有输入 | 金额用 `size="lg"`，普通输入用默认 |
| `AmountText` | `components/ui/AmountText.tsx` | 金额 | `signed` 时显示 +/− |
| `SectionLabel` | `components/ui/SectionLabel.tsx` | 小节标题 | 左侧蜜桃圆点 |
| `StickerBadge` | `components/ui/StickerBadge.tsx` | 贴纸角标 | 文案不超过 6 个字 |
| `Divider` | `components/ui/Divider.tsx` | 分隔 | 汇总卡用 `dashed` |
| `ConfirmDialog` | `components/ui/ConfirmDialog.tsx` | 二次确认 | 删除等不可逆操作用 `destructive`，禁止用系统 `Alert` |

业务组件：

| 组件 | 规则 |
|---|---|
| `SummaryCard` | 一屏唯一的大金额焦点；收入用薄荷胶囊；最多一个贴纸 |
| `TransactionItem` | 分类 emoji 放在浅色圆形贴纸底；点按编辑、长按删除；必须有可访问标签 |
| `CategoryRow` | 左侧贴纸 emoji + 名称；普通分类可点按编辑并有删除按钮；系统分类显示「系统」标记且无操作 |
| `TransactionForm` | 新建与编辑账单共用表单；传入账单为编辑模式，日期不可修改；字段与校验和记一笔一致；业务组件，保留在 `components/` 下，不导出到 `components/ui`、不登记设计系统页（已确认的例外） |
| `EmptyState` | 虚线圆 + emoji + 一句鼓励文案 + 一个主按钮 |

新增组件必须：

1. 从 `components/ui/index.ts` 导出；
2. 在 `app/design-system.tsx` 登记全部状态；
3. 有对应的 Jest 渲染测试或可访问性断言；
4. 在 `DESIGN.md` 的组件表补一行。

以上四条针对 `components/ui` 下的基础组件；由页面组合而成的业务组件（如 `TransactionForm`）遵循业务组件表，免于导出 `components/ui` 与登记设计系统页，除非用户另有要求。

## 6. 页面模式

### 首页

- 顶部：日期 + 问候 + 「小账本」+ 「设计系统」贴纸入口。
- 汇总卡：本月支出最大，收入次之。
- 列表：`最近账单` 小节标题 + 笔数；空状态用 `EmptyState`。
- FAB：蜜桃色圆形，右下角，带暖阴影。

### 记一笔

- 支出/收入用胶囊分段控件，选中项白底 + 轻阴影。
- 金额使用 `Input size="lg"`，占满整行。
- 分类使用三列 `Chip`，选中为蜜桃底白字；分类来自数据库，加载失败时给出可读提示。
- 备注可选，最多 50 字。
- 键盘弹起时只滚动被遮挡的输入框：金额可见时不移动页面；备注被遮挡时滚动，并保持备注与保存按钮可见。
- 保存按钮大号、整行；加载时显示 loading，不允许重复提交。

### 编辑账单

- 路由：`/transaction/edit?id=<id>`，以 modal 呈现，标题「编辑账单」。
- 表单与「记一笔」同构，可修改收支类型、金额、分类、备注；账单日期保持原值。
- 切换收支类型后，分类自动回落到新类型的第一项。
- 保存后立即同步账单列表，保存中禁止重复提交。
- 找不到账单时显示「账单不存在」和返回按钮。

### 分类

- 顶部：标题「分类」+ 支出/收入分段控件。
- 列表按排序展示，未分类固定最后。
- 普通分类点按进入编辑，右侧有删除按钮；系统分类只展示「系统」标记。
- 删除前用 `ConfirmDialog` 说明受影响的账单数；确认后账单归入未分类。
- 列表底部是「新建分类」主按钮。

### 分类编辑

- 路由：`/category/edit`，以 modal 呈现。
- 新建时可选支出/收入，编辑时类型固定。
- 名称最多 8 字，同类型不允许重名，错误文案内联显示。
- emoji 使用固定面板，底色使用 `TintPicker`。
- 键盘弹起时不推动表单，名称输入框保持可见；底部留白保证保存按钮可滚动到键盘上方；保存中不允许重复提交。

### 设计系统

- 路由：`/design-system`，从首页右上角贴纸进入。
- 必须覆盖：色板、字号、圆角、阴影、按钮、分类标签、卡片表面、金额、输入框、汇总卡片、账单条目、空状态。
- 新组件或新状态先加到这里，再进业务页面。

### 状态

- 加载：短文案 + 居中对齐，不使用全屏 spinner 遮罩。
- 空：必须有一句温暖的行动引导和一个主按钮。
- 错误：使用系统 Alert，文案说明“发生了什么 + 怎么办”，不要只显示错误码。
- 二次确认：删除等不可逆操作统一用 `ConfirmDialog`，不要用系统原生弹窗。
- 长文案：列表项最多两行，超出省略；金额不允许换行。

## 7. Do / Don't

| Do | Don't |
|---|---|
| 用 `cream` 做底、`peach` 做主动作 | 用纯白 + 纯黑 + 高饱和红蓝 |
| 用贴纸、虚线、圆角制造手帐感 | 用渐变、玻璃拟态、重阴影堆叠 |
| 一屏一个焦点 | 每个卡片都加阴影和贴纸 |
| 金额用 `AmountText` | 手写 `¥` 拼接或自己算正负号 |
| 新颜色先加 token | 直接写 `#FF0000` 或 `bg-[#...]` |
| 先改设计系统页 | 直接改业务页面导致风格漂移 |
| 保留 44×44 触控区 | 用 24×24 的小图标当按钮 |

## 8. 可访问性

- 所有可点击元素：`accessibilityRole="button"`，必要时加 `accessibilityLabel` 与 `accessibilityHint`。
- 选中态：`accessibilityState={{ selected }}`；禁用/加载：`accessibilityState={{ disabled, busy }}`。
- 触控目标不小于 44×44；小图标用 `hitSlop` 扩大。
- 不能只靠颜色表达收支：必须同时显示 `+` / `−` 或“收入/支出”文字。
- 正文与背景对比度至少 4.5:1；`cocoa.400` 只用于辅助文字。
- 列表项使用 `numberOfLines`，避免长备注撑破布局。

## 9. 验收清单

任何 UI 改动完成前逐项检查：

- [ ] `npm run ui:check` 通过（规则扫描 + lint + typecheck + Jest）。
- [ ] 没有 `gray/slate/zinc/neutral/stone` 色系，没有任意 hex。
- [ ] 页面文字使用 `AppText`，输入使用 `Input`，按钮使用 `Button`。
- [ ] 新基础组件/新状态已登记到 `app/design-system.tsx`（业务组件的例外见第 5 节）。
- [ ] 默认、按压、禁用、加载、空、错误状态都考虑过。
- [ ] 删除等不可逆操作用 `ConfirmDialog`，没有系统原生确认弹窗。
- [ ] 键盘弹起时，聚焦的输入框保持可见，主按钮可滚动到键盘上方。
- [ ] 320px 宽度下不横向溢出，长文案不撑破卡片。
- [ ] 关键操作有可访问标签，触控区不小于 44×44。
- [ ] 改动布局/颜色/字体后，用 `.kimi-code/skills/ui-visual-harness` 做一次截图验收。

## 10. 变更流程

1. 读 `DESIGN.md`，确认要改的是 token、组件还是页面。
2. 新颜色/字号/圆角先改 `theme/tokens.json`，再同步 `tailwind.config.js` 与 `lib/theme.ts`。
3. 新组件先写 `components/ui/*`，导出到 `index.ts`，再登记设计系统页。
4. 页面只组合组件，不直接写颜色和字号。
5. 补组件测试，跑 `npm run ui:check`。
6. 需要视觉确认时，调用项目 skill `ui-visual-harness`。
7. 最后更新 `DESIGN.md` 与 `docs/ui/HARNESS.md`。

## 11. Harness 命令

```bash
# 常态静态 + 组件级检查
npm run ui:check

# 单独跑规则扫描
node scripts/check-ui-rules.mjs

# 启动 App 人工查看
npx expo start
npx expo start --android

# 按需视觉验收（模拟器/真机/Web 截图）
# 见 .kimi-code/skills/ui-visual-harness/SKILL.md
```

## 12. 边界

- 纯视觉改动不改数据库 schema、迁移、`lib/api/` 的业务逻辑与 `stores/` 状态逻辑；功能需求需要变更数据模型时，单独写设计与迁移。
- 不直接编辑 `android/` 或 `ios/` 原生目录。
- 不为通过检查而放宽本文件的规则；规则变更需要单独说明理由。
