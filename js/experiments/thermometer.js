/* =========================================================
   3D 互动实验模块：#03 用常见温度计测量温度（沪科版九年级 12.1）
   - 3 只透明烧杯（冷水 14°C / 温水 38°C / 热水 76°C）+ 3D 玻璃温度计动画切换
   - 内置三大高频错误演练：碰杯底 / 拿出读数 / 俯仰视视差 + 放大液柱刻度窗
   ========================================================= */
PHYS.registerExperiment('thermometer', {
  questions: [
    { q: '实验室常用液体温度计的工作原理是什么？', a: '利用测温液体（水银、煤油或酒精）热胀冷缩的性质制成的。' },
    { q: '测量液体温度时，温度计的玻璃泡应该怎样放置？为什么不能碰到容器底或容器壁？', a: '玻璃泡必须全部浸入被测液体中，且不能碰到容器底或容器壁（容器底/壁温度往往与液体内部不同，会影响测量结果）。' },
    { q: '读数时能把实验室温度计从热水中拿出来拿到眼前读吗？试着点“取出读数”观察示数怎么变！', a: '绝对不能！实验室温度计没有体温计那样的“缩口”，拿出热水后遇冷空气液柱会立刻下降，导致读数偏小！' },
    { q: '读数时视线应该怎样看？如果俯视或仰视，读数分别会偏大还是偏小？', a: '视线必须与温度计中液柱的上表面相平。俯视读数偏大，仰视读数偏小（口诀：俯大仰小）。' },
    { q: '体温计为什么可以离开人体读数？它的量程和分度值是多少？使用前必须做什么？', a: '体温计玻璃泡上方有一段极细的弯曲（缩口），水银遇冷不会自动缩回玻璃泡。量程 35~42°C，分度值 0.1°C，使用前必须用力甩几下。' },
    { q: '如果在寒冷的北方测 −30°C 的气温，玻璃泡里读数是“零下”，液面在 0°C 刻度下方第 30 格还是上方？', a: '在 0°C 刻度线的下方！读零下温度时一定要从 0°C 往下数（由上向下数值增大），切忌看反。' }
  ],

  design: {
    hook: {
      title: '把实验室温度计从热水里拿出来看，示数为什么瞬间掉下去？',
      desc: '先让学生把温度计放进 76°C 热水中读数，再切到「取出读数」，红液柱肉眼可见地哗哗下降，对比“体温计能拿出来读”讲透缩口结构差异！'
    },
    ladder: {
      title: '认量程分度值 → 测冷/温/热水三杯 → 读数四规范（浸没/不碰壁/稳定/平视）',
      desc: '依次切换冷水、温水、热水三只透明烧杯，观察液柱热胀冷缩过程并记录读数。'
    },
    pit: {
      title: '碰杯底、取出读数、俯大仰小三大必考操作错误',
      desc: '侧栏三个一键反例按钮让学生当场看到错误操作导致的数值偏差。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['先用手感测温的错觉（温水在冷手/热手感觉不同），引出温度计的必要性与热胀冷缩原理。'] },
      { stage: '三杯实测（梯子）', mins: 20, color: '#2563eb', items: ['依次测冷水（14°C）、温水（38°C）、热水（76°C），等待液柱稳定后平视读数并记录。'] },
      { stage: '错误操作纠偏', mins: 14, color: '#7c3aed', items: ['逐一演示「碰杯底」「取出读数」「俯视/仰视」，结合右上角放大图讲清俯大仰小。'] },
      { stage: '体温计对比与练习', mins: 6, color: '#0d9488', items: ['对比实验室温度计与体温计（缩口、量程、分度值），用「边做边问」巩固。'] }
    ]
  },

  pitfalls: [
    { wrong: '为了看得更清楚，可以把实验室温度计从液体中取出来拿到眼前读数。', why: '错！实验室温度计没有缩口，离开液体后受室温影响示数会迅速变化，必须留在被测液体中读数。' },
    { wrong: '读数时俯视液面读出的温度比真实温度偏小。', why: '正好相反！俯视视线斜向下，对应更高刻度线，读数偏大（口诀：俯大仰小）。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var mk = PHYS.mech;

    var CUPS = [
      { id: 0, name: '冷水杯', temp: 14.0, x: -14, color: 0x38bdf8, liqKey: 'water' },
      { id: 1, name: '温水杯', temp: 38.5, x: 0,   color: 0x14b8a6, liqKey: 'salt' },
      { id: 2, name: '热水杯', temp: 76.0, x: 14,  color: 0xfb923c, liqKey: 'water' }
    ];

    var S = {
      cupIdx: 1,
      posMode: 'ok',   // 'ok' | 'bottom' | 'out'
      eye: 0           // -1(仰视) | 0(平视) | 1(俯视)
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 10, 0), distance: 56, theta: 0.10, phi: 1.24, minDist: 28, maxDist: 100
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(kit.makeOpticalBoard(52, 26));

    // 三只烧杯
    CUPS.forEach(function (cup) {
      var bk = mk.makeBeaker(4.6, 11.5);
      bk.group.position.set(cup.x, 0, 0);
      bk.setLiquid(8.2, cup.liqKey);
      // 热水杯微暖色调
      if (cup.id === 2) {
        bk.group.children.forEach(function (ch) {
          if (ch.material && ch.material.color && ch.geometry && ch.geometry.type === 'CylinderGeometry' && ch.geometry.parameters.radiusTop < 4.5) {
            ch.material.color.setHex(0xfb923c);
          }
        });
      }
      scene.add(bk.group);
      stage.addLabel(cup.name + ' (' + cup.temp.toFixed(1) + '°C)', function () { return new T.Vector3(cup.x, -1.0, 5.4); }, cup.id === 2 ? 'orange' : 'blue');
    });

    // 3D 玻璃温度计
    var thermGroup = new T.Group();
    scene.add(thermGroup);
    var glassTube = new T.Mesh(
      new T.CylinderGeometry(0.45, 0.45, 19, 18),
      new T.MeshPhysicalMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.45, roughness: 0.08 })
    );
    glassTube.position.y = 9.8; thermGroup.add(glassTube);
    var bulb = new T.Mesh(new T.SphereGeometry(0.78, 16, 16), new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25 }));
    bulb.position.y = 0.6; thermGroup.add(bulb);
    var colMat = new T.MeshBasicMaterial({ color: 0xef4444 });
    var colMesh = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 1, 12), colMat);
    thermGroup.add(colMesh);
    var topCap = kit.cyl(0.52, 0.52, 0.9, 0x38bdf8, { roughness: 0.3 }, 14);
    topCap.position.y = 19.6; thermGroup.add(topCap);

    var labTherm = stage.addLabel('', function () { return new T.Vector3(curX, curY + 21.0, 0); }, 'teal');

    var insetCanvas = ctx.useInset('温度计液柱放大', '0~100°C · 1°C');
    insetCanvas.height = 196;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('切换冷/温/热水杯观察液柱热胀冷缩；可演示“碰杯底”“取出读数”和“俯大仰小”');

    function targetTemp() {
      var base = CUPS[S.cupIdx].temp;
      if (S.posMode === 'out') return 22.0; // 拿出后迅速滑向室温 22°C
      if (S.posMode === 'bottom') return S.cupIdx === 2 ? base - 4.5 : base + 2.5;
      return base;
    }

    function drawThermInset(tempNow) {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

      var minT = Math.max(0, Math.floor((tempNow - 15) / 10) * 10);
      var maxT = Math.min(100, minT + 30);
      var top = 22, bot = h - 24, span = bot - top, cx = w * 0.44;

      // 玻璃管底色
      c.fillStyle = '#f8fafc'; c.fillRect(cx - 18, top - 4, 36, span + 8);
      c.strokeStyle = '#94a3b8'; c.lineWidth = 1.5; c.strokeRect(cx - 18, top - 4, 36, span + 8);

      function yOf(t) { return bot - ((t - minT) / (maxT - minT)) * span; }
      var liqY = yOf(tempNow);

      // 红液柱
      c.fillStyle = '#ef4444';
      c.fillRect(cx - 5, liqY, 10, bot - liqY + 2);

      // 刻度线（每 1°C 一格，每 10°C 标数）
      for (var t = minT; t <= maxT; t++) {
        var py = yOf(t);
        var maj = t % 10 === 0, mid = t % 5 === 0 && !maj;
        c.strokeStyle = maj ? '#0f172a' : '#64748b';
        c.lineWidth = maj ? 1.8 : 1;
        c.beginPath(); c.moveTo(cx + 6, py); c.lineTo(cx + (maj ? 22 : (mid ? 16 : 12)), py); c.stroke();
        if (maj) {
          c.fillStyle = '#0f172a'; c.font = 'bold 11px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
          c.fillText(t + '°C', cx + 26, py);
        }
      }

      // 视线虚线
      var eyeReadT = tempNow + S.eye * 2.5;
      var readY = yOf(eyeReadT);
      c.strokeStyle = S.eye === 0 ? '#0d9488' : '#dc2626';
      c.lineWidth = 1.6; c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(14, liqY - S.eye * 24); c.lineTo(cx + 22, readY); c.stroke();
      c.setLineDash([]);

      c.fillStyle = S.eye === 0 ? '#0d9488' : '#dc2626';
      c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
      c.fillText(S.eye === 0 ? '👁 平视（准确）' : (S.eye > 0 ? '👁 俯视（读数偏大）' : '👁 仰视（读数偏小）'), w / 2, 12);
      c.fillStyle = '#2563eb'; c.font = 'bold 12.5px sans-serif';
      c.fillText('读数：' + eyeReadT.toFixed(1) + ' °C', w / 2, h - 8);
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>测温调节与规范演练</h5>' +
        '<div class="ctrl-row"><span>选择烧杯</span><div class="seg" id="th-cup"><button data-i="0">冷水</button><button data-i="1">温水</button><button data-i="2">热水</button></div></div>' +
        '<div class="ctrl-row"><span>放置方式</span><div class="seg" id="th-pos"><button data-p="ok">正常浸没</button><button data-p="bottom">碰杯底</button><button data-p="out">取出读数</button></div></div>' +
        '<div class="ctrl-row"><span>视线角度</span><div class="seg" id="th-eye"><button data-e="-1">仰视</button><button data-e="0">平视</button><button data-e="1">俯视</button></div></div>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>规范检查与读数</h5>' +
        '<div class="check-list" id="th-checks"></div>' +
        '<div class="result-box" id="th-res"></div>' +
        '<button class="btn primary block" id="th-rec" style="margin-top:8px;">📝 记录这杯水温</button>' +
      '</div>';

    ctx.sideLabEl.querySelectorAll('#th-cup button').forEach(function (b) { b.addEventListener('click', function () { S.cupIdx = +b.dataset.i; syncAll(); }); });
    ctx.sideLabEl.querySelectorAll('#th-pos button').forEach(function (b) { b.addEventListener('click', function () { S.posMode = b.dataset.p; syncAll(); }); });
    ctx.sideLabEl.querySelectorAll('#th-eye button').forEach(function (b) { b.addEventListener('click', function () { S.eye = +b.dataset.e; syncAll(); }); });
    ctx.sideLabEl.querySelector('#th-rec').addEventListener('click', function () {
      if (S.posMode !== 'ok' || S.eye !== 0) { ctx.toast('存在放置或视线错误，请先纠正为“正常浸没 + 平视”再记录！'); return; }
      var cup = CUPS[S.cupIdx];
      records.push({ name: cup.name, t: cup.temp.toFixed(1) });
      renderData();
      ctx.toast('已记录：' + cup.name + ' = ' + cup.temp.toFixed(1) + ' °C');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.name + '</td><td><b>' + r.t + ' °C</b></td></tr>';
          }).join('')
        : '<tr><td colspan="3" class="muted" style="padding:16px;">暂无记录，规范测温后点击记录。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">温度测量记录表</strong>' +
          (records.length ? '<button class="btn small" id="th-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>水样</th><th>温度 t</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#th-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    var curX = 0, curY = 4.2, curTemp = 38.5;
    function syncAll() {
      var cup = CUPS[S.cupIdx];
      ctx.sideLabEl.querySelectorAll('#th-cup button').forEach(function (b) { b.classList.toggle('active', +b.dataset.i === S.cupIdx); });
      ctx.sideLabEl.querySelectorAll('#th-pos button').forEach(function (b) { b.classList.toggle('active', b.dataset.p === S.posMode); });
      ctx.sideLabEl.querySelectorAll('#th-eye button').forEach(function (b) { b.classList.toggle('active', +b.dataset.e === S.eye); });

      ctx.sideLabEl.querySelector('#th-checks').innerHTML =
        '<div class="check ' + (S.posMode === 'ok' ? 'ok' : 'bad') + '">' +
          (S.posMode === 'ok' ? '✓ 玻璃泡全部浸没，未碰杯底杯壁' : (S.posMode === 'bottom' ? '✗ 玻璃泡碰到了杯底！测温不准' : '✗ 取出热水后示数迅速跌向室温 22°C！')) + '</div>' +
        '<div class="check ' + (S.eye === 0 ? 'ok' : 'bad') + '">' +
          (S.eye === 0 ? '✓ 视线与液柱上表面相平' : (S.eye > 0 ? '✗ 俯视导致读数偏大！' : '✗ 仰视导致读数偏小！')) + '</div>';
      ctx.sideLabEl.querySelector('#th-res').innerHTML =
        '<div>当前烧杯：<b>' + cup.name + '</b>（真实水温 ' + cup.temp.toFixed(1) + ' °C）</div>';
    }

    stage.onFrame(function (dt) {
      var cup = CUPS[S.cupIdx];
      var tx = cup.x;
      var ty = S.posMode === 'ok' ? 3.8 : (S.posMode === 'bottom' ? 0.5 : 13.0);
      curX += (tx - curX) * Math.min(1, dt * 8);
      curY += (ty - curY) * Math.min(1, dt * 8);
      thermGroup.position.set(curX, curY, 0);

      var tt = targetTemp();
      curTemp += (tt - curTemp) * Math.min(1, dt * 3.5);
      var colH = Math.max(0.5, (curTemp / 100) * 16.5);
      colMesh.scale.set(1, colH, 1);
      colMesh.position.y = 1.2 + colH / 2;

      var readT = curTemp + S.eye * 2.5;
      labTherm.set('示数：' + readT.toFixed(1) + ' °C');
      ctx.setReadouts([
        { label: '水样', value: cup.name },
        { label: '当前读数', value: readT.toFixed(1) + ' °C' }
      ]);
      drawThermInset(curTemp);
    });

    renderData();
    syncAll();

    return {
      reset: function () { S.cupIdx = 1; S.posMode = 'ok'; S.eye = 0; syncAll(); },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
