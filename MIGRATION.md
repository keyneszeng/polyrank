# 数据库迁移指南

## 添加用户信息字段

如果需要添加用户信息字段到 Trader 模型，运行以下迁移：

```bash
# 生成迁移文件
npx prisma migrate dev --name add_user_info_fields

# 或直接应用迁移（生产环境）
npx prisma migrate deploy
```

## 迁移步骤

1. **更新 Prisma Schema**
   - 已添加字段：`name`, `pseudonym`, `bio`, `profileImage`

2. **运行迁移**
   ```bash
   npx prisma migrate dev
   ```

3. **重新生成 Prisma Client**
   ```bash
   npx prisma generate
   ```

4. **运行数据同步**
   ```bash
   npx tsx scripts/sync-traders.ts
   ```
   这将从交易数据中提取并更新用户信息。

## 回滚

如果需要回滚迁移：

```bash
# 查看迁移历史
npx prisma migrate status

# 回滚到上一个版本
npx prisma migrate resolve --rolled-back <migration_name>
```

## 注意事项

- 用户信息字段都是可选的（nullable）
- 现有数据不会丢失，新字段将为 null
- 同步脚本会自动填充这些字段（如果交易数据中包含）

