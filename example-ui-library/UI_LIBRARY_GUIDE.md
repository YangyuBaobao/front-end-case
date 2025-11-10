# 支持原生 Tree Shaking 的组件库构建指南

## 📁 1. 目录结构

```
ui-library/
├── src/
│   ├── components/
│   │   ├── Button/
│   │   │   ├── index.ts          # 组件导出
│   │   │   ├── Button.vue        # 组件实现
│   │   │   └── style.css         # 组件样式
│   │   ├── Input/
│   │   │   ├── index.ts
│   │   │   ├── Input.vue
│   │   │   └── style.css
│   │   └── ...
│   ├── index.ts                  # 主入口文件
│   └── types.ts                  # 类型定义
├── dist/                         # 构建输出
│   ├── esm/                      # ES Module 格式
│   │   ├── components/
│   │   │   ├── Button/
│   │   │   │   ├── index.js
│   │   │   │   ├── Button.vue
│   │   │   │   └── style.css
│   │   │   └── ...
│   │   └── index.js
│   ├── cjs/                      # CommonJS 格式（兼容性）
│   └── types/                    # TypeScript 类型定义
├── package.json
├── rollup.config.ts
└── tsconfig.json
```

## 📝 2. 源代码结构

### 2.1 组件文件结构

**src/components/Button/index.ts**
```typescript
import Button from './Button.vue'
import './style.css'

export default Button
export { Button }
```

**src/components/Button/Button.vue**
```vue
<template>
  <button :class="['ui-button', `ui-button--${type}`]">
    <slot></slot>
  </button>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'UIButton',
  props: {
    type: {
      type: String,
      default: 'default'
    }
  }
})
</script>
```

**src/components/Button/style.css**
```css
.ui-button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}
```

### 2.2 主入口文件

**src/index.ts**
```typescript
// 方式1: 统一导出（推荐，支持 tree shaking）
export { default as Button } from './components/Button'
export { default as Input } from './components/Input'
export { default as Select } from './components/Select'
// ... 其他组件

// 方式2: 命名导出（如果组件有多个导出）
export { Button, ButtonGroup } from './components/Button'

// 方式3: 默认导出（可选，用于全量导入）
import Button from './components/Button'
import Input from './components/Input'
// ...

export default {
  Button,
  Input,
  // ...
}
```

## ⚙️ 3. Rollup 打包配置

### 3.1 rollup.config.ts

```typescript
import { defineConfig } from 'rollup'
import typescript from '@rollup/plugin-typescript'
import vue from 'rollup-plugin-vue'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import postcss from 'rollup-plugin-postcss'
import { terser } from 'rollup-plugin-terser'
import { preserveDirectives } from 'rollup-plugin-preserve-directives'

export default defineConfig([
  // ES Module 构建（支持 tree shaking）
  {
    input: 'src/index.ts',
    output: {
      dir: 'dist/esm',
      format: 'esm',
      preserveModules: true,        // 🔑 关键：保持文件结构
      preserveModulesRoot: 'src',    // 保持 src 作为根目录
      entryFileNames: '[name].js',
      chunkFileNames: '[name].js',
      sourcemap: true,
    },
    plugins: [
      vue({
        css: false,  // CSS 单独处理
      }),
      typescript({
        declaration: false,  // 类型定义单独生成
        declarationDir: undefined,
        rootDir: 'src',
      }),
      postcss({
        extract: true,  // 提取 CSS 到单独文件
        minimize: true,
      }),
      nodeResolve({
        extensions: ['.js', '.ts', '.vue'],
        mainFields: ['module', 'main'],
      }),
      commonjs(),
      preserveDirectives(),  // 保留 Vue 指令
    ],
    external: [
      'vue',
      // 其他外部依赖
    ],
  },
  
  // CommonJS 构建（兼容性）
  {
    input: 'src/index.ts',
    output: {
      dir: 'dist/cjs',
      format: 'cjs',
      preserveModules: true,
      preserveModulesRoot: 'src',
      entryFileNames: '[name].js',
      sourcemap: true,
    },
    plugins: [
      vue({ css: false }),
      typescript({
        declaration: false,
        rootDir: 'src',
      }),
      postcss({
        extract: true,
        minimize: true,
      }),
      nodeResolve({
        extensions: ['.js', '.ts', '.vue'],
      }),
      commonjs(),
    ],
    external: ['vue'],
  },
  
  // 类型定义生成
  {
    input: 'src/index.ts',
    output: {
      dir: 'dist/types',
      format: 'esm',
    },
    plugins: [
      typescript({
        declaration: true,
        declarationDir: 'dist/types',
        emitDeclarationOnly: true,  // 只生成类型定义
        rootDir: 'src',
      }),
    ],
  },
])
```

### 3.2 关键配置说明

#### `preserveModules: true`
- **作用**: 保持原始文件结构，不将所有代码打包到一个文件
- **效果**: 每个组件保持独立文件，支持按需导入

#### `preserveModulesRoot: 'src'`
- **作用**: 指定模块根目录
- **效果**: 输出路径会保持 `src/` 下的相对路径结构

#### `postcss.extract: true`
- **作用**: 将 CSS 提取到单独文件
- **效果**: 样式文件与组件文件分离，支持按需加载样式

## 📦 4. package.json 配置

```json
{
  "name": "ui-library",
  "version": "1.0.0",
  "description": "A tree-shakable UI component library",
  
  // 🔑 关键配置
  "main": "./dist/cjs/index.js",              // CommonJS 入口（兼容性）
  "module": "./dist/esm/index.js",             // ES Module 入口（tree shaking）
  "types": "./dist/types/index.d.ts",          // TypeScript 类型定义
  
  // 🔑 现代导出配置（推荐）
  "exports": {
    ".": {
      "import": "./dist/esm/index.js",         // ES Module
      "require": "./dist/cjs/index.js",        // CommonJS
      "types": "./dist/types/index.d.ts"
    },
    "./style.css": "./dist/esm/index.css",     // 样式文件
    "./package.json": "./package.json"
  },
  
  // 🔑 关键：标记无副作用，启用 tree shaking
  "sideEffects": [
    "*.css",                                    // CSS 文件有副作用（需要导入）
    "*.vue"                                     // Vue 文件有副作用
  ],
  
  // 或者完全无副作用（如果样式通过 JS 导入）
  // "sideEffects": false,
  
  "files": [
    "dist",
    "README.md"
  ],
  
  "scripts": {
    "build": "rollup -c",
    "build:watch": "rollup -c --watch",
    "type-check": "tsc --noEmit"
  },
  
  "peerDependencies": {
    "vue": "^2.6.0 || ^3.0.0"
  },
  
  "devDependencies": {
    "@rollup/plugin-commonjs": "^26.0.0",
    "@rollup/plugin-node-resolve": "^15.0.0",
    "@rollup/plugin-typescript": "^11.0.0",
    "rollup": "^4.0.0",
    "rollup-plugin-postcss": "^6.0.0",
    "rollup-plugin-preserve-directives": "^0.2.0",
    "rollup-plugin-vue": "^6.0.0",
    "typescript": "^5.0.0",
    "vue": "^2.6.14"
  }
}
```

### 4.1 package.json 字段说明

#### `main` vs `module`
- `main`: CommonJS 入口，用于 Node.js 和旧版打包工具
- `module`: ES Module 入口，用于支持 tree shaking 的打包工具

#### `exports` 字段（推荐）
- 更精确的导出控制
- 支持条件导出（import/require）
- 更好的类型支持

#### `sideEffects`
- `false`: 所有文件都无副作用，完全支持 tree shaking
- `["*.css"]`: 只有 CSS 文件有副作用，其他文件可 tree shaking
- **重要**: 如果组件有副作用（如注册全局组件），需要标记

## 🎯 5. TypeScript 配置

### 5.1 tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "lib": ["ES2020", "DOM"],
    "moduleResolution": "node",
    "declaration": true,
    "declarationMap": true,
    "outDir": "./dist/types",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "jsx": "preserve"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## ✅ 6. 使用方式

### 6.1 在项目中使用（支持 tree shaking）

```typescript
// ✅ 按需导入 - 只打包使用的组件
import { Button, Input } from 'ui-library'

// ✅ 自动 tree shaking，未使用的组件不会被打包
// 打包工具会自动分析依赖，只包含 Button 和 Input

// ✅ 如果需要样式
import 'ui-library/dist/esm/components/Button/style.css'
import 'ui-library/dist/esm/components/Input/style.css'
```

### 6.2 验证 Tree Shaking

**webpack.config.js** (使用方项目)
```javascript
module.exports = {
  mode: 'production',
  optimization: {
    usedExports: true,    // 标记未使用的导出
    sideEffects: false,   // 假设无副作用（或根据 package.json 的 sideEffects）
  },
}
```

**验证方法**:
1. 只导入一个组件：`import { Button } from 'ui-library'`
2. 构建项目
3. 检查打包产物，应该只包含 Button 相关代码

## 🔍 7. 常见问题

### 7.1 为什么需要 `preserveModules`？

**不使用 preserveModules**:
```
dist/
  └── index.js  (所有组件打包在一个文件)
```

**使用 preserveModules**:
```
dist/
  └── components/
      ├── Button/
      │   └── index.js
      └── Input/
          └── index.js
```

只有使用 `preserveModules`，打包工具才能分析单个组件文件，实现 tree shaking。

### 7.2 CSS 如何处理？

**方案1**: CSS 单独文件（推荐）
```typescript
// 组件文件
import './style.css'  // 会被提取到 dist/esm/components/Button/style.css

// 使用方需要手动导入样式
import 'ui-library/dist/esm/components/Button/style.css'
```

**方案2**: CSS-in-JS
```typescript
// 样式通过 JS 导入，自动包含
import { Button } from 'ui-library'  // 样式自动包含
```

### 7.3 Vue 组件特殊处理

Vue 组件需要特殊插件处理：
- `rollup-plugin-vue`: 处理 `.vue` 文件
- `rollup-plugin-preserve-directives`: 保留 Vue 指令（如 v-model）

## 📊 8. 完整示例对比

### 8.1 不支持 Tree Shaking 的配置（错误示例）

```typescript
// rollup.config.ts - ❌ 错误
export default {
  output: {
    file: 'dist/index.js',  // 单文件输出
    format: 'esm',
    // 没有 preserveModules
  }
}
```

```json
// package.json - ❌ 错误
{
  "main": "./dist/index.js",
  // 没有 module 字段
  // 没有 sideEffects 配置
}
```

### 8.2 支持 Tree Shaking 的配置（正确示例）

```typescript
// rollup.config.ts - ✅ 正确
export default {
  output: {
    dir: 'dist/esm',
    format: 'esm',
    preserveModules: true,      // ✅ 保持文件结构
    preserveModulesRoot: 'src', // ✅ 指定根目录
  }
}
```

```json
// package.json - ✅ 正确
{
  "main": "./dist/cjs/index.js",
  "module": "./dist/esm/index.js",  // ✅ ES Module 入口
  "sideEffects": ["*.css"],         // ✅ 标记副作用
  "exports": {                       // ✅ 现代导出
    ".": {
      "import": "./dist/esm/index.js",
      "require": "./dist/cjs/index.js"
    }
  }
}
```

## 🎉 总结

要实现原生 tree shaking，需要：

1. ✅ **目录结构**: 每个组件独立文件
2. ✅ **导出方式**: 使用 ES Module (`export`)
3. ✅ **打包配置**: 使用 `preserveModules: true` 保持文件结构
4. ✅ **package.json**: 配置 `module` 字段和 `sideEffects`
5. ✅ **TypeScript**: 生成类型定义文件

这样，用户就可以直接使用：
```typescript
import { Button, Input } from 'ui-library'
```

而不需要任何 Babel 插件！

