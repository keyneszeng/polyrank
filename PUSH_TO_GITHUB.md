# 推送到 GitHub - 快速指南

## ✅ 已完成

- ✅ Git 仓库已初始化
- ✅ 所有文件已提交（69 个文件，6601 行代码）

## 📋 下一步：连接到 GitHub 并推送

### 方法 1: 使用 HTTPS（推荐新手）

1. **在 GitHub 创建新仓库**
   - 访问 https://github.com/new
   - 仓库名：`polyrank`
   - 选择 Public 或 Private
   - **不要**勾选 "Initialize with README"
   - 点击 "Create repository"

2. **连接并推送**
   ```bash
   # 添加远程仓库（替换 YOUR_USERNAME）
   git remote add origin https://github.com/YOUR_USERNAME/polyrank.git
   
   # 重命名分支为 main（如果 GitHub 使用 main）
   git branch -M main
   
   # 推送代码
   git push -u origin main
   ```

3. **如果提示登录**
   - 使用你的 GitHub 用户名
   - 密码使用 **Personal Access Token**（不是 GitHub 密码）
   - 如何获取 Token：
     - GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
     - Generate new token (classic)
     - 选择 `repo` 权限
     - 复制生成的 token 作为密码

### 方法 2: 使用 SSH（如果已配置）

```bash
# 添加 SSH 远程仓库
git remote add origin git@github.com:YOUR_USERNAME/polyrank.git

# 推送
git branch -M main
git push -u origin main
```

## 🔍 验证

推送成功后，访问 `https://github.com/YOUR_USERNAME/polyrank` 查看你的代码。

## 📝 后续更新

之后只需要：

```bash
git add .
git commit -m "描述更改"
git push
```

## ⚠️ 注意事项

- 确保 `.env` 文件在 `.gitignore` 中（已包含）
- 不要推送敏感信息（API keys、密码等）
- 所有敏感配置都通过环境变量管理

