/* =========================================================
   概念建构课 · 第 01–05 节（运动图像 / 声波三特性 / 物态变化 / 受力平衡 / 压强切割与异形容器）
   每节课通过 PHYS.registerLesson({ slug, no, tag, short, sub, title, intro, chapter, expId, domain, mount(el) }) 注册
   ========================================================= */
window.PHYS = window.PHYS || {};
PHYS.lessons = PHYS.lessons || [];
PHYS.registerLesson = function (def) { PHYS.lessons.push(def); };

/* ---------------------------------------------------------
   01. 读懂运动图像：s-t 与 v-t 双图联动沙盒
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'st-vt',
  no: '01',
  tag: '01 · 读图破局',
  short: '读懂运动图像',
  sub: 's-t 与 v-t 双图联动',
  title: '读懂运动图像：s-t 斜率看快慢，v-t 面积算路程',
  intro: '上海中考最爱在“同一条斜线或水平线”上做文章：s-t 图里的水平线代表静止，v-t 图里的水平线却代表匀速！拖动时间滑块或切换运动过程，亲眼把两张图一一对齐。',
  chapter: 'c2',
  expId: 'avg-speed',
  domain: 'motion',
  mount: function (el) {
    var modes = {
      uniform: {
        name: '匀速直线运动（v 恒定）',
        sFn: function (t, v0) { return v0 * t; },
        vFn: function (t, v0) { return v0; },
        note: function (t, v0) {
          return 's-t 图是过原点的<strong>倾斜直线</strong>（斜率 = ' + v0.toFixed(1) + ' m/s）；v-t 图是<strong>水平直线</strong>，下方阴影矩形面积 = ' + v0.toFixed(1) + ' × ' + t.toFixed(1) + ' = <strong>' + (v0 * t).toFixed(1) + ' m</strong>，恰好等于路程 s！';
        }
      },
      rest: {
        name: '静止不动（v = 0）',
        sFn: function () { return 18; },
        vFn: function () { return 0; },
        note: function () {
          return '物体始终停在 s = 18 m 处不动：s-t 图是一条<strong>水平直线</strong>，v-t 图贴在<strong>时间轴（v = 0）</strong>上。千万别把 s-t 图的水平线误当成匀速！';
        }
      },
      stopgo: {
        name: '先匀速 → 中途停靠 4s → 再高速',
        sFn: function (t) {
          if (t <= 3) return 4 * t;
          if (t <= 7) return 12;
          return 12 + 8 * (t - 7);
        },
        vFn: function (t) {
          if (t < 3) return 4;
          if (t < 7) return 0;
          return 8;
        },
        note: function (t) {
          var s = modes.stopgo.sFn(t);
          var avg = t > 0 ? (s / t) : 0;
          return '0~3 s 匀速 4 m/s，3~7 s 静止（s 不变、v = 0），7~10 s 匀速 8 m/s。注意：10 s 全程总路程 36 m，全程平均速度 = 36 ÷ 10 = <strong>3.6 m/s</strong>（停靠的 4 s 必须算进总时间，且 ≠ (4+8)/2 = 6 m/s）！当前时刻平均速度：<strong>' + avg.toFixed(2) + ' m/s</strong>。';
        }
      },
      chase: {
        name: '甲乙同向追及（甲快乙慢）',
        sFn: function (t) { return 4 * t; },
        s2Fn: function (t) { return 12 + 2 * t; },
        vFn: function () { return 4; },
        v2Fn: function () { return 2; },
        note: function (t) {
          var s1 = 4 * t, s2 = 12 + 2 * t;
          var status = Math.abs(t - 6) < 0.25 ? '🎯 <strong>t = 6 s 时甲乙恰好在 s = 24 m 处相遇！</strong>' : (t < 6 ? '甲落后乙 ' + (s2 - s1).toFixed(1) + ' m，正在追赶。' : '甲已反超乙 ' + (s1 - s2).toFixed(1) + ' m。');
          return '甲从原点出发 v甲 = 4 m/s（蓝线更陡），乙提前 12 m 出发 v乙 = 2 m/s（橙线较缓）。s-t 图的交点代表<strong>同时到达同一位置（相遇）</strong>！' + status;
        }
      }
    };

    var curMode = 'uniform';
    var v0 = 3.0;
    var curT = 6.0;

    el.innerHTML =
      '<div class="lc-controls">' +
        '<div class="pill-row" id="m01-modes">' +
          Object.keys(modes).map(function (k) {
            return '<button class="chip ' + (k === curMode ? 'active' : '') + '" data-m="' + k + '">' + modes[k].name + '</button>';
          }).join('') +
        '</div>' +
        '<div class="lc-sliders">' +
          '<label class="lc-slider-row"><span>当前时刻 t</span><input id="m01-t" type="range" min="0" max="10" step="0.5" value="6"><output id="m01-t-out">6.0 s</output></label>' +
          '<label class="lc-slider-row" id="m01-v-wrap"><span>设定速度 v</span><input id="m01-v" type="range" min="1" max="4" step="0.5" value="3"><output id="m01-v-out">3.0 m/s</output></label>' +
        '</div>' +
      '</div>' +
      '<div class="lc-two-svg">' +
        '<div class="lc-svg-box"><div class="lc-svg-cap">s-t 图像（斜率 = 速度 v）</div><svg id="m01-st" viewBox="0 0 320 200"></svg></div>' +
        '<div class="lc-svg-box"><div class="lc-svg-cap">v-t 图像（阴影面积 = 路程 s）</div><svg id="m01-vt" viewBox="0 0 320 200"></svg></div>' +
      '</div>' +
      '<div class="lc-note" id="m01-note"></div>';

    var stSvg = el.querySelector('#m01-st');
    var vtSvg = el.querySelector('#m01-vt');
    var noteEl = el.querySelector('#m01-note');
    var tSlider = el.querySelector('#m01-t');
    var vSlider = el.querySelector('#m01-v');
    var vWrap = el.querySelector('#m01-v-wrap');

    function sx(t) { return 42 + (t / 10) * 238; }
    function sy(s) { return 168 - (s / 40) * 142; }
    function vy(v) { return 168 - (v / 10) * 142; }

    function axes(yLabel, yMax, step) {
      var grid = '';
      for (var t = 0; t <= 10; t += 2) {
        var x = sx(t);
        grid += '<line x1="' + x + '" y1="26" x2="' + x + '" y2="168" stroke="#eef2f7"/>' +
                '<text x="' + x + '" y="184" text-anchor="middle" font-size="10.5" fill="#64748b">' + t + '</text>';
      }
      for (var yv = 0; yv <= yMax; yv += step) {
        var y = 168 - (yv / yMax) * 142;
        grid += '<line x1="42" y1="' + y + '" x2="280" y2="' + y + '" stroke="#eef2f7"/>' +
                '<text x="35" y="' + (y + 3.5) + '" text-anchor="end" font-size="10.5" fill="#64748b">' + yv + '</text>';
      }
      return grid +
        '<line x1="42" y1="168" x2="294" y2="168" stroke="#475569" stroke-width="1.6"/>' +
        '<line x1="42" y1="168" x2="42" y2="18" stroke="#475569" stroke-width="1.6"/>' +
        '<text x="316" y="172" text-anchor="end" font-size="11" font-weight="700" fill="#334155">t/s</text>' +
        '<text x="46" y="20" font-size="11" font-weight="700" fill="#334155">' + yLabel + '</text>';
    }

    function render() {
      var m = modes[curMode];
      vWrap.classList.toggle('hidden', curMode !== 'uniform');
      el.querySelector('#m01-t-out').textContent = curT.toFixed(1) + ' s';
      el.querySelector('#m01-v-out').textContent = v0.toFixed(1) + ' m/s';

      // s-t 折线
      var pts1 = [], pts2 = [];
      for (var t = 0; t <= 10; t += 0.25) {
        pts1.push(sx(t).toFixed(1) + ',' + sy(m.sFn(t, v0)).toFixed(1));
        if (m.s2Fn) pts2.push(sx(t).toFixed(1) + ',' + sy(m.s2Fn(t, v0)).toFixed(1));
      }
      var curS = m.sFn(curT, v0);
      var stExtra = '<polyline fill="none" stroke="#2563eb" stroke-width="2.8" points="' + pts1.join(' ') + '"/>';
      if (m.s2Fn) {
        stExtra += '<polyline fill="none" stroke="#ea7a12" stroke-width="2.5" stroke-dasharray="5 3" points="' + pts2.join(' ') + '"/>' +
          '<circle cx="' + sx(6) + '" cy="' + sy(24) + '" r="4.5" fill="#0d9488"/>' +
          '<text x="' + (sx(6) + 8) + '" y="' + (sy(24) + 4) + '" font-size="10.5" font-weight="700" fill="#0d9488">相遇(6s,24m)</text>' +
          '<circle cx="' + sx(curT) + '" cy="' + sy(m.s2Fn(curT, v0)) + '" r="5" fill="#ea7a12"/>';
      }
      stExtra +=
        '<line x1="' + sx(curT) + '" y1="168" x2="' + sx(curT) + '" y2="' + sy(curS) + '" stroke="#93c5fd" stroke-dasharray="4 3"/>' +
        '<circle cx="' + sx(curT) + '" cy="' + sy(curS) + '" r="5.5" fill="#2563eb" stroke="#fff" stroke-width="2"/>' +
        '<text x="' + Math.min(248, sx(curT) + 8) + '" y="' + Math.max(36, sy(curS) - 8) + '" font-size="11" font-weight="700" fill="#1d4ed8">s=' + curS.toFixed(1) + 'm</text>';
      stSvg.innerHTML = axes('s/m', 40, 10) + stExtra;

      // v-t 折线 + 阴影面积（路程）
      var areaPoly = [sx(0) + ',168'];
      var vPts = [];
      for (var t2 = 0; t2 <= 10; t2 += 0.1) {
        var vv = m.vFn(t2, v0);
        vPts.push(sx(t2).toFixed(1) + ',' + vy(vv).toFixed(1));
        if (t2 <= curT + 0.01) areaPoly.push(sx(t2).toFixed(1) + ',' + vy(vv).toFixed(1));
      }
      areaPoly.push(sx(curT).toFixed(1) + ',168');
      var curV = m.vFn(Math.max(0, curT - 0.05), v0);
      var vtExtra =
        '<polygon fill="rgba(37,99,235,0.16)" points="' + areaPoly.join(' ') + '"/>' +
        '<polyline fill="none" stroke="#2563eb" stroke-width="2.8" points="' + vPts.join(' ') + '"/>';
      if (m.v2Fn) {
        vtExtra += '<line x1="' + sx(0) + '" y1="' + vy(2) + '" x2="' + sx(10) + '" y2="' + vy(2) + '" stroke="#ea7a12" stroke-width="2.5" stroke-dasharray="5 3"/>' +
          '<text x="242" y="' + (vy(2) - 6) + '" font-size="10.5" font-weight="700" fill="#ea7a12">乙 2 m/s</text>';
      }
      vtExtra +=
        '<circle cx="' + sx(curT) + '" cy="' + vy(curV) + '" r="5.5" fill="#2563eb" stroke="#fff" stroke-width="2"/>' +
        '<text x="' + Math.min(240, sx(curT) + 8) + '" y="' + Math.max(36, vy(curV) - 8) + '" font-size="11" font-weight="700" fill="#1d4ed8">v=' + curV.toFixed(1) + 'm/s</text>';
      vtSvg.innerHTML = axes('v/(m·s⁻¹)', 10, 2) + vtExtra;

      noteEl.innerHTML = m.note(curT, v0);
    }

    el.querySelector('#m01-modes').addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]');
      if (!b) return;
      curMode = b.dataset.m;
      el.querySelectorAll('#m01-modes .chip').forEach(function (c) { c.classList.toggle('active', c === b); });
      render();
    });
    tSlider.addEventListener('input', function () { curT = parseFloat(tSlider.value); render(); });
    vSlider.addEventListener('input', function () { v0 = parseFloat(vSlider.value); render(); });
    render();
  }
});

/* ---------------------------------------------------------
   02. 听懂声音三特性：示波器波形对比沙盒
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'sound-wave',
  no: '02',
  tag: '02 · 声波辨析',
  short: '分辨声音三特性',
  sub: '示波器波形 vs 音调响度音色',
  title: '一屏看穿音调、响度、音色：疏密看频率，高低看振幅，形状看音色',
  intro: '考试给 4 幅示波器波形图让你比较音调、响度、音色，怎么一眼秒选？拖动下方滑块或点预设对比「男低音大声喊」vs「女高音轻声唱」，彻底告别“高声喧哗 = 音调高”的坑！',
  chapter: 'c3',
  domain: 'sound',
  mount: function (el) {
    var freq = 3;      // 1..6（对应图内周期数）
    var amp = 45;      // 15..72
    var timbre = 'fork'; // fork | piano | violin | noise

    var timbres = {
      fork:   { name: '音叉（纯正弦）', fn: function (x) { return Math.sin(x); } },
      piano:  { name: '钢琴（含泛音）', fn: function (x) { return 0.72 * Math.sin(x) + 0.25 * Math.sin(2 * x) + 0.12 * Math.sin(3 * x); } },
      violin: { name: '小提琴（锯齿谐波）', fn: function (x) { return 0.65 * Math.sin(x) - 0.30 * Math.sin(2 * x) + 0.20 * Math.sin(3 * x) - 0.12 * Math.sin(4 * x); } },
      noise:  { name: '噪声（无规则振动）', fn: function (x) { return 0.45 * Math.sin(x * 1.7) + 0.35 * Math.sin(x * 4.3 + 1.1) + 0.25 * Math.cos(x * 7.1); } }
    };

    el.innerHTML =
      '<div class="lc-controls">' +
        '<div class="pill-row" id="m02-presets">' +
          '<button class="chip" data-p="bass-loud">🗣️ 男低音大声喊（低频 + 大振幅）</button>' +
          '<button class="chip" data-p="soprano-soft">🎵 女高音轻声唱（高频 + 小振幅）</button>' +
          '<button class="chip" data-p="timbre-cmp">🎻 换小提琴（同音调同响度、变音色）</button>' +
          '<button class="chip" data-p="noise">🚧 施工噪声（无规则波形）</button>' +
        '</div>' +
        '<div class="lc-sliders">' +
          '<label class="lc-slider-row"><span>频率（音调）</span><input id="m02-f" type="range" min="1" max="6" step="1" value="3"><output id="m02-f-out">3 个波 / 格</output></label>' +
          '<label class="lc-slider-row"><span>振幅（响度）</span><input id="m02-a" type="range" min="16" max="70" step="2" value="45"><output id="m02-a-out">中等响度</output></label>' +
        '</div>' +
        '<div class="pill-row" id="m02-timbre">' +
          Object.keys(timbres).map(function (k) {
            return '<button class="chip ' + (k === timbre ? 'active' : '') + '" data-t="' + k + '">' + timbres[k].name + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="lc-svg-box" style="background:#0f172a;border-color:#1e293b;">' +
        '<svg id="m02-svg" viewBox="0 0 640 190" style="width:100%;height:auto;display:block;"></svg>' +
      '</div>' +
      '<div class="lc-metrics" id="m02-metrics"></div>' +
      '<div class="lc-note" id="m02-note"></div>';

    var svg = el.querySelector('#m02-svg');
    var fEl = el.querySelector('#m02-f');
    var aEl = el.querySelector('#m02-a');

    function render() {
      fEl.value = String(freq);
      aEl.value = String(amp);
      el.querySelector('#m02-f-out').textContent = (freq * 110) + ' Hz（' + freq + ' 周期）';
      el.querySelector('#m02-a-out').textContent = amp < 30 ? '轻声（小振幅）' : (amp > 54 ? '大声（大振幅）' : '中等响度');
      el.querySelectorAll('#m02-timbre .chip').forEach(function (c) { c.classList.toggle('active', c.dataset.t === timbre); });

      var grid = '';
      for (var gx = 40; gx <= 600; gx += 40) grid += '<line x1="' + gx + '" y1="12" x2="' + gx + '" y2="178" stroke="#1e293b"/>';
      for (var gy = 25; gy <= 165; gy += 35) grid += '<line x1="20" y1="' + gy + '" x2="620" y2="' + gy + '" stroke="#1e293b"/>';
      grid += '<line x1="20" y1="95" x2="620" y2="95" stroke="#334155" stroke-dasharray="5 4"/>';

      var pts = [];
      var fn = timbres[timbre].fn;
      for (var x = 24; x <= 616; x += 2) {
        var phase = ((x - 24) / 592) * freq * Math.PI * 2;
        var y = 95 - fn(phase) * amp;
        pts.push(x + ',' + y.toFixed(1));
      }

      // 标出振幅高度线（动态锚定第一个正弦波峰正下方）与单周期宽度
      var periodW = 592 / freq;
      var crestX = 24 + periodW / 4;
      var ann = '';
      if (timbre !== 'noise') {
        ann =
          '<line x1="' + crestX.toFixed(1) + '" y1="95" x2="' + crestX.toFixed(1) + '" y2="' + (95 - amp) + '" stroke="#fb923c" stroke-width="2" stroke-dasharray="3 2"/>' +
          '<circle cx="' + crestX.toFixed(1) + '" cy="' + (95 - amp) + '" r="3.5" fill="#fb923c"/>' +
          '<text x="' + (crestX + 8).toFixed(1) + '" y="' + (95 - amp / 2 + 4).toFixed(1) + '" fill="#fdba74" font-size="11.5" font-weight="700">振幅 A（决定响度）</text>' +
          '<line x1="24" y1="174" x2="' + (24 + periodW).toFixed(1) + '" y2="174" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="' + (24 + periodW / 2).toFixed(1) + '" y="168" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="700">1 个振动周期（越窄频率越高）</text>';
      }

      svg.innerHTML = grid +
        '<polyline fill="none" stroke="' + (timbre === 'noise' ? '#f87171' : '#34d399') + '" stroke-width="2.8" points="' + pts.join(' ') + '"/>' +
        ann;

      var pitchTxt = freq <= 2 ? '低沉（音调低）' : (freq >= 5 ? '尖细（音调高）' : '中音');
      var loudTxt = amp <= 28 ? '轻柔（响度小）' : (amp >= 56 ? '洪亮（响度大）' : '中等响度');
      el.querySelector('#m02-metrics').innerHTML =
        '<div class="lc-metric"><span>音调（看波的疏密）</span><strong style="color:var(--blue)">' + pitchTxt + '</strong></div>' +
        '<div class="lc-metric"><span>响度（看波的上下高度）</span><strong style="color:var(--orange)">' + loudTxt + '</strong></div>' +
        '<div class="lc-metric"><span>音色（看波形轮廓）</span><strong style="color:var(--teal)">' + timbres[timbre].name + '</strong></div>';

      el.querySelector('#m02-note').innerHTML = timbre === 'noise'
        ? '⚠️ <strong>噪声波形特征</strong>：波形杂乱无规则，说明发声体在做无规则振动（从环保角度看，凡是妨碍休息学习的乐音也是噪声）。'
        : '💡 <strong>三步秒读示波器</strong>：① 数一屏里有几个完整波 → 越多频率越高、<strong>音调越高</strong>；② 量波峰到中线的竖直高度 → 越高振幅越大、<strong>响度越大</strong>；③ 看波的形状是否有锯齿/小凸起 → 形状不同代表<strong>音色不同</strong>（不同乐器/不同人）。';
    }

    fEl.addEventListener('input', function () { freq = parseInt(fEl.value, 10); render(); });
    aEl.addEventListener('input', function () { amp = parseInt(aEl.value, 10); render(); });
    el.querySelector('#m02-timbre').addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      timbre = b.dataset.t;
      render();
    });
    el.querySelector('#m02-presets').addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]');
      if (!b) return;
      var p = b.dataset.p;
      if (p === 'bass-loud') { freq = 1; amp = 66; timbre = 'fork'; }
      else if (p === 'soprano-soft') { freq = 6; amp = 22; timbre = 'fork'; }
      else if (p === 'timbre-cmp') { freq = 3; amp = 46; timbre = 'violin'; }
      else if (p === 'noise') { freq = 3; amp = 52; timbre = 'noise'; }
      render();
    });
    render();
  }
});

/* ---------------------------------------------------------
   03. 物态变化六宫格与熔沸曲线判读
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'phase-change',
  no: '03',
  tag: '03 · 六变吸放热',
  short: '物态变化六宫格',
  sub: '吸放热判断 + 晶体熔化曲线',
  title: '固液气六种物态变化：点箭头看吸放热，对比晶体与非晶体曲线',
  intro: '记住一个铁律：往“更自由”方向变（固→液→气）全部<strong>吸热</strong>，往“更紧缩”方向变（气→液→固）全部<strong>放热</strong>！点击下面 6 个物态变化按钮，对照上海中考高频生活现象逐个排雷。',
  chapter: 'c12',
  expId: 'boiling',
  domain: 'heat',
  mount: function (el) {
    var changes = {
      melt:  { name: '熔化', dir: '固 → 液', heat: '吸热', color: '#dc2626', examples: ['春天冰雪消融', '0℃ 冰块放饮料里降温', '炼钢炉里铁块化铁水'], trap: '晶体熔化时“吸热但温度不变”（冰水混合物始终 0℃）！' },
      freez: { name: '凝固', dir: '液 → 固', heat: '放热', color: '#2563eb', examples: ['冬天河面结冰', '北方菜窖放几桶水防冻菜（结冰放热）', '铁水浇铸成零件'], trap: '菜窖放水不是因为水比热容大才结冰，关键是水结冰（凝固）会放出大量热！' },
      vapor: { name: '汽化', dir: '液 → 气', heat: '吸热', color: '#dc2626', examples: ['湿衣服晾干（蒸发）', '泳池上岸吹风发冷（蒸发吸热）', '烧开水锅里冒泡（沸腾）'], trap: '水沸腾时继续大火加热，水温保持沸点不变，只是汽化更快。' },
      liq:   { name: '液化', dir: '气 → 液', heat: '放热', color: '#2563eb', examples: ['水壶嘴冒“白气”', '夏天冰镇可乐瓶外壁出“汗”', '冬天戴眼镜进暖气房镜片起雾'], trap: '所有肉眼能看见的“白气”、雾、露都是水蒸气遇冷液化成的小水珠，不是水蒸气！' },
      sub:   { name: '升华', dir: '固 → 气', heat: '吸热', color: '#dc2626', examples: ['衣柜里樟脑丸变小', '干冰人工降雨 / 舞台造烟雾', '冰冻衣服在 0℃ 以下也能晾干'], trap: '舞台上的“白雾”分两步：先干冰升华吸热使空气降温，再空气中水蒸气液化形成白雾！' },
      dep:   { name: '凝华', dir: '气 → 固', heat: '放热', color: '#2563eb', examples: ['深秋草叶结霜', '冬天窗玻璃内侧“冰花”', '白炽灯用久玻璃内壁发黑（先升华后凝华）'], trap: '霜和冰花都是水蒸气直接变固体（凝华），不是小水珠冻成的！' }
    };
    var active = 'liq';
    var curveMode = 'crystal';

    el.innerHTML =
      '<div class="lc-split">' +
        '<div>' +
          '<div style="font-weight:700;font-size:13.5px;margin-bottom:8px;">① 点击任意一种物态变化（红=吸热，蓝=放热）</div>' +
          '<div class="pill-row" id="m03-btns" style="margin-bottom:10px;">' +
            Object.keys(changes).map(function (k) {
              var c = changes[k];
              return '<button class="chip ' + (k === active ? 'active' : '') + '" data-k="' + k + '">' + c.name + '（' + c.dir + '）</button>';
            }).join('') +
          '</div>' +
          '<div class="lc-svg-box"><svg id="m03-tri" viewBox="0 0 380 215"></svg></div>' +
          '<div class="lc-note" id="m03-info" style="margin-top:10px;"></div>' +
        '</div>' +
        '<div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
            '<strong style="font-size:13.5px;">② 加热升温曲线对比</strong>' +
            '<div class="seg" id="m03-cseg">' +
              '<button class="active" data-c="crystal">晶体（冰）</button>' +
              '<button data-c="amorph">非晶体（石蜡）</button>' +
            '</div>' +
          '</div>' +
          '<div class="lc-svg-box"><svg id="m03-curve" viewBox="0 0 320 210"></svg></div>' +
          '<div class="lc-note" id="m03-cnote" style="margin-top:10px;"></div>' +
        '</div>' +
      '</div>';

    function renderTri() {
      var c = changes[active];
      el.querySelectorAll('#m03-btns .chip').forEach(function (b) { b.classList.toggle('active', b.dataset.k === active); });

      function arr(id, d, lx, ly, label, isHeat) {
        var on = active === id;
        var col = isHeat ? '#dc2626' : '#2563eb';
        return '<path d="' + d + '" fill="none" stroke="' + (on ? col : '#cbd5e1') + '" stroke-width="' + (on ? 3.5 : 1.8) + '" marker-end="url(#m03-' + (on ? (isHeat ? 'r' : 'b') : 'g') + ')"/>' +
          '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" font-size="11.5" font-weight="' + (on ? 800 : 600) + '" fill="' + (on ? col : '#64748b') + '">' + label + '</text>';
      }

      el.querySelector('#m03-tri').innerHTML =
        '<defs>' +
          '<marker id="m03-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#cbd5e1"/></marker>' +
          '<marker id="m03-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#dc2626"/></marker>' +
          '<marker id="m03-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#2563eb"/></marker>' +
        '</defs>' +
        '<rect x="18" y="144" width="76" height="44" rx="12" fill="#eef4ff" stroke="#2563eb" stroke-width="2"/><text x="56" y="171" text-anchor="middle" font-weight="800" fill="#1e3a8a">固态</text>' +
        '<rect x="286" y="144" width="76" height="44" rx="12" fill="#e6f6f4" stroke="#0d9488" stroke-width="2"/><text x="324" y="171" text-anchor="middle" font-weight="800" fill="#115e59">液态</text>' +
        '<rect x="152" y="14" width="76" height="44" rx="12" fill="#fff3e3" stroke="#ea7a12" stroke-width="2"/><text x="190" y="41" text-anchor="middle" font-weight="800" fill="#9a3412">气态</text>' +
        arr('melt',  'M 100 158 L 278 158', 190, 151, '熔化（吸热）', true) +
        arr('freez', 'M 280 174 L 102 174', 190, 193, '凝固（放热）', false) +
        arr('vapor', 'M 314 140 L 234 62',  308, 92,  '汽化（吸热）', true) +
        arr('liq',   'M 218 64 L 296 140',  236, 118, '液化（放热）', false) +
        arr('sub',   'M 66 140 L 146 62',   72,  92,  '升华（吸热）', true) +
        arr('dep',   'M 162 64 L 84 140',   144, 118, '凝华（放热）', false);

      el.querySelector('#m03-info').innerHTML =
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">' +
          '<strong style="font-size:15px;">' + c.name + '（' + c.dir + '）</strong>' +
          '<span class="pill ' + (c.heat === '吸热' ? 'red' : 'blue') + '">' + c.heat + '</span>' +
        '</div>' +
        '<div><strong>中考常见例子：</strong>' + c.examples.join(' · ') + '</div>' +
        '<div style="color:#b45309;margin-top:4px;">⚠️ <strong>排雷点：</strong>' + c.trap + '</div>';
    }

    function renderCurve() {
      var isC = curveMode === 'crystal';
      var base =
        '<line x1="40" y1="180" x2="300" y2="180" stroke="#475569" stroke-width="1.5"/>' +
        '<line x1="40" y1="180" x2="40" y2="20" stroke="#475569" stroke-width="1.5"/>' +
        '<text x="296" y="196" text-anchor="end" font-size="11" fill="#334155">加热时间 t</text>' +
        '<text x="45" y="24" font-size="11" fill="#334155">温度 T/℃</text>';
      if (isC) {
        el.querySelector('#m03-curve').innerHTML = base +
          '<line x1="40" y1="115" x2="290" y2="115" stroke="#cbd5e1" stroke-dasharray="4 3"/>' +
          '<text x="35" y="119" text-anchor="end" font-size="10.5" fill="#2563eb" font-weight="700">0℃</text>' +
          '<polyline fill="none" stroke="#2563eb" stroke-width="3" points="48,166 105,115 205,115 282,42"/>' +
          '<circle cx="105" cy="115" r="4" fill="#ea7a12"/><circle cx="205" cy="115" r="4" fill="#ea7a12"/>' +
          '<text x="72" y="156" font-size="11" fill="#475569">固态升温</text>' +
          '<text x="155" y="106" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ea7a12">固液共存（熔点平台）</text>' +
          '<text x="250" y="92" font-size="11" fill="#0d9488">液态升温</text>';
        el.querySelector('#m03-cnote').innerHTML = '✅ <strong>晶体特征</strong>：有一段明显的<strong>水平平台</strong>（熔化时持续吸热，内能增大，但温度保持熔点不变；处于固液共存态）。';
      } else {
        el.querySelector('#m03-curve').innerHTML = base +
          '<path d="M 48 168 Q 160 118 282 40" fill="none" stroke="#dc2626" stroke-width="3"/>' +
          '<text x="165" y="95" text-anchor="middle" font-size="12" font-weight="800" fill="#dc2626">无水平平台：边吸热边变软边升温</text>';
        el.querySelector('#m03-cnote').innerHTML = '🔥 <strong>非晶体特征（石蜡/玻璃/松香）</strong>：没有固定熔点，整个熔化过程中温度持续上升，图上找不到水平段。';
      }
    }

    el.querySelector('#m03-btns').addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (!b) return;
      active = b.dataset.k;
      renderTri();
    });
    el.querySelector('#m03-cseg').addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]');
      if (!b) return;
      curveMode = b.dataset.c;
      el.querySelectorAll('#m03-cseg button').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderCurve();
    });
    renderTri();
    renderCurve();
  }
});

/* ---------------------------------------------------------
   04. 受力分析 & 「平衡力 vs 相互作用力」四步判别台
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'force-balance',
  no: '04',
  tag: '04 · 力学中枢',
  short: '平衡力 vs 相互作用力',
  sub: '四条件一眼秒分“同体/异体”',
  title: '受力分析与二力平衡：只看一件事——是不是画在同一个物体上？',
  intro: '上海中考选择题几乎必考“下列哪两个力是一对平衡力”。先选生活情境，再任选一对力，让四条件检查表帮你把「平衡力（同体）」和「相互作用力（异体）」彻底分开。',
  chapter: 'c7',
  expId: 'friction',
  domain: 'mech',
  mount: function (el) {
    var pairs = [
      {
        id: 'bal',
        label: '杯子的重力 G 与 桌面对杯的支持力 N',
        sameBody: true, equal: true, opp: true, line: true,
        verdict: '一对平衡力',
        color: 'teal',
        explain: '两个力都作用在<strong>“杯子”这同一个物体</strong>上，且等大、反向、共线 → 满足二力平衡全部 4 个条件，所以杯子静止！'
      },
      {
        id: 'act',
        label: '杯对桌面的压力 F压 与 桌面对杯的支持力 N',
        sameBody: false, equal: true, opp: true, line: true,
        verdict: '一对相互作用力',
        color: 'orange',
        explain: 'F压 作用在<strong>桌面</strong>上，N 作用在<strong>杯子</strong>上（施力物体与受力物体互换），属于“异体” → 是一对相互作用力，绝不是平衡力！'
      },
      {
        id: 'none',
        label: '杯子的重力 G 与 杯子对桌面的压力 F压',
        sameBody: false, equal: true, opp: false, line: true,
        verdict: '既不是平衡力，也不是相互作用力',
        color: 'red',
        explain: '不仅作用在不同物体（杯子 vs 桌面），而且方向<strong>都竖直向下（同向！）</strong>。它们只是在水平静止时恰好数值相等（F压 = G），本质完全不同！'
      },
      {
        id: 'pull',
        label: '匀速拉木块时：拉力 F拉 与 滑动摩擦力 f',
        sameBody: true, equal: true, opp: true, line: true,
        verdict: '一对平衡力（水平方向）',
        color: 'teal',
        explain: '水平匀速直线运动也是平衡状态！F拉 与 f 都作用在木块上、等大反向共线，所以弹簧测力计示数 F拉 才恰好等于摩擦力 f。'
      }
    ];
    var cur = 'bal';

    el.innerHTML =
      '<div class="pill-row" id="m04-pairs" style="margin-bottom:12px;">' +
        pairs.map(function (p) {
          return '<button class="chip ' + (p.id === cur ? 'active' : '') + '" data-p="' + p.id + '">' + p.label + '</button>';
        }).join('') +
      '</div>' +
      '<div class="lc-split">' +
        '<div class="lc-svg-box"><svg id="m04-svg" viewBox="0 0 360 220"></svg></div>' +
        '<div id="m04-check"></div>' +
      '</div>';

    function render() {
      var p = pairs.find(function (x) { return x.id === cur; });
      el.querySelectorAll('#m04-pairs .chip').forEach(function (b) { b.classList.toggle('active', b.dataset.p === cur); });

      var svg = '';
      if (p.id === 'pull') {
        svg =
          '<rect x="20" y="150" width="320" height="14" rx="4" fill="#cbd5e1"/>' +
          '<rect x="125" y="92" width="110" height="58" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
          '<text x="180" y="126" text-anchor="middle" font-weight="800" fill="#1e3a8a">匀速木块</text>' +
          '<circle cx="180" cy="121" r="4" fill="#0f172a"/>' +
          '<line x1="180" y1="121" x2="310" y2="121" stroke="#2563eb" stroke-width="3.2" marker-end="url(#m04-b)"/>' +
          '<text x="275" y="110" text-anchor="middle" font-size="12" font-weight="800" fill="#2563eb">拉力 F拉 →</text>' +
          '<line x1="180" y1="121" x2="50" y2="121" stroke="#dc2626" stroke-width="3.2" marker-end="url(#m04-r)"/>' +
          '<text x="86" y="110" text-anchor="middle" font-size="12" font-weight="800" fill="#dc2626">← 摩擦力 f</text>' +
          '<text x="180" y="42" text-anchor="middle" font-size="12" fill="#0f766e" font-weight="700">两力作用点均画在木块上（同体）</text>';
      } else {
        var showG = p.id === 'bal' || p.id === 'none';
        var showN = p.id === 'bal' || p.id === 'act';
        var showF = p.id === 'act' || p.id === 'none';
        svg =
          '<rect x="30" y="138" width="300" height="20" rx="5" fill="#e2e8f0" stroke="#94a3b8"/>' +
          '<text x="58" y="152" font-size="11.5" font-weight="700" fill="#475569">桌面</text>' +
          '<rect x="135" y="68" width="90" height="70" rx="10" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/>' +
          '<text x="180" y="108" text-anchor="middle" font-weight="800" fill="#1e3a8a">杯子</text>' +
          (showG ? '<circle cx="180" cy="103" r="4" fill="#dc2626"/><line x1="180" y1="103" x2="180" y2="195" stroke="#dc2626" stroke-width="3.2" marker-end="url(#m04-r)"/><text x="192" y="186" font-size="12" font-weight="800" fill="#dc2626">G（作用在杯子）</text>' : '') +
          (showN ? '<circle cx="180" cy="103" r="4" fill="#0d9488"/><line x1="180" y1="103" x2="180" y2="18" stroke="#0d9488" stroke-width="3.2" marker-end="url(#m04-t)"/><text x="192" y="34" font-size="12" font-weight="800" fill="#0d9488">N（作用在杯子）</text>' : '') +
          (showF ? '<circle cx="155" cy="138" r="4" fill="#ea7a12"/><line x1="155" y1="138" x2="155" y2="206" stroke="#ea7a12" stroke-width="3.2" marker-end="url(#m04-o)"/><text x="52" y="198" font-size="12" font-weight="800" fill="#ea7a12">F压（作用在桌面）</text>' : '');
      }

      el.querySelector('#m04-svg').innerHTML =
        '<defs>' +
          '<marker id="m04-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#dc2626"/></marker>' +
          '<marker id="m04-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#0d9488"/></marker>' +
          '<marker id="m04-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#ea7a12"/></marker>' +
          '<marker id="m04-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#2563eb"/></marker>' +
        '</defs>' + svg;

      function row(lbl, ok, detail) {
        return '<div class="check ' + (ok ? 'ok' : 'bad') + '" style="justify-content:space-between;"><span>' + (ok ? '✓ ' : '✗ ') + lbl + '</span><strong>' + detail + '</strong></div>';
      }
      el.querySelector('#m04-check').innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
          '<strong>四条件判别表</strong>' +
          '<span class="pill ' + p.color + '" style="font-size:13px;">结论：' + p.verdict + '</span>' +
        '</div>' +
        '<div class="check-list">' +
          row('是否作用在同一个物体（同体）', p.sameBody, p.sameBody ? '同体' : '异体！') +
          row('大小是否相等（等大）', p.equal, p.equal ? '等大' : '不等') +
          row('方向是否相反（反向）', p.opp, p.opp ? '反向' : '同向！') +
          row('是否在同一直线上（共线）', p.line, p.line ? '共线' : '不共线') +
        '</div>' +
        '<div class="lc-note" style="margin-top:10px;">' + p.explain + '</div>';
    }

    el.querySelector('#m04-pairs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]');
      if (!b) return;
      cur = b.dataset.p;
      render();
    });
    render();
  }
});

/* ---------------------------------------------------------
   05. 固液压强 & 上海压轴：柱体切割 + 异形容器杯底压力对比
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'pressure-delta',
  no: '05',
  tag: '05 · 压强压轴',
  short: '柱体切割与异形容器',
  sub: 'p = ρgh 妙用与 F杯底 vs G液',
  title: '上海中考压强核心：竖切不变横切变小，异形容器紧盯“圆柱参考水柱”',
  intro: '均匀实心柱体对水平面的压强满足 p = F/S = ρgh！切去一半时压强怎么变？三个底面积相同、液面等高的不同形状杯子，哪个杯底受的压力大于水的重力？亲手切切看！',
  chapter: 'c8',
  expId: 'liquid-pressure',
  domain: 'mech',
  mount: function (el) {
    var tab = 'cut'; // cut | vessel
    var cutMode = 'orig'; // orig | vert | horiz | slant

    el.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;">' +
        '<div class="seg" id="m05-tabs">' +
          '<button class="active" data-t="cut">🧱 实心柱体切割沙盒</button>' +
          '<button data-t="vessel">🥛 三种异形容器杯底压力对比</button>' +
        '</div>' +
        '<div class="pill-row" id="m05-cuts">' +
          '<button class="chip active" data-c="orig">完整长方体</button>' +
          '<button class="chip" data-c="vert">竖直切去一半</button>' +
          '<button class="chip" data-c="horiz">水平切去一半</button>' +
          '<button class="chip" data-c="slant">斜切去右上半</button>' +
        '</div>' +
      '</div>' +
      '<div id="m05-stage"></div>';

    function render() {
      el.querySelector('#m05-cuts').classList.toggle('hidden', tab !== 'cut');
      var stage = el.querySelector('#m05-stage');

      if (tab === 'cut') {
        var info = {
          orig:  { f: 'F₀', s: 'S₀', p: 'p₀ = ρgh', badge: '基准状态', col: 'blue', txt: '均匀实心柱体放在水平地面上：F = G = ρVg = ρShg，故 <strong>p = F/S = ρgh</strong>（只与密度 ρ 和高度 h 有关，与底面积 S 无关！）。' },
          vert:  { f: '0.5 F₀', s: '0.5 S₀', p: 'p₀（完全不变！）', badge: '压强不变', col: 'teal', txt: '竖直切去一半后，压力 F 和底面积 S <strong>同比例减半</strong>，且高度 h 没变 → 由 p = ρgh 知，剩余部分对地面压强<strong>保持不变</strong>！' },
          horiz: { f: '0.5 F₀', s: 'S₀（不变）', p: '0.5 p₀（减半！）', badge: '压强减半', col: 'orange', txt: '水平切去上半部分后，底面积 S 没变，但压力 F 减半（高度 h 减半）→ 压强 <strong>p 变为原来的 1/2</strong>！' },
          slant: { f: '0.5 F₀', s: 'S₀（不变）', p: '0.5 p₀（小于竖切）', badge: '压强减半', col: 'purple', txt: '从左上到右下斜切去右上半块：剩下三角形木块压力减半为 0.5F₀，但底面积仍占满整个 S₀ → 压强变为 <strong>0.5 p₀</strong>（如果去掉的是左下半块让底面悬空，则需另算实际接触面积）。' }
        }[cutMode];

        var blockSvg = '';
        if (cutMode === 'orig') {
          blockSvg = '<rect x="110" y="42" width="140" height="118" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.5"/>';
        } else if (cutMode === 'vert') {
          blockSvg = '<rect x="110" y="42" width="70" height="118" fill="#99f6e4" stroke="#0d9488" stroke-width="2.5"/>' +
            '<rect x="186" y="42" width="64" height="118" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="5 4"/>' +
            '<text x="218" y="106" text-anchor="middle" font-size="11.5" fill="#94a3b8">切去</text>';
        } else if (cutMode === 'horiz') {
          blockSvg = '<rect x="110" y="101" width="140" height="59" fill="#fed7aa" stroke="#ea7a12" stroke-width="2.5"/>' +
            '<rect x="110" y="36" width="140" height="59" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="5 4"/>' +
            '<text x="180" y="70" text-anchor="middle" font-size="11.5" fill="#94a3b8">切去上半</text>';
        } else {
          blockSvg = '<polygon points="110,42 110,160 250,160" fill="#e9d5ff" stroke="#7c3aed" stroke-width="2.5"/>' +
            '<polygon points="116,38 256,38 256,154" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="5 4"/>' +
            '<text x="218" y="84" text-anchor="middle" font-size="11.5" fill="#94a3b8">切去右上</text>';
        }

        stage.innerHTML =
          '<div class="lc-split">' +
            '<div class="lc-svg-box"><svg viewBox="0 0 360 190">' +
              '<rect x="24" y="160" width="312" height="14" rx="4" fill="#cbd5e1"/>' +
              blockSvg +
              '<text x="180" y="186" text-anchor="middle" font-size="11.5" fill="#475569">水平桌面（初始高 h，底面积 S₀）</text>' +
            '</svg></div>' +
            '<div>' +
              '<div class="lc-metrics" style="grid-template-columns:1fr;">' +
                '<div class="lc-metric"><span>对桌面压力 F</span><strong>' + info.f + '</strong></div>' +
                '<div class="lc-metric"><span>接触底面积 S</span><strong>' + info.s + '</strong></div>' +
                '<div class="lc-metric"><span>对桌面压强 p</span><strong style="color:var(--blue)">' + info.p + '</strong></div>' +
              '</div>' +
              '<div class="lc-note" style="margin-top:10px;">' + info.txt + '</div>' +
            '</div>' +
          '</div>';
      } else {
        stage.innerHTML =
          '<div class="lc-svg-box"><svg viewBox="0 0 660 210">' +
            /* 共同液面虚线 */
            '<line x1="20" y1="54" x2="640" y2="54" stroke="#38bdf8" stroke-dasharray="5 4"/>' +
            '<text x="636" y="48" text-anchor="end" font-size="11" font-weight="700" fill="#0284c7">同一液面高度 h（底面积 S 相同）</text>' +
            /* 甲：直柱形 */
            '<polygon points="60,54 160,54 160,156 60,156" fill="#bae6fd"/>' +
            '<polyline points="60,34 60,156 160,156 160,34" fill="none" stroke="#1e293b" stroke-width="2.5"/>' +
            '<text x="110" y="176" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">甲 · 直柱形</text>' +
            '<text x="110" y="195" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0d9488">F底 = G液</text>' +
            /* 乙：敞口（上宽下窄） */
            '<polygon points="246,54 414,54 380,156 280,156" fill="#bae6fd"/>' +
            '<rect x="280" y="54" width="100" height="102" fill="none" stroke="#ea7a12" stroke-width="1.6" stroke-dasharray="4 3"/>' +
            '<polyline points="238,34 280,156 380,156 422,34" fill="none" stroke="#1e293b" stroke-width="2.5"/>' +
            '<text x="330" y="176" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">乙 · 敞口杯（上宽下窄）</text>' +
            '<text x="330" y="195" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ea7a12">F底 &lt; G液（侧壁分担部分重力）</text>' +
            /* 丙：缩口（上窄下宽） */
            '<polygon points="520,54 580,54 600,156 500,156" fill="#bae6fd"/>' +
            '<rect x="500" y="54" width="100" height="102" fill="none" stroke="#7c3aed" stroke-width="1.6" stroke-dasharray="4 3"/>' +
            '<polyline points="516,34 500,156 600,156 584,34" fill="none" stroke="#1e293b" stroke-width="2.5"/>' +
            '<text x="550" y="176" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">丙 · 缩口瓶（上窄下宽）</text>' +
            '<text x="550" y="195" text-anchor="middle" font-size="11.5" font-weight="700" fill="#7c3aed">F底 &gt; G液（侧壁向下反压水）</text>' +
          '</svg></div>' +
          '<div class="lc-note" style="margin-top:10px;">' +
            '🎯 <strong>一眼看透的秘诀（虚线圆柱法）</strong>：三杯装同种液体、液面等深 h、底面积 S 相同 → 三杯底部受到的<strong>液体压强 p = ρgh 完全相等</strong>，因此液体对杯底的<strong>压力 F底 = pS = ρghS 也完全相等</strong>（恰好等于图中虚线直圆柱水的重力）！但三杯实际装的水重 G乙 &gt; G甲 &gt; G丙，所以自然得出 <strong>乙：F底 &lt; G液；甲：F底 = G液；丙：F底 &gt; G液</strong>！' +
          '</div>';
      }
    }

    el.querySelector('#m05-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      tab = b.dataset.t;
      el.querySelectorAll('#m05-tabs button').forEach(function (x) { x.classList.toggle('active', x === b); });
      render();
    });
    el.querySelector('#m05-cuts').addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]');
      if (!b) return;
      cutMode = b.dataset.c;
      el.querySelectorAll('#m05-cuts .chip').forEach(function (x) { x.classList.toggle('active', x === b); });
      render();
    });
    render();
  }
});
