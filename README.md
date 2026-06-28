# 每日早报推送

每天北京时间 06:00 自动从 [60s.viki.moe](https://60s.viki.moe) 获取每日新闻，通过 Server酱3 推送到手机。

## 数据来源

- API: `https://60s.viki.moe/v2/60s`
- 项目: [vikiboss/60s](https://github.com/vikiboss/60s)

## 工作方式

```
GitHub Action (每日 06:00) → 获取 JSON 数据 → 格式化 Markdown → Server酱3 推送
```

## 配置 Secrets

在仓库 Settings → Secrets and variables → Actions → Secrets 中配置：

| Secret | 说明 |
|--------|------|
| `SERVER_UID` | Server酱3 UID |
| `SERVER_KEY` | Server酱3 SendKey |

## 手动触发

在 Actions 页面选择 "每日早报推送" workflow → Run workflow。

## 本地测试

```bash
# 设置环境变量后运行
$env:SERVER_UID="your_uid"
$env:SERVER_KEY="your_key"
node scripts/daily_brief.mjs
```
