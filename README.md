# 学在城院 · 作业看板

自动爬取学在城院作业数据，实时显示倒计时，支持浏览器桌面通知。

## 特性

- ✅ 每 30 分钟自动爬取最新作业
- ✅ 实时倒计时（天/时/分/秒）
- ✅ 桌面通知提醒新作业
- ✅ 按课程分组显示
- ✅ 已提交/已评分状态追踪
- ✅ Notion 风格极简设计
- ✅ 完全免费（GitHub Actions + GitHub Pages）

## 快速开始

### 部署教程

详见 [GITHUB_SETUP.md](./GITHUB_SETUP.md)

### 简要步骤

1. Fork 本仓库或创建新仓库上传代码
2. 在仓库 Settings → Secrets → Actions 中添加：
   - `STUDENT_ID` = 你的学号
   - `STUDENT_PASSWORD` = 你的密码
3. 开启 GitHub Pages（Source 选 GitHub Actions）
4. 手动触发 Actions 运行
5. 访问 `https://你的用户名.github.io/仓库名/`

## 技术栈

- React 18 + TypeScript + Vite
- Tailwind CSS
- Playwright（爬虫）
- GitHub Actions（定时任务）
- GitHub Pages（免费托管）

## 目录结构

```
├── .github/workflows/    # GitHub Actions 配置
├── public/
│   └── assignments.json  # 作业数据（自动更新）
├── src/
│   ├── sections/         # 页面组件
│   ├── hooks/            # 自定义 Hooks
│   ├── types/            # TypeScript 类型
│   └── pages/            # 页面
├── crawl.js              # Playwright 爬虫脚本
├── GITHUB_SETUP.md       # 详细部署教程
└── README.md             # 本文件
```

## 手动更新数据

如果 GitHub Actions 还没配好，可以直接编辑 `public/assignments.json`：

```json
[
  {
    "id": "1",
    "course": "离散控制系统",
    "title": "第四章作业",
    "deadline": "2026-05-31T23:59:00",
    "status": "pending",
    "color": "#f59e0b"
  }
]
```

`status` 可选值：`pending`（待提交）/ `submitted`（已提交）/ `graded`（已评分）

## License

MIT
