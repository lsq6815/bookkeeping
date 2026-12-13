import {
  amountColor,
  amountTextStyle,
  categoryTintColors,
  getCategoryTint,
  shadows,
} from '@/lib/theme';
import tokens from '@/theme/tokens.json';

describe('theme', () => {
  it('getCategoryTint 命中已知底色', () => {
    expect(getCategoryTint('peach')).toBe(tokens.colors.peach[100]);
    expect(getCategoryTint('berry')).toBe(tokens.colors.berry[100]);
  });

  it('getCategoryTint 对未知或空值回退奶油色', () => {
    expect(getCategoryTint('unknown')).toBe(tokens.colors.cream[100]);
    expect(getCategoryTint(null)).toBe(tokens.colors.cream[100]);
    expect(getCategoryTint(undefined)).toBe(tokens.colors.cream[100]);
  });

  it('categoryTintColors 覆盖全部语义底色', () => {
    expect(Object.keys(categoryTintColors)).toEqual([
      'peach',
      'butter',
      'mint',
      'berry',
      'cream',
    ]);
  });

  it('收支与中性金额使用语义色', () => {
    expect(amountColor.income).toBe(tokens.colors.mint[500]);
    expect(amountColor.expense).toBe(tokens.colors.berry[500]);
    expect(amountColor.neutral).toBe(tokens.colors.cocoa[900]);
  });

  it('三种阴影与金额文字样式已定义', () => {
    expect(shadows.card).toBeTruthy();
    expect(shadows.floating).toBeTruthy();
    expect(shadows.sticker).toBeTruthy();
    expect(amountTextStyle).toEqual({ fontVariant: ['tabular-nums'] });
  });
});
