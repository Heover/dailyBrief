/**
 * 每日早报推送
 * 从 60s.viki.moe 获取每日新闻，格式化后通过 Server酱3 推送到手机。
 *
 * 数据来源：https://github.com/vikiboss/60s
 * 通知方式：Server 酱3（手机 App）
 *
 * 需要设置以下环境变量：
 *   - SERVER_UID: Server 酱3 用户 UID（从 https://sc3.ft07.com/sendkey 获取）
 *   - SERVER_KEY: Server 酱3 SendKey（从 https://sc3.ft07.com/sendkey 获取）
 *
 * 要求 Node.js >= 18（原生 fetch 支持）
 */

// ============================================================
// 配置
// ============================================================

const API_URL = "https://60s.viki.moe/v2/60s";

// ============================================================
// 工具函数
// ============================================================

/** 获取当前北京时间字符串 */
function beijingNow() {
  return new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" });
}

/** 通过 Server酱3 发送通知 */
async function sendNotification(title, desp) {
  const uid = process.env.SERVER_UID;
  const key = process.env.SERVER_KEY;

  if (!uid || !key) {
    throw new Error("未设置 SERVER_UID 或 SERVER_KEY 环境变量");
  }

  const url = `https://${uid}.push.ft07.com/send/${key}.send`;

  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ title, desp }),
  });

  const result = await resp.json();
  console.log(`📤 推送结果: ${JSON.stringify(result)}`);

  if (result.code !== 0) {
    throw new Error(`Server酱3 推送失败: ${result.message || JSON.stringify(result)}`);
  }

  return result;
}

// ============================================================
// 主流程
// ============================================================

async function main() {
  console.log(`🚀 每日早报推送开始 [${beijingNow()}]`);

  // 1. 获取数据
  console.log(`📡 获取数据: ${API_URL}`);
  const resp = await fetch(API_URL);
  if (!resp.ok) {
    throw new Error(`API 请求失败: HTTP ${resp.status}`);
  }

  const json = await resp.json();
  if (json.code !== 200) {
    throw new Error(`API 返回异常: ${json.message}`);
  }

  const { date, news, image, tip, day_of_week, lunar_date } = json.data;
  console.log(`✅ 获取成功: ${date} ${day_of_week}，共 ${news.length} 条新闻`);

  // 2. 格式化 Markdown
  const newsItems = news
    .map((item, i) => `${String(i + 1).padStart(2, "0")}. ${item}`)
    .join("\n");

  const title = `📰 每日早报 ${date} ${day_of_week}`;

  const desp = [
    `## 📅 ${date} ${day_of_week}`,
    `> 农历 ${lunar_date}`,
    "",
    `![每日早报](${image})`,
    "",
    "---",
    "",
    newsItems,
    "",
    "---",
    "",
    `> 💡 ${tip}`,
    "",
    `📮 推送时间: ${beijingNow()}`,
  ].join("\n");

  // 3. 发送通知
  console.log("📤 推送通知...");
  await sendNotification(title, desp);

  console.log(`🎉 每日早报推送完成 [${beijingNow()}]`);
}

main().catch((err) => {
  console.error(`❌ 执行失败: ${err.message}`);
  process.exit(1);
});
