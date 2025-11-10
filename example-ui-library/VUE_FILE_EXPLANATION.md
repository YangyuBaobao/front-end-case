# Vue 单文件组件打包后的文件结构说明

## 问题：为什么有 Button.vue.js、Button.vue2.js、Button.vue3.js？

当你使用 `rollup-plugin-vue` 打包 Vue 单文件组件时，插件会将 `.vue` 文件拆分成多个部分，以支持 Vue 2 和 Vue 3 的兼容性。

---

## 文件结构分析

### 原始文件
```
src/components/Button/Button.vue
├── <template>  ← 模板部分
├── <script>    ← 逻辑部分
└── <style>     ← 样式部分
```

### 打包后的文件
```
dist/esm/components/Button/
├── Button.vue.js   ← 组合文件（最终导出）
├── Button.vue2.js  ← Vue 2 格式的 script 部分
└── Button.vue3.js  ← Vue 3 格式的 render 函数
```

---

## 各文件的作用

### 1. `Button.vue2.js` - Vue 2 格式的组件逻辑

**作用**：包含组件的选项式 API 代码（Vue 2 风格）

**内容**：
```javascript
var script = {
  name: 'Button',
  props: {
    type: {
      type: String,
      default: 'default',
      validator: (value) => ['default', 'primary', 'success', 'warning', 'danger'].includes(value)
    },
    disabled: {
      type: Boolean,
      default: false
    }
  }
};

export { script as default };
```

**说明**：
- 这是从 `<script>` 标签中提取的组件选项对象
- 使用 Vue 2 的选项式 API（Options API）
- 包含 props、data、methods 等组件逻辑

---

### 2. `Button.vue3.js` - Vue 3 格式的渲染函数

**作用**：包含模板编译后的渲染函数（Vue 3 风格）

**内容**：
```javascript
import { createElementBlock, openBlock, normalizeClass, renderSlot } from 'vue';

const _hoisted_1 = ["disabled"];

function render(_ctx, _cache, $props, $setup, $data, $options) {
  return (openBlock(), createElementBlock("button", {
    class: normalizeClass(['btn', `btn-${$props.type}`, { 'btn-disabled': $props.disabled }]),
    disabled: $props.disabled
  }, [
    renderSlot(_ctx.$slots, "default")
  ], 10 /* CLASS, PROPS */, _hoisted_1))
}

export { render };
```

**说明**：
- 这是从 `<template>` 标签编译后的渲染函数
- 使用 Vue 3 的编译时优化 API（`openBlock`、`createElementBlock`）
- 包含模板的虚拟 DOM 创建逻辑
- 使用 Vue 3 的运行时优化特性

---

### 3. `Button.vue.js` - 组合文件（最终导出）

**作用**：将 Vue 2 的 script 和 Vue 3 的 render 函数组合在一起

**内容（ESM 格式）**：
```javascript
import script from './Button.vue2.js';
import { render } from './Button.vue3.js';

script.render = render;              // 将 Vue 3 的 render 函数赋值给 Vue 2 组件
script.__scopeId = "data-v-4439b54f"; // 作用域 ID（用于 scoped CSS）
script.__file = "src/components/Button/Button.vue"; // 源文件路径

export { script as default };
```

**内容（CJS 格式）**：
```javascript
var Button_vue_vue_type_script_lang = require('./Button.vue2.js');
var Button_vue_vue_type_template_id_4439b54f_lang = require('./Button.vue3.js');

Button_vue_vue_type_script_lang.render = Button_vue_vue_type_template_id_4439b54f_lang.render;
Button_vue_vue_type_script_lang.__scopeId = "data-v-4439b54f";
Button_vue_vue_type_script_lang.__file = "src/components/Button/Button.vue";

module.exports = Button_vue_vue_type_script_lang;
```

**说明**：
- 这是最终导出的文件，其他文件导入 `Button.vue` 时实际导入的是这个文件
- 它将 Vue 2 的组件选项和 Vue 3 的渲染函数组合在一起
- 添加了作用域 ID（用于 scoped CSS）和源文件路径（用于开发工具）

---

## 为什么需要这样拆分？

### 1. Vue 2 和 Vue 3 的兼容性

你的项目配置了：
```json
"peerDependencies": {
  "vue": "^2.6.0 || ^3.0.0"  // 同时支持 Vue 2 和 Vue 3
}
```

`rollup-plugin-vue` v6 会生成兼容两种版本的代码：
- **Vue 2**：使用选项式 API，需要 `render` 函数
- **Vue 3**：使用编译时优化，但可以兼容 Vue 2 的选项式 API

### 2. 模板编译的优化

Vue 3 的模板编译器会生成优化的渲染函数：
- 使用 `openBlock` 和 `createElementBlock` 进行编译时优化
- 静态提升（hoisting）减少运行时开销
- 更好的 tree-shaking 支持

### 3. 代码分离的好处

- **可维护性**：逻辑（script）和模板（template）分离
- **可调试性**：可以单独查看每个部分
- **兼容性**：同时支持 Vue 2 和 Vue 3

---

## 执行流程

```
Button.vue (源文件)
    ↓
rollup-plugin-vue 处理
    ↓
┌─────────────────┬─────────────────┐
│  Button.vue2.js │  Button.vue3.js │
│  (组件逻辑)      │  (渲染函数)      │
└─────────────────┴─────────────────┘
    ↓              ↓
    └──────┬───────┘
           ↓
    Button.vue.js (组合)
           ↓
    最终导出给使用者
```

---

## 实际使用

当其他项目导入你的组件时：

```javascript
// 使用者代码
import Button from 'example-ui-library'

// 实际导入的是 Button.vue.js
// Button.vue.js 内部：
//   - 导入 Button.vue2.js (组件逻辑)
//   - 导入 Button.vue3.js (渲染函数)
//   - 组合后导出
```

---

## 如何优化？

### 如果只支持 Vue 2

可以在 `rollup.config.mjs` 中配置：

```javascript
vue({
  css: false,
  target: 'browser',  // 明确指定目标
  // 或者使用 vue-template-compiler (Vue 2)
})
```

### 如果只支持 Vue 3

```javascript
vue({
  css: false,
  // 使用 @vue/compiler-sfc (Vue 3)
})
```

### 当前配置（同时支持 Vue 2 和 Vue 3）

```javascript
vue({
  css: false,  // CSS 单独处理
})
```

这是默认行为，会生成兼容两种版本的代码。

---

## 总结

| 文件 | 作用 | 内容来源 |
|------|------|----------|
| `Button.vue2.js` | Vue 2 组件逻辑 | `<script>` 标签 |
| `Button.vue3.js` | Vue 3 渲染函数 | `<template>` 标签编译后 |
| `Button.vue.js` | 最终导出文件 | 组合上述两个文件 |

**这种拆分是正常的**，是 `rollup-plugin-vue` v6 为了兼容 Vue 2 和 Vue 3 而采用的设计。如果你只支持其中一个版本，可以通过配置优化，但当前的多文件结构不会影响功能。

