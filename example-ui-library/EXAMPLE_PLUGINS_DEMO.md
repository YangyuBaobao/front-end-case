# 实际示例：演示 nodeResolve 和 commonjs 的作用

## 场景 1：没有 nodeResolve 的情况

假设你的代码中需要导入一个工具函数：

```typescript
// src/utils/helper.ts
import { debounce } from 'lodash-es'  // ❌ 没有 nodeResolve 会失败

export function useDebounce(fn: Function, delay: number) {
  return debounce(fn, delay)
}
```

**构建错误**：
```
[!] Error: Could not resolve 'lodash-es' from 'src/utils/helper.ts'
```

**原因**：Rollup 不知道去哪里找 `lodash-es`，它只认识相对路径（`./`、`../`）和绝对路径。

**解决方案**：添加 `nodeResolve` 插件
```javascript
nodeResolve({
  extensions: ['.js', '.ts'],
  mainFields: ['module', 'main'],
})
```

---

## 场景 2：没有 commonjs 的情况

假设你使用了一个只提供 CommonJS 格式的包：

```javascript
// node_modules/legacy-package/index.js (CommonJS 格式)
module.exports = {
  formatDate: function(date) {
    return date.toISOString()
  }
}
```

```typescript
// src/utils/date.ts
import { formatDate } from 'legacy-package'  // ❌ 没有 commonjs 会失败

export function format(date: Date) {
  return formatDate(date)
}
```

**构建错误**：
```
[!] Error: 'formatDate' is not exported by 'legacy-package'
```

**原因**：Rollup 只能理解 ES 模块的 `export`，不理解 CommonJS 的 `module.exports`。

**解决方案**：添加 `commonjs` 插件
```javascript
commonjs()  // 自动将 module.exports 转换为 export
```

---

## 场景 3：在你的项目中的实际应用

### 当前项目结构

```
example-ui-library/
├── src/
│   ├── components/
│   │   └── Button/
│   │       ├── Button.vue      ← Vue 单文件组件
│   │       ├── index.ts        ← 导入 Button.vue
│   │       └── style.css       ← CSS 文件
│   └── index.ts
└── node_modules/
    └── rollup-plugin-vue/      ← 这个插件内部可能使用 CommonJS
```

### nodeResolve 的作用

```typescript
// src/components/Button/index.ts
import Button from './Button.vue'  // ← 需要解析 .vue 扩展名
import './style.css'                // ← 需要解析 .css 扩展名
```

**nodeResolve 配置**：
```javascript
nodeResolve({
  extensions: ['.js', '.ts', '.vue'],  // 告诉 Rollup 尝试这些扩展名
})
```

如果没有这个配置，Rollup 可能无法正确解析 `'./Button.vue'`。

### commonjs 的作用

虽然你的源代码都是 ES 模块，但**构建工具链中的依赖**可能使用 CommonJS：

```javascript
// rollup-plugin-vue 内部可能依赖 CommonJS 包
// node_modules/rollup-plugin-vue/node_modules/some-dependency/index.js
module.exports = {
  parse: function(template) { /* ... */ }
}
```

**commonjs 插件会**：
1. 检测到 `module.exports`
2. 自动转换为 ES 模块格式
3. 让 Rollup 能够正常处理

---

## 场景 4：插件执行流程

### 完整的构建流程

```javascript
// 源代码
import Button from './Button.vue'
import './style.css'

// ↓ 1. vue() 插件处理
// 将 .vue 文件拆分为 template、script、style

// ↓ 2. typescript() 插件处理
// 编译 TypeScript 代码

// ↓ 3. postcss() 插件处理
// 处理 CSS 文件

// ↓ 4. nodeResolve() 插件处理
// 解析所有 import 路径，包括：
// - 相对路径：'./Button.vue' → 'src/components/Button/Button.vue'
// - node_modules：'vue' → 'node_modules/vue/dist/vue.esm.js'

// ↓ 5. commonjs() 插件处理
// 如果依赖链中有 CommonJS 模块，转换为 ES 模块

// ↓ 最终输出
// dist/esm/index.js (ES 模块格式)
// dist/cjs/index.js (CommonJS 格式)
```

---

## 场景 5：如果移除插件会怎样？

### 测试：移除 nodeResolve

```javascript
plugins: [
  vue(),
  typescript(),
  postcss(),
  // nodeResolve(),  ← 注释掉
  commonjs(),
]
```

**可能的错误**：
```
[!] Error: Could not resolve './Button.vue' from 'src/components/Button/index.ts'
```

即使 `Button.vue` 文件存在，Rollup 也可能因为扩展名解析问题而失败。

### 测试：移除 commonjs

```javascript
plugins: [
  vue(),
  typescript(),
  postcss(),
  nodeResolve(),
  // commonjs(),  ← 注释掉
]
```

**可能的错误**：
```
[!] Error: 'parse' is not exported by 'rollup-plugin-vue/node_modules/some-dependency'
```

如果 `rollup-plugin-vue` 的依赖链中有 CommonJS 包，构建会失败。

---

## 总结

| 场景 | 需要的插件 | 原因 |
|------|-----------|------|
| 导入 npm 包 | `nodeResolve` | Rollup 需要知道去哪里找包 |
| 导入相对路径文件 | `nodeResolve` | 需要解析文件扩展名 |
| 依赖链中有 CommonJS | `commonjs` | 需要转换为 ES 模块 |
| 使用 Vue 单文件组件 | `nodeResolve` | 需要解析 `.vue` 扩展名 |
| 使用 CSS 文件 | `nodeResolve` | 需要解析 `.css` 扩展名 |

**结论**：在你的项目中，这两个插件都是**必需的**，它们解决了模块解析和格式转换的核心问题。

