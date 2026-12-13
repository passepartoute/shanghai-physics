/* =========================================================
   3D 互动实验模块：#10 练习使用弹簧测力计（沪科版八年级 6.3）
   ========================================================= */
PHYS.registerExperiment('spring-scale', {
  questions: [
    { q: '弹簧测力计的工作原理是什么？如果超过最大测量值（量程）会怎样？', a: '在弹性限度内，弹簧的伸长量与受到的拉力成正比。超过量程会损坏弹簧，使其无法恢复原状。' },
    { q: '使用弹簧测力计前必须看清哪三件事？本实验台测力计的量程和分度值分别是多少？', a: '看清量程、分度值，并检查指针是否指在“0”刻度线上（调零）。本实验台量程为 0~5 N，分度值为 0.2 N。' },
    { q: '试着打开“模拟未调零（初始指在 0.4 N）”，此时挂上 4 个钩码（真实重力 2.0 N），指针会指在哪里？', a: '指针指在 2.4 N！未调零会使读数比真实值多出 0.4 N，必须先校零（或读数减去初始偏置）。' },
    { q: '为什么拉弹簧测力计时，要求拉力方向必须与弹簧轴线方向一致？打开“模拟斜拉”看看结果！', a: '如果斜拉，拉杆和弹簧会与外壳发生摩擦，导致测力计示数不准确（往往偏小或卡顿）。' },
    { q: '逐个增加 50 g 钩码（0.5 N/个），挂 1、2、4、6 个时测力计示数分别是多少？这说明重力与质量有什么关系？', a: '示数分别为 0.5 N、1.0 N、2.0 N、3.0 N，物体所受重力与质量成正比：G = mg（g ≈ 10 N/kg）。' },
    { q: '如果把弹簧测力计倒过来拿（手拉挂钩、吊环挂 2.0 N 钩码），示数还是 2.0 N 吗？', a: '会比 2.0 N 大！因为此时测力计自身外壳的重力也会拉长弹簧，使示数偏大。' }
  ],

  design: {
    hook: {
      title: '挂 11 个钩码会怎样？斜着拉和未调零差多少？',
      desc: '先挂 4 个钩码读出 2.0 N，再故意打开「未调零」与「超量程 11 个钩码」，让学生一眼看清不规范使用带来的全部坑。'
    },
    ladder: {
      title: '认量程与分度值 → 校零 → 挂不同钩码读数 → 归纳 G = mg',
      desc: '逐个增减 50 g 钩码，在 3D 视图看弹簧真实伸长，在放大窗读准 0.2 N 分度值并记录数据。'
    },
    pit: {
      title: '未调零偏差、斜拉摩擦与倒挂测力计',
      desc: '用开关直观演示未调零（+0.4 N 偏移）与斜拉摩擦，并口头拓展“倒挂测力计示数偏大”的中考经典题。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['展示弹簧测力计内部结构，明确工作原理：弹性限度内伸长量与拉力成正比。'] },
      { stage: '规范操作（梯子）', mins: 22, color: '#2563eb', items: ['观察 0~5 N 量程和 0.2 N 分度值，确认指针归零。', '挂 1、2、4、6、8 个 50 g 钩码（0.5 N/个），放大读数并点击记录。'] },
      { stage: '踩坑演示', mins: 12, color: '#7c3aed', items: ['演示未调零、斜拉摩擦和挂 11 个钩码超量程报警。'] },
      { stage: '随堂练习', mins: 6, color: '#0d9488', items: ['用底栏「边做边问」放大投屏提问。'] }
    ]
  },

  pitfalls: [
    { wrong: '弹簧的长度与受到的拉力成正比。', why: '漏了两个关键限定词！必须是“在弹性限度内”，弹簧的“伸长量（ΔL）”而不是总长度与拉力成正比。' },
    { wrong: '拉测力计时稍微斜一点拉没关系，只要钩码没掉就行。', why: '斜拉会使拉杆与外壳产生额外摩擦，导致读数不准；拉力方向必须与弹簧轴线在同一直线上。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var mk = PHYS.mech;

    var S = {
      count: 4,         // 钩码个数（每个 50g = 0.5N，0~11）
      zeroErr: false,   // 未调零 (+0.4 N)
      tilted: false     // 斜拉摩擦
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 17, 0), distance: 60, theta: 0.14, phi: 1.32, minDist: 30, maxDist: 105
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(mk.makeTable(44, 28));
    var stand = mk.makeStand(36);
    stand.position.set(-2, 0, 0);
    scene.add(stand);

    var scale = mk.makeSpringScale();
    scale.group.position.set(2, 26, 0);
    scene.add(scale.group);
    stand.setArmY(scale.group.position.y + scale.ringOffsetY);

    // 钩码串组
    var weightsGroup = new T.Group();
    scene.add(weightsGroup);
    var weightMeshes = [];
    for (var i = 0; i < 11; i++) {
      var w = mk.makeWeight(1.3, 1.45, i % 2 === 0 ? 0xd4af37 : 0xb45309);
      w.position.y = -i * 1.5 - 1.5;
      weightsGroup.add(w);
      weightMeshes.push(w);
    }

    var labScale = stage.addLabel('', function () { return new T.Vector3(2, 33.2, 0); }, 'blue');
    var labMass  = stage.addLabel('', function () { return new T.Vector3(2, Math.max(2, weightsGroup.position.y - S.count * 1.5 - 1.5), 0); }, 'orange');

    var insetCanvas = ctx.useInset('测力计放大', '0~5 N');
    insetCanvas.height = 200;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('增减 50 g 钩码观察弹簧伸长与指针变化；可测试“未调零”与“斜拉”反例');

    function calc() {
      var trueF = S.count * 0.5;
      var shownF = trueF + (S.zeroErr ? 0.4 : 0) - (S.tilted && trueF > 0 ? 0.3 : 0);
      shownF = Math.max(0, shownF);
      var over = shownF > 5.0;
      return { trueF: trueF, shownF: shownF, over: over, massG: S.count * 50 };
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>钩码与规范演练</h5>' +
        '<div class="ctrl-row"><span>钩码个数</span><div class="slider-wrap"><input id="sp-cnt" type="range" min="0" max="11" step="1"><output id="sp-cnt-out"></output></div></div>' +
        '<div style="display:flex;gap:6px;margin:6px 0 8px;">' +
          '<button class="btn small" id="sp-sub" style="flex:1;">− 取下一个</button>' +
          '<button class="btn small primary" id="sp-add" style="flex:1;">+ 挂一个 (0.5N)</button>' +
        '</div>' +
        '<label class="toggle"><span>⚠️ 模拟未调零（初始偏置 +0.4 N）</span><input type="checkbox" id="sp-zero"></label>' +
        '<label class="toggle"><span>⚠️ 模拟斜拉（拉杆碰外壳产生摩擦）</span><input type="checkbox" id="sp-tilt"></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>检查与读数</h5>' +
        '<div class="check-list" id="sp-checks"></div>' +
        '<div class="result-box" id="sp-res"></div>' +
        '<button class="btn primary block" id="sp-rec" style="margin-top:8px;">📝 记录这组读数</button>' +
      '</div>';

    var slCnt = ctx.sideLabEl.querySelector('#sp-cnt');
    slCnt.addEventListener('input', function () { S.count = +slCnt.value; syncAll(); });
    ctx.sideLabEl.querySelector('#sp-sub').addEventListener('click', function () { if (S.count > 0) { S.count--; syncAll(); } });
    ctx.sideLabEl.querySelector('#sp-add').addEventListener('click', function () { if (S.count < 11) { S.count++; syncAll(); } });
    ctx.sideLabEl.querySelector('#sp-zero').addEventListener('change', function (e) { S.zeroErr = e.target.checked; syncAll(); });
    ctx.sideLabEl.querySelector('#sp-tilt').addEventListener('change', function (e) { S.tilted = e.target.checked; syncAll(); });

    ctx.sideLabEl.querySelector('#sp-rec').addEventListener('click', function () {
      var p = calc();
      if (p.over || S.zeroErr || S.tilted) { ctx.toast('请先排除未调零、斜拉或超量程问题再记录'); return; }
      records.push({ cnt: S.count, m: p.massG, f: p.shownF.toFixed(1) });
      renderData();
      ctx.toast('已记录：' + S.count + ' 个钩码 → ' + p.shownF.toFixed(1) + ' N');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.cnt + ' 个</td><td>' + r.m + ' g</td><td><b>' + r.f + ' N</b></td></tr>';
          }).join('')
        : '<tr><td colspan="4" class="muted" style="padding:16px;">暂无记录，挂好钩码后点击记录。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">弹簧测力计读数记录表</strong>' +
          (records.length ? '<button class="btn small" id="sp-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>钩码</th><th>质量 m</th><th>示数 F</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#sp-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    var curF = 2.0;
    function syncAll() {
      var p = calc();
      weightMeshes.forEach(function (m, i) { m.visible = i < S.count; });
      scale.group.rotation.z = S.tilted ? 0.24 : 0;

      labScale.set('弹簧测力计 (0~5 N)');
      labMass.set(S.count ? (S.count + ' 个钩码 (' + p.massG + ' g)') : '未挂钩码');

      ctx.setReadouts([
        { label: '钩码质量', value: p.massG + ' g' },
        { label: '测力计示数', value: p.over ? '超量程!' : (p.shownF.toFixed(1) + ' N') }
      ]);

      slCnt.value = S.count;
      ctx.sideLabEl.querySelector('#sp-cnt-out').textContent = S.count + ' 个 (' + p.massG + 'g)';

      var checks = [
        '<div class="check ' + (S.zeroErr ? 'bad' : 'ok') + '">' + (S.zeroErr ? '✗ 未调零！指针存在 +0.4 N 初始偏置' : '✓ 指针已对齐 0 刻度线') + '</div>',
        '<div class="check ' + (S.tilted ? 'bad' : 'ok') + '">' + (S.tilted ? '✗ 拉力与弹簧轴线不共线，摩擦导致示数偏小' : '✓ 拉力方向与弹簧轴线一致') + '</div>',
        '<div class="check ' + (p.over ? 'bad' : 'ok') + '">' + (p.over ? '✗ 超过 5.0 N 最大量程，弹簧会永久变形！' : '✓ 未超量程（0~5 N，分度值 0.2 N）') + '</div>'
      ];
      ctx.sideLabEl.querySelector('#sp-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#sp-res').innerHTML =
        '<div>当前示数：<b>' + (p.over ? '超量程' : p.shownF.toFixed(1) + ' N') + '</b> · 真实重力 G = ' + p.trueF.toFixed(1) + ' N</div>';
    }

    stage.onFrame(function (dt) {
      var p = calc();
      curF += (p.shownF - curF) * Math.min(1, dt * 10);
      scale.setForce(curF);
      var hookY = scale.getHookBottomY(curF);
      weightsGroup.position.set(S.tilted ? 4.4 : 2.0, hookY, 0);
      mk.drawSpringScaleInset(insetCtx, insetCanvas.width, insetCanvas.height, curF, { maxN: 5, note: '分度值 0.2 N' });
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.count = 4; S.zeroErr = false; S.tilted = false;
        ctx.sideLabEl.querySelector('#sp-zero').checked = false;
        ctx.sideLabEl.querySelector('#sp-tilt').checked = false;
        syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
