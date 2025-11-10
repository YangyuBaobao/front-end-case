import { defineConfig } from 'rollup'
import typescript from '@rollup/plugin-typescript'
import vue from 'rollup-plugin-vue'
import { nodeResolve } from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import postcss from 'rollup-plugin-postcss'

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
      sourcemap: true,
    },
    plugins: [
      vue({
        css: false,  // CSS 单独处理
      }),
      typescript({
        declaration: false,
        rootDir: 'src',
        outDir: 'dist/esm',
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
    ],
    external: ['vue'],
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
        outDir: 'dist/cjs',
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
        emitDeclarationOnly: true,
        rootDir: 'src',
      }),
    ],
  },
])

