# GitHub 推送指南

## 步骤 1: 在 GitHub 创建仓库

1. 访问 [github.com](https://github.com)
2. 点击右上角 "+" → "New repository"
3. 填写信息：
   - **Repository name**: `polyrank`
   - **Description**: `PolyRank - Polymarket 用户排行与跟踪 WebApp`
   - **Visibility**: Public 或 Private
   - **不要**勾选 "Initialize with README"（我们已经有了）
4. 点击 "Create repository"

## 步骤 2: 连接本地仓库到 GitHub

复制 GitHub 提供的命令，或使用以下命令：

```bash
# 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/polyrank.git

# 或者使用 SSH（如果你配置了 SSH key）
git remote add origin git@github.com:YOUR_USERNAME/polyrank.git
```

## 步骤 3: 推送代码

```bash
# 推送代码到 GitHub
git branch -M main
git push -u origin main
```

## 如果遇到问题

### 需要身份验证

如果提示需要登录，使用以下方式之一：

1. **Personal Access Token**（推荐）
   - GitHub Settings → Developer settings → Personal access tokens
   - 生成新 token（选择 `repo` 权限）
   - 使用 token 作为密码

2. **SSH Key**
   - 生成 SSH key: `ssh-keygen -t ed25519 -C "your_email@example.com"`
   - 添加到 GitHub: Settings → SSH and GPG keys

### 如果远程仓库已存在文件

```bash
# 先拉取远程文件
git pull origin main --allow-unrelated-histories

# 解决冲突后推送
git push -u origin main
```

## 验证

访问 `https://github.com/YOUR_USERNAME/polyrank` 查看代码是否已推送成功。

## 后续更新

之后只需要：

```bash
git add .
git commit -m "描述你的更改"
git push
```

