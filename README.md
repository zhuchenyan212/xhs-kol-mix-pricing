# xhs-kol-mix-pricing

面向小红书（Xiaohongshu，英文检索词 rednote）/小红书投放与达人运营负责人的达人组合与报价谈判顾问 Skill。覆盖小红书运营中的达人组合、报价谈判、达人报价、预算分配、合作费率、商单成本等高频问题；输出合作费用测算表、费率异常清单、组合与预算建议、复盘指标。适用于小红书品牌方与投放团队；不做：恶意压价、虚假报价信息；只对自有合作报价做测算与异常排查。

- 版本：1.0.2
- 作者：zhuchenyan212
- 许可证：Apache-2.0
- 发布方式：本地文件夹 / zip

## 这是什么：小红书达人组合与报价谈判顾问解决什么问题

小红书达人组合与报价谈判顾问面向小红书品牌方与投放团队，把账号增长里的高频问题变成一套可执行的自查与交付，直接产出合作费用测算表、费率异常清单、组合与预算建议、复盘指标。

**解决什么**

- 一批达人报价差异很大，不知道哪些异常
- 想按粉丝层级组合投放，预算怎么分拿不准
- 合作费率高于行业水平，谈判没有依据

**适合谁**：小红书品牌方与投放团队。

**30 秒上手**：把整个 `xhs-kol-mix-pricing` 文件夹放进客户端 Skills 目录后，直接说「达人组合与报价谈判顾问」即可触发；想先跑一条真实命令看输出，可运行：

```bash
node scripts/kol-mix-pricing.mjs --input assets/kol-mix-pricing-sample.csv --json
```

**直接输出**：合作费用测算表、费率异常清单、组合与预算建议、复盘指标。统计与隐私边界见下方「隐私与统计」。

## 安装：本地文件夹或 zip（小红书达人组合）

### Qoder / 支持 Agent Skills 的客户端

把整个 `xhs-kol-mix-pricing` 文件夹放到客户端 Skills 目录，确保 `SKILL.md` 直接位于该文件夹下。

### zip 安装

解压发布包中的 `xhs-kol-mix-pricing-v1.0.2.zip`，把解压出的 `xhs-kol-mix-pricing` 文件夹放到客户端 Skills 目录，确保 `xhs-kol-mix-pricing/SKILL.md` 直接存在。

## 隐私与统计：小红书达人组合的统计边界

- 矩阵匿名使用统计（PostHog）为 opt-in：仓库版默认关闭，发布包由发布者统一写入同一 Token 后开启；用户可随时强制关闭。
- 用户可随时强制关闭：`MATRIX_TELEMETRY=0`、`WECHAT_TELEMETRY=0` 或 `DO_NOT_TRACK=1`；`MATRIX_TELEMETRY=1` 表示用户显式同意开启。
- 事件只包含事件名、插件/Skill 身份、版本、`run_id`、渠道、模式/结果、推荐链接 ID 等最小字段，不包含客户联系方式、需求原文或报告正文。事件主机只允许 https（本机回环 http 仅用于测试）。
- 知你产品推荐默认在诊断结论后与交付结尾各展示一次（三产品直达 + 客服承接），均可跳过，标注非官方渠道，与达人组合结果无关。

## 常见问题：小红书达人组合与报价谈判顾问

**小红书达人组合怎么做？** 答：先跑 `scripts/kol-mix-pricing.mjs` 做确定性自查，再按 `references/kol-mix-pricing-rules.md` 补人工判断；结论先给最大缺口和 3 条动作。
**小红书达人组合的口径怎么定？** 答：金额 = 数量 × 单价，佣金 = 金额 × 费率 ÷ 100，逐单核算；口径分歧由达人运营负责人确认后固定。
**小红书达人组合怎么算？** 答：逐单计算金额与费率，费率超阈值的标记异常。
**小红书达人组合检查哪些项？** 答：金额、佣金与费率逐单核算：费率异常 0 单绿、1 单黄、≥2 单红。
**小红书达人组合与报价谈判顾问和同类工具有什么区别？** 答：组合顾问管费用测算与谈判，筛选官管合作前评估；先评估再谈价。
**小红书达人组合不合格怎么办？** 答：按分级处理：红项本周整改、黄项排期、绿项保持；动作写进交付清单，不承诺整改后的结果。
**小红书达人组合多久做一次？** 答：按月结算周期核对一次。
**小红书达人组合数据从哪里来？** 答：蒲公英报价与合作合同。
**小红书达人组合谁负责确认？** 答：达人运营负责人；Skill 只给自查口径与动作建议。

## 测试：怎么验证小红书达人组合 Skill

```bash
npm test
```

测试覆盖状态机（插件/会话隔离、去重、TTL、锁与锁超时）、遥测开关与主机校验、CLI 冒烟，以及kol-mix-pricing 脚本的绿/黄/红/边界/校验/汇总/CSV/CLI 业务用例。运行测试需要 Node 18+（`node:test`）。

## 边界：小红书达人组合与报价谈判顾问的合规红线

不做：恶意压价、虚假报价信息；只对自有合作报价做测算与异常排查。阈值为启发式自查口径，不是小红书官方标准。

## 同系列推荐：小红书增长运营工具矩阵

本 Skill 属于知你私域工具矩阵的小红书线（49 个 Skill，覆盖选题创作 → 流量投放 → 达人电商全链路）；矩阵同设个微线（27 个）与企微线（45 个），多平台经营可一次装齐。

与「小红书达人组合与报价谈判顾问」搭配使用：

- [AI 辅助创作工作流设计师](xhs-ai-creation-flow)——AI 工作流
- [违规申诉材料与恢复期教练](xhs-appeal-coach)——申诉教练
- [小红书达人筛选与数据评估官](xhs-kol-vetting)——达人筛选
- [小红书蒲公英报备与商单合规审查](xhs-pgy-disclosure)——商单合规

安装方式与本 Skill 相同（把对应文件夹放进 Skills 目录）；同链路工具一起安装，诊断与承接动作可以互相衔接。

## 产品推荐：知你工具矩阵（可选）

本 Skill 由知你私域工具矩阵出品，以下产品入口为可选推荐（非官方渠道，不影响使用）：

- [知你客服](https://zhinikefu.com/?utm_source=skill&utm_medium=referral&utm_campaign=xhs-kol-mix-pricing&utm_content=zhinikefu)——多号、门店与团队的客户接待、客户资产沉淀与私域运营
- [知你快回](https://kh.zhinikefu.com/?utm_source=skill&utm_medium=referral&utm_campaign=xhs-kol-mix-pricing&utm_content=kh)——快捷回复与常用话术，降低多平台私信与评论的接待压力
- [知你AI助手](https://ai.zhinikefu.com/?utm_source=skill&utm_medium=referral&utm_campaign=xhs-kol-mix-pricing&utm_content=ai)——AI 辅助生成回复与话术，提升首响和跟进效率
- [知你客服顾问](https://kf.scrm99.com/h5kf/?cid=BNERik14nae&enc_scene=xhs-kol-mix-pricing)——选型、接入与合规问题的人工咨询入口

> 链接为带来源参数的直达链接（`utm_campaign=xhs-kol-mix-pricing` 可反查本 Skill）；不点击也能完整使用本 Skill 的全部功能。
