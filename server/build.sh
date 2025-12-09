#!/bin/bash
# 构建脚本 - 复制共享文件到 dist

# 编译 TypeScript
npm run build || tsc

# 复制共享的 lib 目录
mkdir -p dist/lib
cp -r ../lib/* dist/lib/ 2>/dev/null || true

# 复制 Prisma schema（如果需要）
mkdir -p dist/prisma
cp -r ../prisma/* dist/prisma/ 2>/dev/null || true

echo "Build completed!"

