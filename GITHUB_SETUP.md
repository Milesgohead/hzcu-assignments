# GitHub Actions 自动爬取设置教程

## 概述

本系统使用 GitHub Actions 每 **30 分钟自动登录**学在城院，爬取最新作业数据，并自动部署到 GitHub Pages。

**完全免费**，无需服务器。

---

## 第一步：注册 GitHub 账号

如果你还没有 GitHub 账号，去 https://github.com/signup 注册。

---

## 第二步：创建新仓库

1. 登录 GitHub，点击右上角 **+** → **New repository**
2. 仓库名填写：`hzcu-assignments`
3. 选择 **Public**（公开）
4. 勾选 **Add a README file**
5. 点击 **Create repository**

---

## 第三步：上传代码

### 方法 A：使用 GitHub 网页上传（推荐新手）

1. 打开你刚创建的仓库页面
2. 点击 **Add file** → **Upload files**
3. 把本项目的所有文件拖拽上传

### 方法 B：使用 Git 命令行

```bash
# 克隆你的仓库
git clone https://github.com/你的用户名/hzcu-assignments.git
cd hzcu-assignments

# 把本项目的文件复制进去
cp -r /path/to/this/project/* .

# 提交上传
git add .
git commit -m "初始提交"
git push origin main
```

---

## 第四步：设置 Secrets（重要！）

这是最关键的一步，存储你的学号密码（加密安全）：

1. 打开仓库页面，点击 **Settings**（设置）
2. 左侧菜单点击 **Secrets and variables** → **Actions**
3. 点击 **New repository secret**
4. 添加以下两个 Secret：

### Secret 1
- **Name**: `STUDENT_ID`
- **Value**: `32303057`（你的学号）
- 点击 **Add secret**

### Secret 2
- **Name**: `STUDENT_PASSWORD`
- **Value**: `你的密码`
- 点击 **Add secret**

> ⚠️ **安全性说明**：Secrets 会被 GitHub 加密存储，任何人都看不到密码（包括你自己），只能修改不能查看。

---

## 第五步：开启 GitHub Pages

1. 仓库页面点击 **Settings**
2. 左侧菜单点击 **Pages**
3. **Source** 选择 **GitHub Actions**
4. 保存

---

## 第六步：手动触发第一次运行

1. 仓库页面点击 **Actions**
2. 点击左侧的 **自动爬取作业并部署**
3. 点击右侧的 **Run workflow** → **Run workflow**
4. 等待运行完成（约 2-3 分钟）

---

## 第七步：访问你的看板

运行完成后，你的看板地址是：

```
https://你的用户名.github.io/hzcu-assignments/
```

例如：`https://chensiyuan.github.io/hzcu-assignments/`

---

## 如何查看运行状态

1. 仓库页面点击 **Actions**
2. 绿色 ✅ = 成功
3. 红色 ❌ = 失败，点击可以查看日志

---

## 常见问题

### Q: 密码会泄露吗？
**不会。** GitHub Secrets 使用 AES-256 加密存储，连仓库所有者都无法查看。

### Q: 30分钟频率会不会太频繁？
不会。GitHub Actions 免费额度每月 2000 分钟，30分钟一次每月约 1440 次，完全够用。

### Q: 如何修改爬取频率？
编辑 `.github/workflows/crawl-and-deploy.yml`，修改 cron 表达式：
```yaml
# 每小时一次
- cron: '0 * * * *'

# 每15分钟一次
- cron: '*/15 * * * *'
```

### Q: 爬虫失败了怎么办？
1. 检查 Actions 日志看错误信息
2. 确认学号密码是否正确
3. 可能是学在城院网站改版，需要更新爬虫代码

### Q: 如何更新前端样式？
直接修改代码，push 到仓库，GitHub Actions 会自动重新构建部署。

---

## 文件说明

| 文件 | 说明 |
|------|------|
| `crawl.js` | Playwright 爬虫脚本 |
| `public/assignments.json` | 作业数据（会被爬虫覆盖） |
| `.github/workflows/crawl-and-deploy.yml` | 自动化流程配置 |
| `src/` | 前端 React 代码 |
