/* =========================================================
   3D 互动实验模块：#23 测量小灯泡的电功率（3D 实物自由连线实验台 · 沪科版九年级 16.3）
   特性：
   - 6 件 3D 实物器材摆放就位，全部 16 个接线柱均可直接点击高亮连线（点击导线可拆线）
   - 内置真实电路拓扑求解器（节点电压法）：
     * 实时检测电源短路 / 电流表直连电源短路
     * 实时检测滑动变阻器“一上一下” vs “同上(0Ω)” vs “同下(20Ω)”
     * 实时检测电流表串联与正进负出、电压表并联测灯与正进负出（错串联电压表会真实呈现 U≈4.5V、I≈0、灯不亮！）
   - 3 个课堂模式：⚡ 测电功率自由连线 / 💡 入门调光连线 / 🔧 中考改错一根线
   ========================================================= */
PHYS.registerExperiment('power-wiring', {
  questions: [
    { q: '测量小灯泡（额定电压 2.5 V）电功率的实验原理公式是什么？需要把电压表和电流表分别怎样接入电路？', a: '原理公式 P = U I。电流表串联在电路中测通过灯泡的电流 I，电压表并联在小灯泡两端测灯泡两端电压 U，且均须“正进负出”。' },
    { q: '滑动变阻器有 A、B、C、D 四个接线柱，连线时为什么必须遵循“一上一下”？如果不小心接了 A 和 B（同下）或 C 和 D（同上）会怎样？', a: '一上一下才能通过滑片改变接入电阻丝的长度。接“同下(A+B)”电阻恒为最大 20 Ω，灯很暗且滑片无效；接“同上(C+D)”电阻恒为 0 Ω，起不到保护和调压作用！' },
    { q: '按规范连好全部 7 根导线并闭合开关后，如何调节滑片 P 测出小灯泡的额定功率？', a: '眼睛紧盯电压表表盘，缓慢移动滑片 P，直到电压表示数恰好等于额定电压 2.5 V，此时读出电流表示数 I，算出 P额 = U额 × I。' },
    { q: '如果连线时不小心把电压表串联进了主回路，闭合开关后会看到什么现象？（可以亲自连一次试试！）', a: '小灯泡不亮，电流表示数几乎为 0，而电压表示数接近电源电压 4.5 V！因为电压表内阻极大相当于断路。' },
    { q: '分别测出 U = 2.0 V、2.5 V、3.0 V 三组电功率并观察小灯泡亮度，能把这三次测出的电功率求平均值吗？为什么？', a: '绝对不能求平均值！小灯泡在不同电压下的实际功率本来就不同，灯泡的亮暗取决于实际电功率，只有 U = U额 时的功率才是额定功率。' },
    { q: '连线时为什么要求开关必须处于断开状态，且闭合前滑片应移到阻值最大处？', a: '防止连线过程中出现短路或电流过大烧坏小灯泡、电流表和电源，起到保护电路的作用。' }
  ],

  design: {
    hook: {
      title: '器材全摆好了，敢不敢上台亲手把 7 根线连亮？',
      desc: '直接把全空实验台投屏到大屏上，邀请学生轮流上台（或口述指挥老师）点击接线柱连线。连错短路立刻红灯报警，连对一合开关灯泡亮起、双表同步偏转，全场参与感拉满！'
    },
    ladder: {
      title: '4 线简单调光入门 → 7 线完整测电功率 → 中考“改错一根线”实战',
      desc: '先用「💡 入门调光」熟悉点击两个接线柱连线；再切回「⚡ 测电功率自由连线」独立接好双表，测 2.0 V / 2.5 V / 3.0 V 三组功率；最后用「🔧 中考改错线」当堂排错。'
    },
    pit: {
      title: '滑动变阻器接成“同上/同下”、电压表错串入主回路、电功率误求平均值',
      desc: '借助真实电路求解器，学生故意把变阻器接成同下或把电压表串进主回路时，现象与真实实验室 100% 一致，比背口诀有效十倍。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['复习电功率 P = UI，展示 2.5 V 小灯泡与 6 件未连线器材：怎样把它们正确连起来？'] },
      { stage: '亲手连线实战', mins: 20, color: '#2563eb', items: ['遵循“先串主回路（电源→开关→变阻器一上一下→电流表→灯泡→负极），最后并联电压表”的顺序点击接线柱连线。', '如遇困难可点「💡 显示参考连线」对照检查。'] },
      { stage: '测额定与实际功率', mins: 12, color: '#7c3aed', items: ['闭合开关，拖动 3D 滑片分别调出 U = 2.0 V、2.5 V（额定）、3.0 V，观察灯泡亮度变化并记录 P = UI，强调**不能求平均值**。'] },
      { stage: '中考改错线挑战', mins: 8, color: '#0d9488', items: ['切到顶部「🔧 中考改错一根线」，找出那根接错的导线点掉并重新连好！'] }
    ]
  },

  pitfalls: [
    { wrong: '测量小灯泡电功率时，为了减小误差应把不同电压下测出的电功率求平均值。', why: '大错特错！不同电压下小灯泡的实际电功率不同，求平均值毫无物理意义！' },
    { wrong: '连线时把滑动变阻器的上面两个接线柱（C 和 D）接入电路也能正常调压。', why: '错！同上接法相当于一根导线（阻值恒为 0 Ω），移动滑片灯泡亮度完全不变，甚至可能烧坏灯泡。' },
    { wrong: '小灯泡的亮度由额定功率决定，额定功率大的灯一定更亮。', why: '错！灯泡的亮暗由“实际电功率”决定，只有正常工作在额定电压下时实际功率才等于额定功率。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var ck = PHYS.circuit;
    var esc = PHYS.ui.esc;

    var U_BAT = 4.5;
    var RP_MAX = 20;

    // 任务模式与预设连线
    var SOLUTION_POWER = [
      ['bat_pos', 'sw_l'],
      ['sw_r', 'rh_a'],
      ['rh_d', 'bulb_r'],
      ['bulb_l', 'am_pos'],
      ['am_neg', 'bat_neg'],
      ['vm_pos', 'bulb_r'],
      ['vm_neg', 'bulb_l']
    ];
    var SOLUTION_SIMPLE = [
      ['bat_pos', 'sw_l'],
      ['sw_r', 'rh_a'],
      ['rh_d', 'bulb_r'],
      ['bulb_l', 'bat_neg']
    ];
    // 中考改错线：故意把电压表负线接错成了并联在“灯泡+电流表”还是“滑动变阻器接成同下(A+B)”——用“变阻器接成同下(rh_b 代替 rh_d)”最经典！
    var FAULT_WIRES = [
      ['bat_pos', 'sw_l'],
      ['sw_r', 'rh_a'],
      ['rh_b', 'bulb_r'],   // ← 错线！接成了同下 (A + B)，滑片完全失效！
      ['bulb_l', 'am_pos'],
      ['am_neg', 'bat_neg'],
      ['vm_pos', 'bulb_r'],
      ['vm_neg', 'bulb_l']
    ];

    var S = {
      mission: 'power',  // 'power' | 'simple' | 'fix'
      rpRatio: 0.65,     // 初始偏大阻值保护电路 (13 Ω)
      closed: false,     // 规范：连线时默认断开开关！
      selectedPost: null,
      wires: []          // [{ id, a, b, color }]
    };
    var wireSeq = 1;
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(0, 2.5, 0.5), distance: 76, theta: 0.08, phi: 0.90, minDist: 40, maxDist: 135
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(kit.makeOpticalBoard(66, 42));

    // ---------- 摆放 6 件 3D 器材 ----------
    var battery = ck.makeBattery(3);
    battery.group.position.set(-15, 0, 14.5);
    scene.add(battery.group);

    var sw = ck.makeSwitch();
    sw.group.position.set(7, 0, 14.5);
    scene.add(sw.group);

    var rheo = ck.makeRheostat();
    rheo.group.position.set(17, 0, -1.5);
    scene.add(rheo.group);

    var bulb = ck.makeBulb();
    bulb.group.position.set(-13, 0, -1.5);
    scene.add(bulb.group);

    var meterA = ck.makeMeter('A');
    meterA.group.position.set(-22, 0, -14);
    scene.add(meterA.group);

    var meterV = ck.makeMeter('V');
    meterV.group.position.set(-2, 0, -14);
    scene.add(meterV.group);

    // 3D 标签
    stage.addLabel('电源 4.5 V', function () { return new T.Vector3(-15, 4.6, 14.5); }, 'blue');
    var labSw   = stage.addLabel('', function () { return new T.Vector3(7, 4.2, 14.5); }, '');
    var labBulb = stage.addLabel('小灯泡 (2.5V)', function () { return new T.Vector3(-13, 7.6, -1.5); }, 'orange');
    var labRheo = stage.addLabel('', function () { return new T.Vector3(17, 8.2, -1.5); }, 'teal');
    stage.addLabel('电流表 A', function () { return new T.Vector3(-22, 6.8, -14); }, 'blue');
    stage.addLabel('电压表 V', function () { return new T.Vector3(-2, 6.8, -14); }, 'teal');

    // ---------- 注册全部 16 个可点击 3D 接线柱 ----------
    var POST_DEFS = [
      { id: 'bat_pos', label: '电源 +',     pos: ck.worldPos(battery.group, battery.posLocal),     col: 0xdc2626 },
      { id: 'bat_neg', label: '电源 −',     pos: ck.worldPos(battery.group, battery.negLocal),     col: 0x1e293b },
      { id: 'sw_l',    label: '开关左',     pos: ck.worldPos(sw.group, sw.leftLocal),              col: 0x38bdf8 },
      { id: 'sw_r',    label: '开关右',     pos: ck.worldPos(sw.group, sw.rightLocal),             col: 0x38bdf8 },
      { id: 'rh_a',    label: '变阻器左下A', pos: ck.worldPos(rheo.group, new T.Vector3(-7.1, 1.9, 1.6)), col: 0x10b981 },
      { id: 'rh_b',    label: '变阻器右下B', pos: ck.worldPos(rheo.group, new T.Vector3(7.1, 1.9, 1.6)),  col: 0x10b981 },
      { id: 'rh_c',    label: '变阻器左上C', pos: ck.worldPos(rheo.group, new T.Vector3(-6.2, 6.3, 0)),   col: 0xf59e0b },
      { id: 'rh_d',    label: '变阻器右上D', pos: ck.worldPos(rheo.group, new T.Vector3(6.2, 6.3, 0)),    col: 0xf59e0b },
      { id: 'bulb_l',  label: '灯泡左',     pos: ck.worldPos(bulb.group, bulb.leftLocal),          col: 0xf59e0b },
      { id: 'bulb_r',  label: '灯泡右',     pos: ck.worldPos(bulb.group, bulb.rightLocal),         col: 0xf59e0b },
      { id: 'am_neg',  label: '电流表 −',   pos: ck.worldPos(meterA.group, meterA.negLocal),       col: 0x1e293b },
      { id: 'am_pos',  label: '电流表 0.6', pos: ck.worldPos(meterA.group, meterA.posSmallLocal),  col: 0xdc2626 },
      { id: 'am_big',  label: '电流表 3',   pos: ck.worldPos(meterA.group, meterA.posBigLocal),    col: 0xdc2626 },
      { id: 'vm_neg',  label: '电压表 −',   pos: ck.worldPos(meterV.group, meterV.negLocal),       col: 0x1e293b },
      { id: 'vm_pos',  label: '电压表 3',   pos: ck.worldPos(meterV.group, meterV.posSmallLocal),  col: 0x7c3aed },
      { id: 'vm_big',  label: '电压表 15',  pos: ck.worldPos(meterV.group, meterV.posBigLocal),    col: 0x7c3aed }
    ];
    var postMap = {};
    var postHitMeshes = [];

    POST_DEFS.forEach(function (pd) {
      // 可点击透明扩大热区 + 发光选择圆环
      var hit = new T.Mesh(
        new T.SphereGeometry(1.35, 14, 14),
        new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, depthWrite: false })
      );
      hit.position.copy(pd.pos);
      hit.userData.postId = pd.id;
      scene.add(hit);

      var ring = new T.Mesh(
        new T.TorusGeometry(0.95, 0.14, 10, 24),
        new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.copy(pd.pos);
      ring.position.y -= 0.25;
      scene.add(ring);

      pd.hit = hit;
      pd.ring = ring;
      postMap[pd.id] = pd;
      postHitMeshes.push(hit);
    });

    // 动态用户导线组
    var userWireGroup = new T.Group();
    scene.add(userWireGroup);
    var userWireMeshes = [];

    var WIRE_PALETTE = [0xdc2626, 0x2563eb, 0x10b981, 0x7c3aed, 0xf59e0b, 0x06b6d4, 0xe11d48];

    function addWirePair(aId, bId) {
      if (!aId || !bId || aId === bId) return false;
      var dup = S.wires.some(function (w) {
        return (w.a === aId && w.b === bId) || (w.a === bId && w.b === aId);
      });
      if (dup) { ctx.toast('这两个接线柱之间已经连过线啦'); return false; }
      var col = (aId.indexOf('vm_') === 0 || bId.indexOf('vm_') === 0)
        ? 0x7c3aed
        : WIRE_PALETTE[(wireSeq - 1) % WIRE_PALETTE.length];
      S.wires.push({ id: wireSeq++, a: aId, b: bId, color: col });
      return true;
    }

    function rebuildUserWires() {
      while (userWireGroup.children.length) {
        var o = userWireGroup.children.pop();
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      }
      userWireMeshes = [];
      S.wires.forEach(function (w, idx) {
        var p1 = postMap[w.a].pos;
        var p2 = postMap[w.b].pos;
        var mid = p1.clone().add(p2).multiplyScalar(0.5);
        var dist = p1.distanceTo(p2);
        // 根据距离与索引轻微错开弧高，防止多根导线重叠
        mid.y = Math.max(p1.y, p2.y) + Math.min(6.0, 1.8 + dist * 0.12) + (idx % 3) * 0.45;
        var curve = new T.CatmullRomCurve3([p1, mid, p2]);
        var tube = new T.Mesh(
          new T.TubeGeometry(curve, 24, 0.28, 8, false),
          new T.MeshStandardMaterial({ color: w.color, roughness: 0.42 })
        );
        tube.castShadow = true;
        tube.userData.wireId = w.id;
        userWireGroup.add(tube);
        userWireMeshes.push(tube);
      });
    }

    // ---------- 真实电路拓扑求解器（高斯消元节点电压法） ----------
    function solveCircuit() {
      var Rp = Math.max(0.05, S.rpRatio * RP_MAX);
      var R_BULB = 8.33; // 2.5V / 0.30A ≈ 8.33Ω (额定 0.75W)

      // 1) 并查集把所有直接导线 + 闭合开关 + 变阻器金属杆(C-D) 合并为等势节点
      var parent = {};
      POST_DEFS.forEach(function (p) { parent[p.id] = p.id; });
      function find(x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
      function unite(a, b) { var ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; }

      S.wires.forEach(function (w) { unite(w.a, w.b); });
      if (S.closed) unite('sw_l', 'sw_r');
      // 变阻器上方金属杆 C ↔ D 导通 (0 Ω)
      unite('rh_c', 'rh_d');

      // 检测电流表和电压表接入了哪个正接线柱
      function isWired(pid) { return S.wires.some(function (w) { return w.a === pid || w.b === pid; }); }
      var amPosId = isWired('am_big') ? 'am_big' : 'am_pos';
      var amRange = amPosId === 'am_big' ? 3 : 0.6;
      var vmPosId = isWired('vm_big') ? 'vm_big' : 'vm_pos';
      var vmRange = vmPosId === 'vm_big' ? 15 : 3;

      // 收集唯一节点编号
      var roots = [];
      var rootIdx = {};
      POST_DEFS.forEach(function (p) {
        var r = find(p.id);
        if (rootIdx[r] == null) { rootIdx[r] = roots.length; roots.push(r); }
      });
      function nodeOf(id) { return rootIdx[find(id)]; }

      var nBatPos = nodeOf('bat_pos');
      var nBatNeg = nodeOf('bat_neg');

      // 直接零欧短路检测（未经过任何有效电阻）
      if (nBatPos === nBatNeg) {
        return { shortCircuit: true, amRange: amRange, vmRange: vmRange, I_am: 0, U_vm: 0, I_bulb: 0, U_bulb: 0, P_bulb: 0 };
      }

      // 构建电阻支路列表：[uNode, vNode, resistance]
      var branches = [];
      // 电流表内阻 0.05 Ω（极小，若直连电源会检测到超大短路电流！）
      var R_AM = 0.05;
      branches.push({ name: 'am', u: nodeOf(amPosId), v: nodeOf('am_neg'), r: R_AM });
      // 电压表内阻 100000 Ω（极大，若误串联进主回路会真实表现出 U≈4.5V、I≈0、灯不亮！）
      var R_VM = 100000;
      branches.push({ name: 'vm', u: nodeOf(vmPosId), v: nodeOf('vm_neg'), r: R_VM });
      // 小灯泡
      branches.push({ name: 'bulb', u: nodeOf('bulb_l'), v: nodeOf('bulb_r'), r: R_BULB });
      // 滑动变阻器：A ↔ 滑片(C/D) = Rp，滑片(C/D) ↔ B = RP_MAX - Rp
      var rLeft  = Math.max(0.05, Rp);
      var rRight = Math.max(0.05, RP_MAX - Rp);
      branches.push({ name: 'rh_ac', u: nodeOf('rh_a'), v: nodeOf('rh_c'), r: rLeft });
      branches.push({ name: 'rh_bc', u: nodeOf('rh_b'), v: nodeOf('rh_c'), r: rRight });

      // 节点电压法求解（已知 V[nBatNeg] = 0, V[nBatPos] = U_BAT）
      var unknowns = [];
      var uMap = {};
      for (var ni = 0; ni < roots.length; ni++) {
        if (ni === nBatNeg || ni === nBatPos) continue;
        uMap[ni] = unknowns.length;
        unknowns.push(ni);
      }

      var N = unknowns.length;
      var V = new Array(roots.length).fill(0);
      V[nBatPos] = U_BAT;
      V[nBatNeg] = 0;

      if (N > 0) {
        var A = [], b = [];
        for (var r = 0; r < N; r++) {
          A.push(new Array(N).fill(0));
          b.push(0);
          // 极微弱接地电导防止孤立悬浮节点奇异矩阵
          A[r][r] = 1e-9;
        }
        branches.forEach(function (br) {
          if (br.u === br.v) return;
          var G = 1 / br.r;
          var iu = uMap[br.u], iv = uMap[br.v];
          if (iu != null) {
            A[iu][iu] += G;
            if (iv != null) A[iu][iv] -= G;
            else b[iu] += G * V[br.v];
          }
          if (iv != null) {
            A[iv][iv] += G;
            if (iu != null) A[iv][iu] -= G;
            else b[iv] += G * V[br.u];
          }
        });

        // 高斯主元消元
        for (var col = 0; col < N; col++) {
          var piv = col;
          for (var row = col + 1; row < N; row++) {
            if (Math.abs(A[row][col]) > Math.abs(A[piv][col])) piv = row;
          }
          var tmp = A[col]; A[col] = A[piv]; A[piv] = tmp;
          var tb = b[col]; b[col] = b[piv]; b[piv] = tb;
          var diag = A[col][col];
          if (Math.abs(diag) < 1e-12) continue;
          for (var row2 = col + 1; row2 < N; row2++) {
            var fac = A[row2][col] / diag;
            for (var k = col; k < N; k++) A[row2][k] -= fac * A[col][k];
            b[row2] -= fac * b[col];
          }
        }
        var x = new Array(N).fill(0);
        for (var i = N - 1; i >= 0; i--) {
          var sum = b[i];
          for (var j = i + 1; j < N; j++) sum -= A[i][j] * x[j];
          x[i] = Math.abs(A[i][i]) > 1e-12 ? sum / A[i][i] : 0;
        }
        unknowns.forEach(function (ni, idx) { V[ni] = x[idx]; });
      }

      var I_am = (V[nodeOf(amPosId)] - V[nodeOf('am_neg')]) / R_AM;
      var U_vm = V[nodeOf(vmPosId)] - V[nodeOf('vm_neg')];
      var U_bulb = Math.abs(V[nodeOf('bulb_l')] - V[nodeOf('bulb_r')]);
      var I_bulb = U_bulb / R_BULB;
      var P_bulb = U_bulb * I_bulb;

      // 电源短路判断（电流表或变阻器同上直连电源导致电流 > 5 A）
      var shortCircuit = Math.abs(I_am) > 5.0 || (S.closed && I_bulb < 0.01 && (
        Math.abs(V[nodeOf('rh_a')] - V[nodeOf('rh_c')]) / rLeft > 4.0
      ));

      // 检查变阻器接法
      var wA = isWired('rh_a'), wB = isWired('rh_b'), wC = isWired('rh_c'), wD = isWired('rh_d');
      var rhBottom = (wA ? 1 : 0) + (wB ? 1 : 0);
      var rhTop = (wC ? 1 : 0) + (wD ? 1 : 0);
      var rhMode = (rhBottom >= 1 && rhTop >= 1) ? 'ok' : (rhBottom === 2 && rhTop === 0 ? 'both-bot' : (rhTop === 2 && rhBottom === 0 ? 'both-top' : 'unwired'));

      // 检查电压表是否并联在灯泡两端
      var nBL = nodeOf('bulb_l'), nBR = nodeOf('bulb_r');
      var nVP = nodeOf(vmPosId), nVN = nodeOf('vm_neg');
      var vmParallelBulb = (nBL !== nBR) && ((nVP === nBL && nVN === nBR) || (nVP === nBR && nVN === nBL));
      var vmInSeries = S.closed && I_bulb < 0.005 && Math.abs(U_vm) > 4.0;

      return {
        shortCircuit: shortCircuit,
        amRange: amRange, vmRange: vmRange,
        I_am: I_am, U_vm: U_vm,
        I_bulb: I_bulb, U_bulb: U_bulb, P_bulb: P_bulb,
        rhMode: rhMode, vmParallelBulb: vmParallelBulb, vmInSeries: vmInSeries,
        amWired: isWired('am_neg') && (isWired('am_pos') || isWired('am_big')),
        vmWired: isWired('vm_neg') && (isWired('vm_pos') || isWired('vm_big'))
      };
    }

    // ---------- 3D 点击连线 / 拆线 / 开关交互 ----------
    var ray = new T.Raycaster(), ptr = new T.Vector2();
    var downXY = null;
    stage.el.addEventListener('pointerdown', function (e) { downXY = { x: e.clientX, y: e.clientY }; });
    stage.el.addEventListener('pointerup', function (e) {
      if (!downXY || Math.hypot(e.clientX - downXY.x, e.clientY - downXY.y) > 6) return;
      var r = stage.el.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ptr, stage.camera);

      // 1) 优先检测点击接线柱（连线）
      var pHits = ray.intersectObjects(postHitMeshes, false);
      if (pHits.length) {
        var pid = pHits[0].object.userData.postId;
        if (!S.selectedPost) {
          S.selectedPost = pid;
          ctx.toast('已选中【' + postMap[pid].label + '】，请点击要连接的另一个接线柱');
        } else if (S.selectedPost === pid) {
          S.selectedPost = null;
        } else {
          if (addWirePair(S.selectedPost, pid)) {
            ctx.toast('已连线：' + postMap[S.selectedPost].label + ' — ' + postMap[pid].label);
          }
          S.selectedPost = null;
        }
        syncAll();
        return;
      }

      // 2) 检测点击开关底座（通断开关）
      var sHits = ray.intersectObjects([sw.group], true);
      if (sHits.length) {
        S.closed = !S.closed;
        syncAll();
        return;
      }

      // 3) 检测点击已有导线（拆线）
      var wHits = ray.intersectObjects(userWireMeshes, false);
      if (wHits.length) {
        var wid = wHits[0].object.userData.wireId;
        S.wires = S.wires.filter(function (w) { return w.id !== wid; });
        ctx.toast('已拆掉一根导线');
        syncAll();
        return;
      }

      // 点击空白处取消选中
      if (S.selectedPost) { S.selectedPost = null; syncAll(); }
    });

    // 滑片 3D 拖拽
    stage.draggable(rheo.slider, {
      planeNormal: new T.Vector3(0, 1, 0),
      onMove: function (p) {
        var localX = p.x - rheo.group.position.x;
        S.rpRatio = Math.max(0, Math.min(1, (localX + 5.2) / 10.4));
        syncAll();
      }
    });

    // 双放大表盘
    var insetCanvas = ctx.useInset('电流表 + 电压表', '自由连线实时读数');
    insetCanvas.parentElement.style.width = '296px';
    insetCanvas.width = 320; insetCanvas.height = 148;
    var insetCtx = insetCanvas.getContext('2d');

    ctx.scenesEl.innerHTML =
      '<div class="seg" id="pw-mis">' +
        '<button class="active" data-m="power">⚡ 测电功率自由连线</button>' +
        '<button data-m="simple">💡 入门：4 线调光</button>' +
        '<button data-m="fix">🔧 中考改错一根线</button>' +
      '</div>';
    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { loadMission(b.dataset.m); });
    });

    function loadMission(m) {
      S.mission = m;
      S.selectedPost = null;
      S.wires = [];
      S.closed = false;
      S.rpRatio = 0.65;
      if (m === 'fix') {
        FAULT_WIRES.forEach(function (pair) { addWirePair(pair[0], pair[1]); });
        S.closed = true;
        ctx.toast('已载入故障电路：滑片拉不动灯泡亮度，请找出并拆改那 1 根错线！');
      }
      syncAll();
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>连线工具箱</h5>' +
        '<div id="pw-prompt" class="check info" style="margin-bottom:8px;">👉 点击 3D 器材上任意两个接线柱即可连线</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">' +
          '<button class="btn small" id="pw-undo">↩ 撤销上一根</button>' +
          '<button class="btn small" id="pw-clear">🧹 清空导线</button>' +
          '<button class="btn small" id="pw-sol">💡 一键参考连线</button>' +
          '<button class="btn small primary" id="pw-sw">⚪ 开关已断开</button>' +
        '</div>' +
        '<div class="ctrl-row"><span>滑片 P</span><div class="slider-wrap"><input id="pw-rp" type="range" min="0" max="20" step="0.5"><output id="pw-rpo"></output></div></div>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>智能电路体检 & 功率读数</h5>' +
        '<div class="check-list" id="pw-checks"></div>' +
        '<div class="result-box" id="pw-res"></div>' +
        '<button class="btn primary block" id="pw-rec" style="margin-top:8px;">📝 记录这组电功率 (P = UI)</button>' +
      '</div>';

    ctx.sideLabEl.querySelector('#pw-undo').addEventListener('click', function () {
      if (!S.wires.length) return;
      S.wires.pop(); S.selectedPost = null; syncAll();
    });
    ctx.sideLabEl.querySelector('#pw-clear').addEventListener('click', function () {
      S.wires = []; S.selectedPost = null; S.closed = false; syncAll();
    });
    ctx.sideLabEl.querySelector('#pw-sol').addEventListener('click', function () {
      S.wires = []; S.selectedPost = null;
      var sol = S.mission === 'simple' ? SOLUTION_SIMPLE : SOLUTION_POWER;
      sol.forEach(function (pair) { addWirePair(pair[0], pair[1]); });
      ctx.toast('已自动接好标准参考连线，现在可以闭合开关并调滑片！');
      syncAll();
    });
    ctx.sideLabEl.querySelector('#pw-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });
    var slRp = ctx.sideLabEl.querySelector('#pw-rp');
    slRp.addEventListener('input', function () { S.rpRatio = (+slRp.value) / RP_MAX; syncAll(); });

    ctx.sideLabEl.querySelector('#pw-rec').addEventListener('click', function () {
      var sol = solveCircuit();
      if (!S.closed || sol.shortCircuit || sol.I_bulb < 0.02) { ctx.toast('请先正确连线、闭合开关使小灯泡发光后再记录！'); return; }
      var uStr = ck.formatMeter(Math.abs(sol.U_vm), 'V', sol.vmRange);
      var iStr = ck.formatMeter(Math.abs(sol.I_am), 'A', sol.amRange);
      var pVal = (+uStr) * (+iStr);
      records.push({ u: uStr, i: iStr, p: pVal.toFixed(2), note: Math.abs(+uStr - 2.5) <= 0.15 ? '正常发光(额定)' : (+uStr < 2.5 ? '偏暗' : '过亮') });
      renderData();
      ctx.toast('已记录：U=' + uStr + 'V，I=' + iStr + 'A → P=' + pVal.toFixed(2) + 'W');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.u + '</td><td>' + r.i + '</td><td><b>' + r.p + '</b></td><td>' + r.note + '</td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:14px;">连好电路后，分别在 2.0 V、2.5 V（额定）、3.0 V 下记录电功率。</td></tr>';

      var wireList = S.wires.length
        ? S.wires.map(function (w, i) {
            return '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 6px;border-bottom:1px solid var(--border);font-size:12px;">' +
              '<span>#' + (i + 1) + ' ' + esc(postMap[w.a].label) + ' — ' + esc(postMap[w.b].label) + '</span>' +
              '<button class="btn small" data-rm="' + w.id + '">拆线</button></div>';
          }).join('')
        : '<div class="muted" style="font-size:12px;padding:6px;">尚未连线</div>';

      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
          '<strong style="font-size:13px;">电功率测量表（不能求平均！）</strong>' +
          (records.length ? '<button class="btn small" id="pw-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>U/V</th><th>I/A</th><th>P/W</th><th>亮度</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="panel-sec" style="margin-top:10px;"><h5>已连导线（' + S.wires.length + ' 根）</h5>' + wireList + '</div>';

      var clr = ctx.sideDataEl.querySelector('#pw-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
      ctx.sideDataEl.querySelectorAll('[data-rm]').forEach(function (b) {
        b.addEventListener('click', function () {
          S.wires = S.wires.filter(function (w) { return w.id !== +b.dataset.rm; });
          syncAll();
        });
      });
    }

    function syncAll() {
      rebuildUserWires();
      var sol = solveCircuit();

      // 高亮接线柱环
      POST_DEFS.forEach(function (pd) {
        var isSel = S.selectedPost === pd.id;
        pd.ring.material.color.setHex(isSel ? 0xfacc15 : 0x38bdf8);
        pd.ring.material.opacity = isSel ? 0.95 : 0.4;
        pd.hit.material.opacity = isSel ? 0.36 : 0.14;
      });

      rheo.setRatio(S.rpRatio);
      sw.setClosed(S.closed);
      bulb.setPower(sol.shortCircuit ? 0 : sol.P_bulb);

      var amRev = sol.I_am < -0.005;
      var vmRev = sol.U_vm < -0.05;
      meterA.setReading(sol.shortCircuit ? 0 : Math.abs(sol.I_am), sol.amRange, amRev);
      meterV.setReading(sol.shortCircuit ? 0 : Math.abs(sol.U_vm), sol.vmRange, vmRev);

      var uBulbTxt = ck.formatMeter(sol.U_bulb, 'V', sol.U_bulb > 3 ? 15 : 3);
      var iBulbTxt = ck.formatMeter(sol.I_bulb, 'A', sol.I_bulb > 0.6 ? 3 : 0.6);
      var pShown = ((+uBulbTxt) * (+iBulbTxt)).toFixed(2);

      labSw.set('开关：' + (S.closed ? '已闭合' : '已断开'));
      labRheo.set('滑片 P：Rp = ' + (S.rpRatio * RP_MAX).toFixed(1) + ' Ω');
      labBulb.set(sol.P_bulb > 0.02 ? ('小灯泡 P=' + pShown + 'W') : '小灯泡 (2.5V)');

      var uTxt = ck.formatMeter(Math.abs(sol.U_vm), 'V', sol.vmRange);
      var iTxt = ck.formatMeter(Math.abs(sol.I_am), 'A', sol.amRange);

      ctx.setReadouts([
        { label: '已连导线', value: S.wires.length + ' 根' },
        { label: '电压 U', value: vmRev ? '反偏!' : (uTxt + ' V') },
        { label: '电流 I', value: sol.shortCircuit ? '短路!' : (amRev ? '反偏!' : (iTxt + ' A')) }
      ]);
      ctx.setInsetSub('0~' + sol.amRange + 'A · 0~' + sol.vmRange + 'V');

      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.m === S.mission); });
      slRp.value = (S.rpRatio * RP_MAX).toFixed(1);
      ctx.sideLabEl.querySelector('#pw-rpo').textContent = (S.rpRatio * RP_MAX).toFixed(1) + ' Ω';
      var swBtn = ctx.sideLabEl.querySelector('#pw-sw');
      swBtn.textContent = S.closed ? '🟢 开关已闭合' : '⚪ 开关已断开';
      swBtn.classList.toggle('primary', S.closed);

      var promptEl = ctx.sideLabEl.querySelector('#pw-prompt');
      if (S.selectedPost) {
        promptEl.className = 'check ok';
        promptEl.textContent = '✨ 已选中【' + postMap[S.selectedPost].label + '】→ 请再点目标接线柱连线';
      } else {
        promptEl.className = 'check info';
        promptEl.textContent = S.mission === 'fix'
          ? '🔧 点击 3D 中的错线可拆除，再点两个接线柱重新连对'
          : '👉 点两个 3D 接线柱连线 · 点已有导线拆线';
      }

      // 智能电路体检
      var checks = [];
      if (sol.shortCircuit) {
        checks.push('<div class="check bad">⚡ 危险：发生电源短路！请立即断开开关并检查导线！</div>');
      } else {
        if (sol.rhMode === 'ok') checks.push('<div class="check ok">✓ 滑动变阻器“一上一下”接法正确</div>');
        else if (sol.rhMode === 'both-bot') checks.push('<div class="check bad">✗ 变阻器接成了“同下(A+B)”！阻值恒为 20 Ω，滑片失效！</div>');
        else if (sol.rhMode === 'both-top') checks.push('<div class="check bad">✗ 变阻器接成了“同上(C+D)”！阻值恒为 0 Ω，无法调压！</div>');
        else checks.push('<div class="check info">○ 请将滑动变阻器“一上一下”串入回路</div>');

        if (S.mission !== 'simple') {
          if (sol.vmInSeries) checks.push('<div class="check bad">✗ 电压表误串联进主回路！灯不亮、电流为 0、电压≈4.5V</div>');
          else if (sol.vmParallelBulb && !vmRev) checks.push('<div class="check ok">✓ 电压表并联在灯泡两端且正进负出</div>');
          else if (vmRev) checks.push('<div class="check bad">✗ 电压表正负接线柱接反（指针反偏）！</div>');
          else checks.push('<div class="check info">○ 请将电压表并联在小灯泡两端</div>');

          if (amRev) checks.push('<div class="check bad">✗ 电流表正负接线柱接反（指针反偏）！</div>');
          else if (sol.amWired && sol.I_am > 0.02) checks.push('<div class="check ok">✓ 电流表串联接入且正进负出</div>');
          else if (!sol.amWired) checks.push('<div class="check info">○ 请将电流表串联接入主回路</div>');
        }

        if (S.closed && sol.P_bulb > 0.02 && sol.rhMode === 'ok') {
          var isRated = Math.abs(sol.U_bulb - 2.5) <= 0.14;
          checks.push('<div class="check ok">' + (isRated ? '🌟 达到额定电压 2.5 V！P额 = ' + pShown + ' W' : '💡 小灯泡已发光（拖滑片调到 2.5 V 测额定功率）') + '</div>');
        }
      }
      ctx.sideLabEl.querySelector('#pw-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#pw-res').innerHTML =
        '<div>灯泡实际：U = <b>' + uBulbTxt + ' V</b> · I = <b>' + iBulbTxt + ' A</b> · P = <b>' + pShown + ' W</b></div>';

      ctx.setHint('点击 3D 接线柱（蓝色圆环）连线，点击已有导线拆线；拖滑片 P 调电压，点开关通断');
      renderData();
    }

    stage.onFrame(function (dt) {
      sw.tick(dt);
      meterA.tick(dt);
      meterV.tick(dt);
      var sol = solveCircuit();
      ck.drawMeterDial(insetCtx, 0, 0, 160, 148, { kind: 'A', range: sol.amRange, value: meterA.getValue(), reversed: sol.I_am < -0.005, label: '电流表' });
      ck.drawMeterDial(insetCtx, 160, 0, 160, 148, { kind: 'V', range: sol.vmRange, value: meterV.getValue(), reversed: sol.U_vm < -0.05, label: '电压表' });
    });

    syncAll();

    return {
      reset: function () { loadMission(S.mission); },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
