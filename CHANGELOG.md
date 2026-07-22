# 变更日志

所有版本变更记录于此。版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/) 规范。

格式：`主版本号.次版本号.修订号`
- **主版本号**：不兼容的 API/数据结构变更
- **次版本号**：向后兼容的新功能
- **修订号**：向后兼容的缺陷修复

---

## [1.1.0] - 2026-07-22

### 安全加固
- **CSP 内容安全策略**：添加 `<meta http-equiv="Content-Security-Policy">` 限制 script/style/font/img/connect 来源，阻止 XSS 数据外泄
- **安全 meta 标签**：添加 `referrer: strict-origin-when-cross-origin`、`robots: noindex,nofollow`、`X-Content-Type-Options: nosniff`
- **输入净化函数**：新增 `sanitize()` 去除控制字符/Null Byte + 长度限制；新增 `sanitizeNum()` 数值范围校验 + NaN/Infinity 防护
- **Store 层数据净化**：`addDiet`/`addTraining`/`addWeight`/`addCustomFood`/`addMeasurement` 全部添加写入时净化，防御纵深
- **JSON 导入校验**：新增 `validateImportData()` 验证结构和类型，限制数组最大 10000 条，文件大小限制 10MB
- **用户输入净化**：`confirmCustomFood`/`confirmAddDiet`/`confirmTraining`/`addWeightRecord`/`addMeasurementRecord` 全部添加输入净化

### 新增
- **一键部署脚本**：`deploy-oneclick.ps1` 自动完成代码验证→GitHub CLI 安装→认证→建仓→推送→Pages 启用→部署验证
- **部署脚本**：`deploy.ps1` 支持首次推送和日常更新，自动 SSH/HTTPS 切换
- **版本管理脚本**：`version.ps1` 支持版本打包、diff 生成、历史存档

### 修复
- 无

### 变更
- `index.html` 添加 CSP 和安全 meta 标签
- `app.js` Store 层 5 个 add 方法重写，增加数据层净化
- `app.js` 用户输入函数全部改用 `sanitize()`/`sanitizeNum()` 替代直接读取

### 不兼容变更
- 无（数据结构未变，旧版 JSON 备份可正常导入）

---

## [1.0.0] - 2026-07-20

### 新增
- **首版发布**
- 总览仪表盘：当日关键指标卡片、三阶段进度条、30 天设施使用热力图、今日训练/饮食待办
- 饮食管理：三餐+加餐记录、营养摄入环（蛋白/碳水/脂肪三环可视化）、60+ 内置食物库、自定义食物、本周饮食概览
- 训练计划：三阶段（适应期/进阶期/巩固期）36 周排课、本周周历视图、单次训练动作详情、RPE 主观强度打卡、自动记录设施使用
- 动作教程：40+ 动作库覆盖胸/背/腿/肩/臂/核心/有氧/拉伸八类，分步骤图文教程、要点提示、常见错误、进退阶推荐、按肌群/器械筛选、关键字搜索、收藏功能
- 进度追踪：体重趋势 SVG 折线图（含目标线、5 点移动平均）、围度记录表（腰/臀/胸/大腿/上臂）、4 档减重里程碑进度
- 数据导出：HTML 打印报告（可另存为 PDF，含档案/体重/饮食/训练/设施/围度六模块）、JSON 全量备份、JSON 导入恢复
- 设计系统：深炭灰 + 荧光绿 + 暖橙运动品牌风格，Bebas Neue / Noto Sans SC / Space Grotesk 三字体组合
- 响应式布局：桌面优先，平板侧栏折叠，移动端抽屉式导航
- 本地 HTTP 服务器脚本（PowerShell 实现）

### 性能优化
- 移除 `background-attachment:fixed`、`backdrop-filter:blur()` 等高开销 CSS 属性
- 替换 `transition:all` 为具体属性过渡
- 仪表盘热力图预计算计数映射（O(150n) → O(n+150)）
- 周历批量查询替代 7 次独立存储读取
- 搜索框 180ms 防抖
- Store 内存缓存避免重复 JSON.parse

### 文档
- 产品需求文档（PRD.md）
- 技术架构文档（TechnicalArchitecture.md）
- README 用户文档
