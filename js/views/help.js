/* =========================================================
   视图：使用说明 & 后续实验扩展指南（#/help）
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.help = function (root) {
  root.innerHTML =
    '<div class="page-head">' +
      '<div class="eyebrow">离线使用 · 课堂投屏 · 渐进嵌入实验</div>' +
      '<h1 class="page-title">使用说明 & 扩展新实验指南</h1>' +
      '<p class="page-sub">整个平台采用零构建、纯静态 HTML + 本地 Three.js，不依赖网络，拷贝文件夹到教室电脑直接双击 <code>index.html</code> 即可打开。</p>' +
    '</div>' +

    '<div class="help-grid">' +
      '<div class="card card-pad">' +
        '<h4>🗺️ 1. 知识全景图怎么用？</h4>' +
        '<ul>' +
          '<li><strong>单击章节</strong>：自动高亮它的橙色前置基础与绿色后续进阶，帮学生建立知识网。</li>' +
          '<li><strong>双击章节</strong>：直接跳进本章已上线的 3D 互动实验。</li>' +
          '<li><strong>标记已掌握</strong>：右上角实时记录全学段 20 章学习进度（保存在本机浏览器）。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>🖥️ 2. 课堂投屏小技巧</h4>' +
        '<ul>' +
          '<li>点击实验页右上角 <strong>「⛶ 全屏演示」</strong> 一键占满投影画面。</li>' +
          '<li>提问时点底栏 <strong>「放大题目」</strong>，后排同学也能清楚看题。</li>' +
          '<li>有学生答错，点 <strong>「老师工具 → 记一道错题」</strong>，下课自动汇总到错题集。</li>' +
        '</ul>' +
      '</div>' +

      '<div class="card card-pad">' +
        '<h4>📖 3. 备课与教案微调</h4>' +
        '<ul>' +
          '<li>所有 22 个必做实验均配有 <strong>钩子 / 梯子 / 坑</strong> 与 45 分钟时间线。</li>' +
          '<li>点击 <strong>「✏️ 改教案」</strong> 可直接在页面里改字，自动保存到本机，并支持直接打印。</li>' +
        '</ul>' +
      '</div>' +
    '</div>' +

    '<section class="card card-pad" style="margin-top:16px;">' +
      '<div class="section-title">🧩 如何把剩下的 21 个实验逐个嵌入这个框架？</div>' +
      '<p class="muted" style="font-size:13.5px;line-height:1.8;margin:0 0 12px;">' +
        '平台已经把 3D 渲染底座（<code>js/core/three-kit.js</code>）、实验外壳（<code>js/views/experiment-shell.js</code>）、教案与错题集全部解耦好了。每新增一个 3D 实验，只需要做 3 步：' +
      '</p>' +
      '<ol style="font-size:13.5px;line-height:1.9;padding-left:20px;margin:0 0 14px;">' +
        '<li>新建 <code>js/experiments/&lt;实验id&gt;.js</code>，参照 <code>js/experiments/convex-lens.js</code> 调用 <code>PHYS.registerExperiment(id, { questions, design, pitfalls, mount(ctx) })</code>；</li>' +
        '<li>在 <code>js/data/experiments.js</code> 中给对应实验条目加上 <code>status: \'ready\', module: \'&lt;实验id&gt;\'</code>；</li>' +
        '<li>在 <code>index.html</code> 的实验模块区增加一行 <code>&lt;script src="./js/experiments/&lt;实验id&gt;.js"&gt;&lt;/script&gt;</code>。</li>' +
      '</ol>' +
      '<div class="section-title" style="font-size:14px;">💡 推荐的下一批优先嵌入顺序（课堂投屏收益最高）</div>' +
      '<pre class="prompt">第一批精品实验（力学 + 电学 + 光学三巨头）：\n' +
      '  ✅ #07 凸透镜成像（已上线：js/experiments/convex-lens.js）\n' +
      '  ⏭ #16 串并联电路电流特点（3D 电路板 + 放大电流表表盘 + 试触与量程检查）\n' +
      '  ⏭ #13 浮力大小与哪些因素有关（实验台弹簧测力计 + 生活情境：轮船装货 / 潜水艇）\n' +
      '\n' +
      '你可以随时直接对我说：“现在帮我把 #16 串并联电流 和 #13 浮力 实验嵌进来”。</pre>' +
    '</section>';
};
