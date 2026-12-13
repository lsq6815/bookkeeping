import type { ReactNode } from 'react';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { CategoryRow } from '@/components/CategoryRow';
import { EmptyState } from '@/components/EmptyState';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionItem } from '@/components/TransactionItem';
import {
  AmountText,
  AppText,
  Button,
  Card,
  Chip,
  ConfirmDialog,
  Divider,
  EmojiPicker,
  Input,
  Screen,
  SectionLabel,
  SegmentedControl,
  StickerBadge,
  TintPicker,
  type SegmentedOption,
  type StickerTone,
} from '@/components/ui';
import type { Category, CategoryTint, Transaction } from '@/lib/db/schema';
import { colors, radius, shadows } from '@/lib/theme';

const swatches = Object.entries(colors).flatMap(([family, palette]) =>
  Object.entries(palette).map(([shade, value]) => ({
    name: `${family}-${shade}`,
    value,
  }))
);

const radii = Object.entries(radius);
const stickerTones: StickerTone[] = ['peach', 'butter', 'mint', 'cream', 'berry'];

const demoTransaction: Transaction = {
  id: 1,
  amount: 28.5,
  type: 'expense',
  category: 'food',
  description: '草莓奶油可颂',
  date: new Date(2026, 11, 13),
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

const demoCategory: Category = {
  id: 'food',
  type: 'expense',
  label: '餐饮',
  emoji: '🍜',
  tint: 'peach',
  sortOrder: 100,
  isSystem: false,
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

const demoSymbolCategory: Category = {
  id: 'uncategorized',
  type: 'expense',
  label: '未分类',
  emoji: '📝',
  tint: 'cream',
  sortOrder: 9999,
  isSystem: true,
  createdAt: new Date(2026, 11, 13),
  updatedAt: new Date(2026, 11, 13),
};

const demoSegments: SegmentedOption<'expense' | 'income'>[] = [
  { value: 'expense', label: '支出' },
  { value: 'income', label: '收入' },
];

interface SectionProps {
  title: string;
  hint?: string;
  padded?: boolean;
  children: ReactNode;
}

function Section({ title, hint, padded = true, children }: SectionProps) {
  return (
    <View className={padded ? 'mt-8 px-page' : 'mt-8'}>
      <SectionLabel hint={hint}>{title}</SectionLabel>
      {children}
    </View>
  );
}

export default function DesignSystemScreen() {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [segment, setSegment] = useState<'expense' | 'income'>('expense');
  const [emoji, setEmoji] = useState('🏷️');
  const [tint, setTint] = useState<CategoryTint>('peach');

  return (
    <Screen edges={['bottom']}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 48 }}
      >
        <View className="mt-4 px-page">
          <AppText variant="display">奶油手帐</AppText>
          <AppText variant="caption" tone="muted" className="mt-1">
            记账 App 的设计系统与组件清单
          </AppText>
        </View>

        <Section title="色板" hint="唯一取色来源">
          <View className="mt-2 flex-row flex-wrap justify-between">
            {swatches.map((swatch) => (
              <View key={swatch.name} className="mb-3 w-[31%]">
                <View
                  className="h-14 rounded-md border border-cream-200"
                  style={{ backgroundColor: swatch.value }}
                />
                <AppText variant="caption" tone="muted" className="mt-1">
                  {swatch.name}
                </AppText>
              </View>
            ))}
          </View>
        </Section>

        <Section title="字号" hint="标题与金额用站酷快乐体">
          <View className="mt-2">
            <AppText variant="display">小账本 · 30/38</AppText>
            <AppText variant="title" className="mt-2">
              最近账单 · 22/30
            </AppText>
            <AppText variant="body" className="mt-2">
              正文 15/22：从第一笔开始，记录生活里的小确幸。
            </AppText>
            <AppText variant="caption" tone="muted" className="mt-2">
              辅助文字 12/18 · 每笔账单都有它的故事
            </AppText>
            <AmountText
              amount={1280.5}
              type="expense"
              size="lg"
              className="mt-3"
            />
          </View>
        </Section>

        <Section title="圆角">
          <View className="mt-2 flex-row flex-wrap">
            {radii.map(([name, value]) => (
              <View key={name} className="mb-3 mr-3 items-center">
                <View
                  className="h-16 w-16 border border-cream-300 bg-cream-100"
                  style={{ borderRadius: value }}
                />
                <AppText variant="caption" tone="muted" className="mt-1">
                  {name} · {value}
                </AppText>
              </View>
            ))}
          </View>
        </Section>

        <Section title="阴影">
          <View className="mt-2 flex-row">
            <View
              className="mr-3 h-20 flex-1 items-center justify-center rounded-md bg-white"
              style={shadows.card}
            >
              <AppText variant="caption" tone="secondary">
                card
              </AppText>
            </View>
            <View
              className="mr-3 h-20 flex-1 items-center justify-center rounded-md bg-peach-500"
              style={shadows.floating}
            >
              <AppText variant="caption" tone="inverse">
                floating
              </AppText>
            </View>
            <View
              className="h-20 flex-1 items-center justify-center rounded-md bg-butter-100"
              style={shadows.sticker}
            >
              <AppText variant="caption" tone="secondary">
                sticker
              </AppText>
            </View>
          </View>
        </Section>

        <Section title="按钮" hint="三种变体 + 状态">
          <View className="mt-2 flex-row flex-wrap">
            <Button label="主按钮" className="mb-2 mr-2" />
            <Button
              label="次按钮"
              variant="secondary"
              className="mb-2 mr-2"
            />
            <Button label="文字按钮" variant="ghost" className="mb-2 mr-2" />
            <Button
              label="危险文字"
              variant="dangerGhost"
              className="mb-2 mr-2"
            />
            <Button label="小号" size="sm" className="mb-2 mr-2" />
            <Button label="大号" size="lg" className="mb-2 mr-2" />
            <Button label="禁用" disabled className="mb-2 mr-2" />
            <Button label="保存中" loading className="mb-2 mr-2" />
          </View>
        </Section>

        <Section title="分类标签">
          <View className="mt-2 flex-row flex-wrap">
            {['餐饮', '交通', '购物'].map((label, index) => (
              <Chip
                key={label}
                label={label}
                emoji={['🍜', '🚌', '🛍️'][index]}
                selected={index === 0}
                className="mb-2 mr-2 w-24"
              />
            ))}
          </View>
        </Section>

        <Section title="分段控件">
          <SegmentedControl
            className="mt-2"
            options={demoSegments}
            value={segment}
            onChange={setSegment}
          />
        </Section>

        <Section title="emoji 选择">
          <EmojiPicker className="mt-2" value={emoji} onChange={setEmoji} />
        </Section>

        <Section title="贴纸底色">
          <TintPicker className="mt-3" value={tint} onChange={setTint} />
        </Section>

        <Section title="分类条目" padded={false}>
          <CategoryRow
            category={demoCategory}
            onEdit={() => {}}
            onDelete={() => {}}
          />
          <CategoryRow
            category={demoSymbolCategory}
            onEdit={() => {}}
            onDelete={() => {}}
          />
        </Section>

        <Section title="手帐贴纸">
          <View className="mt-2 flex-row flex-wrap">
            {stickerTones.map((tone) => (
              <StickerBadge
                key={tone}
                label={tone}
                tone={tone}
                rotate={tone === 'peach'}
                className="mb-2 mr-2"
              />
            ))}
          </View>
        </Section>

        <Section title="卡片表面">
          <View className="mt-2">
            <Card className="mb-3">
              <AppText variant="body">solid：默认卡片</AppText>
            </Card>
            <Card surface="dashed" className="mb-3" elevated={false}>
              <AppText variant="body">dashed：空状态与提示</AppText>
            </Card>
            <Card surface="tinted" className="mb-3" elevated={false}>
              <AppText variant="body">tinted：次级信息</AppText>
            </Card>
            <Card surface="peach" elevated={false}>
              <AppText variant="body">peach：重点强调</AppText>
            </Card>
          </View>
        </Section>

        <Section title="金额">
          <View className="mt-2 flex-row items-center justify-between">
            <AmountText amount={88} type="income" signed />
            <AmountText amount={128.5} type="expense" signed />
            <AmountText amount={0} type="neutral" />
          </View>
          <Divider />
          <AmountText amount={1280.5} type="expense" size="lg" />
        </Section>

        <Section title="输入框">
          <Input className="mt-2" placeholder="默认输入框" />
          <Input
            size="lg"
            className="mt-3"
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <AppText variant="caption" tone="danger" className="mt-2">
            名称为空时的错误提示
          </AppText>
        </Section>

        <Section title="汇总卡片" padded={false}>
          <SummaryCard income={3200} expense={1280.5} />
        </Section>

        <Section title="账单条目" padded={false}>
          <TransactionItem
            transaction={demoTransaction}
            onPress={() => {}}
            onLongPress={() => {}}
          />
        </Section>

        <Section title="确认弹窗">
          <Button
            label="打开删除确认"
            variant="danger"
            className="mt-2 self-start"
            onPress={() => setDialogVisible(true)}
          />
        </Section>

        <Section title="空状态" padded={false}>
          <View className="h-80">
            <EmptyState onPress={() => {}} />
          </View>
        </Section>
      </ScrollView>

      <ConfirmDialog
        visible={dialogVisible}
        title="删除这笔账单？"
        message="删除后无法恢复，确定要和它说再见吗？"
        confirmLabel="删除"
        cancelLabel="再想想"
        destructive
        onCancel={() => setDialogVisible(false)}
        onConfirm={() => setDialogVisible(false)}
      />
    </Screen>
  );
}
