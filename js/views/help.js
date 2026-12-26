/* =========================================================
   视图：学生自学指南（#/help）
   - 四步高效自学闭环（看图溯源 → 速查自测 → 3D动手验证 → 翻卡排雷）
   - 分年级冲刺路线（八年级打地基 / 九年级电热突破 / 考前压轴冲刺）
   - 本地离线保存与备份说明
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.help = function (root) {
  root.innerHTML =
    '<div class="page-head">' +
      '<div class="eyebrow">对标 2024–2026 上海初中物理（五四学制 · 沪科版） · 学生自学路线</div>' +
      '<h1 class="page-title">上海初中物理自学指南：先看见规律，再轻松记住</h1>' +
      '<p class="page-sub">物理最怕死背公式、不会建模。按下面 4 步配合本平台自学，既能看清前后知识的因果关系，也能把 23 个必做实验亲手“做透”。</p>' +
    '</div>' +

    '<div class="help-grid">' +
      '<div class="card card-pad">' +
        '<h4>🗺️ 第 1 步：卡壳先去「知识全景图」溯源</h4>' +
        '<ul>' +
          '<li>学九年级欧姆定律或压强浮力听不懂时，在 <a href="#/map">知识全景图</a> 点一下对应模块，橙色箭头会立刻标出你<strong>欠账的前置地基</strong>。</li>' +
          '<li>下方三栏诊断卡会自动提醒“还有哪几项前置未标记掌握”，逐个点「溯源 →」补齐。</li>' +
          '<li>学完一章顺手点 <strong>「⬜ 标记掌握」</strong>，右上角进度条自动记录你的 20 模块通关进度。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>📘 第 2 步：上「概念建构课」亲手推导模型</h4>' +
        '<ul>' +
          '<li>碰到 s-t / v-t 图像、平衡力辨析、柱体切割压强、动态电路 |ΔU/ΔI|、光学作图与四冲程热机等抽象难点，直接进 <a href="#/learn">概念建构课</a>（12 节 2D 互动沙盒）。</li>' +
          '<li>拖动滑块、盲测电路故障，亲眼看清规律后再点 <strong>「✅ 标记完成本课」</strong>，同时可随时打开 <strong>「🧰 速查箱」</strong> 遮罩背公式或按 <code>Ctrl+K</code> 全站秒搜。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>⚡ 第 3 步：在 3D 实验台里“故意试错”</h4>' +
        '<ul>' +
          '<li>全部 <strong>23 个 3D 互动实验</strong>都还原了真实物理规律与量程分度值（包括 <code>#21 测电功率自由连线</code> 的中考改错线关卡）。</li>' +
          '<li>别只按标准步骤做！试着故意把电流表正负接线柱接反、滑片没归最大、遮住一半凸透镜，亲眼看反常现象比背十遍解析管用。</li>' +
          '<li>每做完 3 项 <strong>「🎯 探索证据打卡（0/3）」</strong>（调参观察 + 采数/换情境 + 核对边做边想），系统会自动为你点亮所属章节的掌握进度！</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>🎯 第 4 步：刷「闯关练习」+「错题本」彻底排雷</h4>' +
        '<ul>' +
          '<li><a href="#/quiz">闯关练习</a> 收录 100 道上海中考高频母题（6 大专题 + 20 题随机模考），卡壳按 <code>H</code> 看思考脚手架；答错自动归档到 <a href="#/mistakes/quiz">我的错题本 → 闯关错题</a>，重做答对即自动消错！</li>' +
          '<li>配合 <a href="#/mistakes">107 张中考高频排雷翻卡</a>（支持 ⭐ 关注、✅ 标记已排雷、打印复习单与 JSON 备份），考前轻松清空全书雷区。</li>' +
        '</ul>' +
      '</div>' +
    '</div>' +

    '<section class="card card-pad" style="margin-top:16px;">' +
      '<div class="section-title">🧭 分年级自学推荐路线</div>' +
      '<div class="help-grid">' +
        '<div class="callout blue">' +
          '<strong>🌱 八年级打地基路线（同步预习 / 期中期末）</strong><br>' +
          '从全景图<strong>第一阶 → 第三阶</strong>顺着学：先拿下「测量规范 + 凸透镜三大光学实验」，再吃透「密度 → 受力与二力平衡 → 压强与浮力」，每学一章就去对应 3D 实验台亲手调一次数据。' +
        '</div>' +
        '<div class="callout" style="background:#f5f0ff;border-color:#ddd0fb;">' +
          '<strong>⚡ 九年级电学 & 热学突破路线</strong><br>' +
          '重点攻克<strong>第四阶</strong>：先用 <code>#15~#18</code> 练熟电表量程与串并联规律，再把 <code>#19 欧姆定律</code>、<code>#20 伏安法</code> 和 <code>#21 自由连线测电功率</code> 全部通关，最后用速查箱里的「动态电路四步法 & 电路故障表」打通计算题。' +
        '</div>' +
        '<div class="callout" style="background:var(--teal-soft);border-color:#99f6e4;">' +
          '<strong>🔥 考前压轴冲刺路线（一模 / 二模 / 中考）</strong><br>' +
          '在全景图点 <strong>「🔥 上海中考压轴溯源」</strong>，从第 20 模块倒推检查力学压强 Δp 与电学 ΔU/ΔI 整条链路；然后打开速查箱遮罩自测一遍公式与估测值，最后清空错题本里所有「未排雷」和「⭐ 关注」卡片。' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="card card-pad" style="margin-top:16px;">' +
      '<div class="section-title">💾 数据保存与离线使用说明</div>' +
      '<p class="muted" style="font-size:13.5px;line-height:1.8;margin:0;">' +
        '本平台为纯静态本地架构，无需注册登录，所有掌握进度、排雷记录与自记错题均安全保存在你的浏览器本地。换设备或清理浏览器前，记得去 <a href="#/mistakes">我的错题本 → 💾 导出 / 恢复</a> 下载一份 JSON 备份文件即可无缝迁移。' +
      '</p>' +
    '</section>';
};
