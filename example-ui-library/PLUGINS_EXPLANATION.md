# Rollup 插件说明：nodeResolve 和 commonjs

## 1. @rollup/plugin-node-resolve

### 解决的问题

**Rollup 默认只能解析相对路径和绝对路径**，无法直接解析 `node_modules` 中的包。

### 没有 nodeResolve 时会发生什么？

```javascript
// 在你的代码中
import { debounce } from 'lodash-es'
import moment from 'moment'

// ❌ Rollup 会报错：
// Error: Could not resolve 'lodash-es' from 'src/index.ts'
// Error: Could not resolve 'moment' from 'src/index.ts'
```

### nodeResolve 做了什么？

1. **解析 node_modules 中的模块**
   - 自动查找 `node_modules` 目录
   - 根据 `package.json` 的 `main`、`module`、`exports` 字段找到正确的入口文件

2. **支持多种文件扩展名**
   ```javascript
   nodeResolve({
     extensions: ['.js', '.ts', '.vue'],  // 自动尝试这些扩展名
     mainFields: ['module', 'main'],      // 优先使用 ES 模块版本
   })
   ```

3. **处理包的主入口字段优先级**
   - `module` → ES 模块版本（优先，支持 tree shaking）
   - `main` → CommonJS 版本（备选）

### 实际例子

```javascript
// 假设你安装了 lodash-es
import { debounce } from 'lodash-es'

// nodeResolve 会：
// 1. 查找 node_modules/lodash-es/package.json
// 2. 读取 "module": "lodash-es.js" 或 "main": "lodash.js"
// 3. 解析为 node_modules/lodash-es/lodash-es.js
```

---

## 2. @rollup/plugin-commonjs

### 解决的问题

**很多 npm 包仍然使用 CommonJS 格式**（`module.exports`、`require()`），而 Rollup 默认只处理 ES 模块。

### 没有 commonjs 时会发生什么？

```javascript
// 假设某个依赖包使用 CommonJS
// node_modules/some-package/index.js
module.exports = {
  foo: 'bar'
}

// 你的代码
import { foo } from 'some-package'

// ❌ Rollup 会报错：
// Error: 'foo' is not exported by 'some-package'
// 因为 Rollup 无法理解 module.exports 语法
```

### commonjs 做了什么？

1. **将 CommonJS 转换为 ES 模块**
   ```javascript
   // 转换前 (CommonJS)
   module.exports = {
     foo: 'bar',
     default: 'baz'
   }
   
   // 转换后 (ES Module)
   export const foo = 'bar'
   export const default = 'baz'
   ```

2. **处理动态 require()**
   ```javascript
   // CommonJS 的动态 require
   const utils = require('./utils')
   
   // 转换为静态 import
   import utils from './utils'
   ```

3. **处理混合导出**
   ```javascript
   // 同时使用 exports 和 module.exports
   exports.foo = 'bar'
   module.exports = { baz: 'qux' }
   ```

### 为什么需要它？

即使你的代码使用 ES 模块，**你依赖的第三方包可能仍然是 CommonJS**：

- `rollup-plugin-vue` 内部可能依赖 CommonJS 包
- `rollup-plugin-postcss` 的依赖链中可能有 CommonJS 包
- 许多工具库仍然使用 CommonJS

---

## 3. 在你的项目中的实际应用

### 当前配置分析

```javascript
nodeResolve({
  extensions: ['.js', '.ts', '.vue'],  // 支持这些文件类型
  mainFields: ['module', 'main'],      // 优先 ES 模块
}),
commonjs(),  // 转换 CommonJS 依赖
```

### 为什么两者都需要？

1. **nodeResolve**：找到并解析 `node_modules` 中的包
2. **commonjs**：将找到的 CommonJS 包转换为 ES 模块

### 插件执行顺序很重要

```javascript
plugins: [
  vue(),           // 1. 先处理 .vue 文件
  typescript(),    // 2. 编译 TypeScript
  postcss(),       // 3. 处理 CSS
  nodeResolve(),   // 4. 解析 node_modules（必须在 commonjs 之前）
  commonjs(),      // 5. 转换 CommonJS（必须在 nodeResolve 之后）
]
```

**顺序原因**：
- `nodeResolve` 先找到模块
- `commonjs` 再转换找到的 CommonJS 模块

---

## 4. 如果移除这些插件会怎样？

### 移除 nodeResolve
```bash
# 构建时会报错
Error: Could not resolve './style.css' from 'src/components/Button/index.ts'
# 因为无法解析相对路径的扩展名
```

### 移除 commonjs
```bash
# 如果依赖链中有 CommonJS 包，会报错
Error: 'xxx' is not exported by 'some-commonjs-package'
```

---

## 5. 最佳实践

1. **总是使用 nodeResolve**：除非你的项目完全不使用任何 npm 包
2. **总是使用 commonjs**：因为依赖链中几乎肯定有 CommonJS 包
3. **配置顺序**：nodeResolve → commonjs
4. **external 配置**：将大型依赖（如 Vue）标记为 external，不打包进库中

```javascript
external: ['vue'],  // Vue 由使用者提供，不打包
```

---

## 总结

| 插件 | 解决的问题 | 必需性 |
|------|-----------|--------|
| `nodeResolve` | 无法解析 `node_modules` 中的包 | ⭐⭐⭐ 必需 |
| `commonjs` | 无法处理 CommonJS 格式的依赖 | ⭐⭐⭐ 必需 |

这两个插件是 Rollup 项目中的**标准配置**，几乎所有的 Rollup 项目都需要它们。

