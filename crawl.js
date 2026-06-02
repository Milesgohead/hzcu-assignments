#!/usr/bin/env node
/**
 * 学在城院作业爬虫
 * 使用 Playwright 自动登录并抓取作业数据
 * 
 * 环境变量:
 *   USERNAME - 学号
 *   PASSWORD - 密码
 *   OUTPUT   - 输出 JSON 文件路径 (默认: public/assignments.json)
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const LOGIN_URL = 'https://course.hzcu.edu.cn/ua/login?platform=WEB';
const DASHBOARD_URL = 'https://courses.hzcu.edu.cn/user/index#/';

// 课程颜色映射
const COURSE_COLORS = {
  '离散控制系统': '#f59e0b',
  '机械设计基础': '#3b82f6',
  '伺服电机技术': '#8b5cf6',
  '机器人技术及其应用': '#ec4899',
  '电子技术': '#10b981',
  '文献检索与科技写作': '#6366f1',
};

function getCourseColor(course) {
  return COURSE_COLORS[course] || '#6b7280';
}

async function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function crawl() {
  const username = process.env.USERNAME;
  const password = process.env.PASSWORD;
  const outputPath = process.env.OUTPUT || 'public/assignments.json';

  if (!username || !password) {
    console.error('错误: 请设置 USERNAME 和 PASSWORD 环境变量');
    process.exit(1);
  }

  console.log('🚀 启动浏览器...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.0',
  });
  const page = await context.newPage();

  try {
    // Step 1: 访问登录页，会被重定向到统一认证
    console.log('📍 访问登录页面...');
    await page.goto(LOGIN_URL, { waitUntil: 'networkidle', timeout: 30000 });
    await delay(2000);

    // Step 2: 输入账号密码
    console.log('🔑 输入账号密码...');
    const userInput = await page.locator('input[name="username"], #username, input[type="text"]').first();
    const passInput = await page.locator('input[name="password"], #password, input[type="password"]').first();
    
    if (!await userInput.isVisible().catch(() => false)) {
      // 尝试更通用的选择器
      const inputs = await page.locator('input').all();
      let foundUser = false;
      for (const input of inputs) {
        const type = await input.getAttribute('type');
        const name = await input.getAttribute('name');
        if ((type === 'text' || name === 'username') && !foundUser) {
          await input.fill(username);
          foundUser = true;
        } else if (type === 'password') {
          await input.fill(password);
        }
      }
    } else {
      await userInput.fill(username);
      await passInput.fill(password);
    }

    // Step 3: 点击登录
    console.log('➡️  点击登录...');
    const loginBtn = await page.locator('button[type="submit"], .btn-login, button:has-text("登录"), button:has-text("登")').first();
    await loginBtn.click();

    // 等待登录完成，跳转到 dashboard
    console.log('⏳ 等待登录完成...');
    await page.waitForURL(/courses\.hzcu\.edu\.cn/, { timeout: 30000 });
    await delay(3000);

    console.log('✅ 登录成功');

    // Step 4: 抓取待办事项
    console.log('📋 抓取待办作业...');
    
    // 获取动态流中的作业信息
    const activities = await page.locator('[class*="activity"], [class*="todo"], [class*="feed-item"], .dynamic-list > div, .stream-item').all();
    
    const pendingAssignments = [];
    const completedAssignments = [];
    let id = 1;

    for (const activity of activities) {
      try {
        const text = await activity.textContent();
        if (!text) continue;

        // 匹配 "作业" 关键词
        const isAssignment = text.includes('作业');
        if (!isAssignment) continue;

        // 提取课程名
        const courseMatch = text.match(/课程\s*([\u4e00-\u9fa5]+)/);
        const course = courseMatch ? courseMatch[1] : '未知课程';

        // 提取作业标题
        const titleMatch = text.match(/[《「]([^》」]+)[》」]|"([^"]+)"|作业\s*[：:]\s*(.+?)(?:\s|$)/);
        const title = titleMatch ? (titleMatch[1] || titleMatch[2] || titleMatch[3]) : '未知作业';

        // 提取截止时间
        const deadlineMatch = text.match(/(\d{4})[-./年](\d{1,2})[-./月](\d{1,2})[日]?\s*(\d{1,2})[:：](\d{2})/);
        let deadline = null;
        if (deadlineMatch) {
          const [_, y, m, d, h, min] = deadlineMatch;
          deadline = `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}T${h.padStart(2,'0')}:${min}:00`;
        }

        // 判断状态
        const isPending = text.includes('待提交') || text.includes('即将截止') || text.includes('截止');
        const isGraded = text.includes('成绩') || text.includes('分');
        const scoreMatch = text.match(/(\d+(?:\.\d+)?)\s*分/);

        if (isPending && deadline) {
          pendingAssignments.push({
            id: String(id++),
            course,
            title,
            deadline,
            status: 'pending',
            color: getCourseColor(course),
          });
        } else if (isGraded) {
          completedAssignments.push({
            id: String(id++),
            course,
            title,
            deadline: deadline || new Date().toISOString(),
            status: 'graded',
            score: scoreMatch ? parseFloat(scoreMatch[1]) : undefined,
            color: getCourseColor(course),
          });
        }
      } catch (e) {
        // 跳过解析失败的条目
      }
    }

    // 如果上面没有抓取到，尝试从"待办事项"区域抓取
    if (pendingAssignments.length === 0) {
      console.log('🔍 尝试从待办事项区域抓取...');
      
      const todos = await page.locator('a[href*="course"]').all();
      for (const todo of todos) {
        try {
          const text = await todo.textContent();
          if (!text || !text.includes('作业')) continue;
          
          // 尝试获取父元素中的课程信息
          const parent = await todo.locator('xpath=..');
          const parentText = await parent.textContent();
          
          const courseMatch = (parentText || text).match(/([\u4e00-\u9fa5]+(?:基础|系统|技术|应用))/);
          const course = courseMatch ? courseMatch[1] : '未知课程';
          
          const deadlineMatch = (parentText || text).match(/(\d{4})[-./年](\d{1,2})[-./月](\d{1,2})[日]?\s*(\d{1,2})[:：](\d{2})/);
          if (!deadlineMatch) continue;
          
          const [_, y, m, d, h, min] = deadlineMatch;
          pendingAssignments.push({
            id: String(id++),
            course,
            title: text.replace(/\s+/g, ' ').trim(),
            deadline: `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}T${h.padStart(2,'0')}:${min}:00`,
            status: 'pending',
            color: getCourseColor(course),
          });
        } catch (e) {}
      }
    }

    // 合并结果
    const allAssignments = [...pendingAssignments, ...completedAssignments];

    if (allAssignments.length === 0) {
      console.log('⚠️ 未抓取到作业数据，使用备用数据');
    } else {
      console.log(`✅ 抓取完成: ${pendingAssignments.length} 项待提交, ${completedAssignments.length} 项已完成`);
    }

    // 写入 JSON
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, JSON.stringify(allAssignments, null, 2));
    console.log(`💾 数据已保存: ${outputPath}`);

  } catch (error) {
    console.error('❌ 爬取失败:', error.message);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

crawl();
