#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const SCAN_DIRS = ['app', 'components', 'lib'];
const SKIP_DIRS = new Set(['node_modules', '.git', '.expo', '__tests__']);
const DIRECT_TEXT_ALLOWED = new Set(['app/_layout.tsx']);

const CLASS_RULES = [
  {
    name: 'neutral-palette',
    pattern:
      /\b(?:bg|text|border|from|via|to|ring|shadow|placeholder)-(?:gray|slate|zinc|neutral|stone)-(?:50|[1-9]00)\b/g,
    message: '禁止灰色系 class，请改用 cream / cocoa 语义 token',
  },
  {
    name: 'arbitrary-color',
    pattern:
      /\b(?:bg|text|border|from|via|to|ring|shadow|placeholder)-\[#[0-9a-fA-F]{3,8}\]/g,
    message: '禁止任意 hex class，请使用 theme/tokens.json 中的 token',
  },
  {
    name: 'inline-hex',
    pattern: /(['"`])#[0-9a-fA-F]{3,8}\1/g,
    message: '禁止内联 hex 颜色，请从 lib/theme 取色',
  },
];

const violations = [];

function addViolation(file, line, message, excerpt) {
  violations.push({
    file: path.relative(ROOT, file).split(path.sep).join('/'),
    line,
    message,
    excerpt: excerpt.trim().slice(0, 120),
  });
}

function lineAt(content, index) {
  return content.slice(0, index).split('\n').length;
}

async function collect(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) {
      continue;
    }

    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collect(fullPath)));
    } else if (/\.(tsx|ts)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
}

const files = (
  await Promise.all(
    SCAN_DIRS.filter((dir) => existsSync(dir)).map((dir) =>
      collect(path.join(ROOT, dir))
    )
  )
).flat();

for (const file of files) {
  const content = await readFile(file, 'utf8');
  const relative = path.relative(ROOT, file).split(path.sep).join('/');

  for (const rule of CLASS_RULES) {
    for (const match of content.matchAll(rule.pattern)) {
      addViolation(
        file,
        lineAt(content, match.index ?? 0),
        rule.message,
        match[0]
      );
    }
  }

  if (!relative.startsWith('components/ui/') && !DIRECT_TEXT_ALLOWED.has(relative)) {
    const importPattern =
      /import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+['"]react-native['"]/gs;

    for (const match of content.matchAll(importPattern)) {
      const imported = match[1];
      if (/\bText\b/.test(imported) && !/\bTextInput\b/.test(imported)) {
        addViolation(
          file,
          lineAt(content, match.index ?? 0),
          '不要在页面/业务组件里直接使用 RN Text，请改用 @/components/ui 的 AppText',
          match[0].replace(/\s+/g, ' ')
        );
      }
      if (/\bTextInput\b/.test(imported)) {
        addViolation(
          file,
          lineAt(content, match.index ?? 0),
          '不要直接使用 RN TextInput，请改用 @/components/ui 的 Input',
          match[0].replace(/\s+/g, ' ')
        );
      }
    }
  }
}

const designSystemPath = path.join(ROOT, 'app/design-system.tsx');
if (!existsSync(designSystemPath)) {
  addViolation(
    designSystemPath,
    1,
    '缺少设计系统预览页 app/design-system.tsx',
    ''
  );
} else {
  const designSystem = await readFile(designSystemPath, 'utf8');
  const requiredSections = [
    '色板',
    '字号',
    '圆角',
    '阴影',
    '按钮',
    '分类标签',
    '分段控件',
    'emoji 选择',
    '贴纸底色',
    '分类条目',
    '卡片表面',
    '金额',
    '确认弹窗',
    '空状态',
  ];

  for (const section of requiredSections) {
    if (!designSystem.includes(section)) {
      addViolation(
        designSystemPath,
        1,
        `设计系统页缺少「${section}」区块`,
        ''
      );
    }
  }
}

if (!existsSync(path.join(ROOT, 'DESIGN.md'))) {
  addViolation(path.join(ROOT, 'DESIGN.md'), 1, '缺少 DESIGN.md 设计规范', '');
}

if (violations.length > 0) {
  console.error(`\nUI Harness 规则检查失败：${violations.length} 处\n`);
  for (const violation of violations) {
    console.error(`  ${violation.file}:${violation.line}  ${violation.message}`);
    if (violation.excerpt) {
      console.error(`    ${violation.excerpt}`);
    }
  }
  console.error(
    '\n修复提示：先读 DESIGN.md，再从 theme/tokens.json、components/ui 与 lib/theme.ts 里取样式。\n'
  );
  process.exit(1);
}

console.log(`UI Harness 规则检查通过：扫描 ${files.length} 个文件。`);
