# 支持 Tree Shaking 的组件库示例

这是一个最小化的示例，展示如何构建一个支持原生 tree shaking 的 Vue 组件库。

## 关键配置

### 1. Rollup 配置
- ✅ `preserveModules: true` - 保持文件结构
- ✅ `preserveModulesRoot: 'src'` - 指定根目录
- ✅ 输出 ES Module 格式

### 2. package.json
- ✅ `"module"` 字段指向 ES Module 版本
- ✅ `"sideEffects"` 标记副作用文件
- ✅ `"exports"` 字段提供精确导出

### 3. 源代码结构
- ✅ 每个组件独立目录
- ✅ 使用 ES Module 导出
- ✅ CSS 文件单独处理

## 使用方式

```typescript
// ✅ 按需导入，自动 tree shaking
import { Button, Input } from 'example-ui-library'

// 打包工具会自动分析，只包含使用的组件
```

## 构建

```bash
npm run build
```

输出结构：
```
dist/
├── esm/          # ES Module（支持 tree shaking）
│   ├── components/
│   │   ├── Button/
│   │   │   ├── index.js
│   │   │   └── style.css
│   │   └── ...
│   └── index.js
├── cjs/          # CommonJS（兼容性）
└── types/        # TypeScript 类型定义
```

