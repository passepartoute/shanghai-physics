/* =========================================================
   3D 互动实验模块：探究凸透镜成像的规律（沪科版八年级 第4章 4.5）
   特性：
   - 0~100 cm 3D 光具座，支持直接拖拽蜡烛、凸透镜、光屏
   - 物理精确薄透镜成像公式 1/u + 1/v = 1/f，支持离焦模糊实时渲染
   - 支持“遮住半个凸透镜”反直觉实验（像仍完整，仅变暗）
   - 支持 3D 光路图（平行光线、过光心光线、虚像反向延长线）
   - 支持 4 种情境一键切换：实验台 / 照相机 / 投影仪 / 放大镜
   - 内置：6 道边做边问、完整教学设计（钩子/梯子/坑 + 45 分钟时间线）、易错点
   ========================================================= */
PHYS.registerExperiment('convex-lens', {
  questions: [
    {
      q: '实验前为什么要调节烛焰、凸透镜、光屏三者的中心在“同一高度”？',
      a: '为了使烛焰通过凸透镜所成的像能够正好呈现在光屏的中央，便于观察和测量。'
    },
    {
      q: '保持焦距 f = 10 cm，把蜡烛放在 20 cm 处（u = 30 cm > 2f），移动光屏找到最清晰的像，像有什么特点？生活中什么仪器用这个原理？',
      a: '当 u > 2f 时，在 f < v < 2f 处成倒立、缩小的实像（v = 15 cm）。生活中的照相机、眼睛晶状体就是利用这一原理。'
    },
    {
      q: '把蜡烛向右移到 30 cm 处（u = 20 cm = 2f），光屏要移到哪里才最清晰？像和物大小有什么关系？',
      a: '光屏移到 70 cm 处（v = 20 cm = 2f），成倒立、等大的实像。这是测量未知凸透镜焦距 f 的重要方法（u = v = 2f）。'
    },
    {
      q: '继续把蜡烛移近到 35 cm 处（u = 15 cm，即 f < u < 2f），移动光屏观察像的变化：物距变小，像距和像的大小怎么变？',
      a: '像距变大（v = 30 cm > 2f），像变大，成倒立、放大的实像（投影仪原理）。口诀：“物近像远像变大”。'
    },
    {
      q: '【高频踩坑】现在打开“遮住半个凸透镜”，猜一猜光屏上的烛焰会缺掉一半吗？动手验证！',
      a: '不会缺一半！光屏上依然是完整的倒立实像，只是亮度变暗了。因为物体上每一点发出的光都有无数条穿过透镜另一半并会聚成像。'
    },
    {
      q: '把蜡烛移到焦点以内（如 44 cm 处，u = 6 cm < f），无论怎么移动光屏都找不到像，像去哪了？',
      a: 'u < f 时成正立、放大的虚像，光线经折射后是发散的，不能呈现在光屏上；必须从光屏一侧透过凸透镜向蜡烛方向看（放大镜原理）。'
    }
  ],

  design: {
    hook: {
      title: '遮住透镜一半，像会少一半吗？',
      desc: '先让学生用放大镜/凸透镜投射窗外远景或烛焰，再抛反常识问题：“拿一张黑纸遮住凸透镜上半部分，光屏上的像会缺一半吗？”绝大多数学生会猜“只剩一半”，瞬间激发探究欲。'
    },
    ladder: {
      title: '从 u > 2f 逐步推进到 u < f',
      desc: '固定 f = 10 cm、透镜在 50 cm 处，按“u > 2f → u = 2f → f < u < 2f → u = f → u < f”五级台阶逐次移动蜡烛、找清晰像、记录数据表，最后提炼出“一倍焦距分虚实、二倍焦距分大小”的规律。'
    },
    pit: {
      title: '蜡烛变短与“成虚像光屏无像”',
      desc: '故意问两个必考坑：① 蜡烛越烧越短，光屏上的像往哪移？（向上移，因倒立）② u < f 时怎么都调不出像，是没成像吗？（成虚像，要撤光屏从右侧透过透镜看）。'
    },
    timeline: [
      {
        stage: '钩子引入', mins: 5, color: '#ea7a12',
        items: [
          '<span class="say">师问：</span>放大镜既能把字放大，又能把远处窗户倒立投在墙上，同一块凸透镜为什么能成完全不同的像？',
          '<span class="expect">生答：</span>可能跟物体离透镜的远近有关！',
          '引出本课核心变量：物距 u、像距 v 与焦距 f 的关系。'
        ]
      },
      {
        stage: '实验探究（梯子）', mins: 25, color: '#2563eb',
        items: [
          '演示调节“三心同高”，确认透镜在 50 cm 刻度处、焦距 f = 10 cm。',
          '分别在 u = 30 cm、20 cm、15 cm 处拖动光屏找最清晰像，每组点击「记录这组数据」。',
          '打开「显示三条特殊光线」验证光线交点与光屏位置完全重合。',
          '移动蜡烛至 u = 10 cm（不成像）和 u = 6 cm（虚像），切换到放大镜视角观察虚像。'
        ]
      },
      {
        stage: '踩坑思辨 & 归纳', mins: 10, color: '#7c3aed',
        items: [
          '当堂点击「遮住半个凸透镜」开关，让学生亲眼看见像仍完整但变暗，结合光路图讲透原因。',
          '对照「数据」页签中的 5 组记录，集体总结口诀：<strong>一倍焦距分虚实，二倍焦距分大小；实像物近像远像变大</strong>。'
        ]
      },
      {
        stage: '情境迁移 & 练习', mins: 5, color: '#0d9488',
        items: [
          '依次切换顶部「照相机 / 投影仪 / 放大镜」按钮，将抽象规律与生活仪器一一对应。',
          '用底栏「边做边问」放大投屏随机抽答，有答错的立即点「老师工具 → 记一道错题」。'
        ]
      }
    ]
  },

  pitfalls: [
    { wrong: '遮住凸透镜上半部分后，光屏上的像也会缺掉一半。', why: '错误！像依然是完整的，只是通过透镜的光线少了一半，所以像的亮度变暗。' },
    { wrong: '只要把物体放在凸透镜前面，移动光屏就一定能承接到像。', why: '只有当 u > f 时才成实像，能在光屏上承接；当 u = f 时不成像，当 u < f 时成虚像，光屏承接不到。' },
    { wrong: '成实像时，蜡烛越靠近凸透镜，像越小。', why: '正好相反！成实像遵循“物近像远像变大”，物距 u 减小，像距 v 和像的大小都增大。' },
    { wrong: '蜡烛燃烧变短后，光屏上的像会向下移动。', why: '凸透镜成倒立实像，烛焰向下移，像会向光屏上方移动；要让像回到中央，应上移光屏或下移凸透镜。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var esc = PHYS.ui.esc;

    // 物理状态（单位均为 cm，光具座 0~100 cm）
    var S = {
      f: 10,
      candleX: 20,  // 蜡烛位置
      lensX: 50,    // 凸透镜位置
      screenX: 65,  // 光屏位置
      showRays: true,
      showMarks: true,
      halfCover: false,
      preset: 'lab'
    };
    var records = [];

    function calcPhysics() {
      var u = S.lensX - S.candleX;        // 物距 (>0)
      var sDist = S.screenX - S.lensX;    // 光屏到透镜距离 (>0)
      var eps = 0.25;
      var type, sizeDesc, app, vIdeal, mag, sharp, blur, isReal = false, isVirtual = false;

      if (Math.abs(u - S.f) < eps) {
        type = '不成像（平行光）';
        sizeDesc = '—';
        app = '探照灯 / 手电筒';
        vIdeal = Infinity;
        mag = 0;
        sharp = false;
        blur = 1;
      } else if (u > S.f) {
        isReal = true;
        vIdeal = (u * S.f) / (u - S.f);
        mag = vIdeal / u;
        if (Math.abs(u - 2 * S.f) < 0.4) {
          type = '倒立、等大的实像';
          sizeDesc = '等大';
          app = '测焦距（u = v = 2f）';
        } else if (u > 2 * S.f) {
          type = '倒立、缩小的实像';
          sizeDesc = '缩小';
          app = '照相机 / 人眼';
        } else {
          type = '倒立、放大的实像';
          sizeDesc = '放大';
          app = '投影仪 / 幻灯机';
        }
        var diff = Math.abs(sDist - vIdeal);
        // 模糊程度 0(完全清晰) ~ 1(很模糊)
        blur = Math.min(1, diff / Math.max(4, vIdeal * 0.28));
        sharp = diff <= Math.max(0.9, vIdeal * 0.035);
      } else {
        isVirtual = true;
        vIdeal = (u * S.f) / (u - S.f); // 负值，在透镜左侧
        mag = Math.abs(vIdeal / u);
        type = '正立、放大的虚像';
        sizeDesc = '放大';
        app = '放大镜';
        sharp = false;
        blur = 1;
      }

      return {
        u: u, sDist: sDist, vIdeal: vIdeal, mag: mag,
        isReal: isReal, isVirtual: isVirtual,
        type: type, sizeDesc: sizeDesc, app: app,
        sharp: sharp, blur: blur,
        inRange: isReal && (S.lensX + vIdeal <= 100)
      };
    }

    // ---------- 1. 创建 3D 舞台 ----------
    var stage = kit.createStage(ctx.stageEl, {
      fov: 35,
      target: new T.Vector3(0, 7.5, 0),
      distance: 92,
      theta: 0.24,
      phi: 1.24,
      minDist: 38,
      maxDist: 170
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    // 桌面
    var table = new T.Mesh(
      new T.BoxGeometry(132, 2, 46),
      new T.MeshStandardMaterial({ color: 0xe9eef5, roughness: 0.85, metalness: 0.02 })
    );
    table.position.set(0, -1, 0);
    table.receiveShadow = true;
    scene.add(table);

    // 辅助网格线（桌面微弱参考）
    var grid = new T.GridHelper(130, 26, 0xd4dde9, 0xe2e8f0);
    grid.position.set(0, 0.02, 0);
    scene.add(grid);

    // 3D 光具座刻度尺（0 ~ 100 cm，对应 x: -50 ~ +50）
    var railTex = kit.makeCanvasTexture(2048, 128, function (c, w, h) {
      c.fillStyle = '#f8fafc';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#cbd5e1';
      c.lineWidth = 4;
      c.strokeRect(0, 0, w, h);
      c.fillStyle = '#334155';
      c.strokeStyle = '#475569';
      c.font = 'bold 34px -apple-system, sans-serif';
      c.textAlign = 'center';
      for (var cm = 0; cm <= 100; cm++) {
        var px = (cm / 100) * (w - 40) + 20;
        var len = cm % 10 === 0 ? 44 : (cm % 5 === 0 ? 30 : 18);
        c.lineWidth = cm % 10 === 0 ? 3 : 1.5;
        c.beginPath();
        c.moveTo(px, 0); c.lineTo(px, len);
        c.moveTo(px, h); c.lineTo(px, h - len * 0.55);
        c.stroke();
        if (cm % 10 === 0) {
          c.fillText(String(cm), px, 82);
        }
      }
      c.fillStyle = '#64748b';
      c.font = 'bold 22px sans-serif';
      c.textAlign = 'right';
      c.fillText('cm', w - 12, 114);
    });

    var rail = new T.Mesh(
      new T.BoxGeometry(102, 2.2, 6.2),
      [
        new T.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.5 }),
        new T.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.5 }),
        new T.MeshStandardMaterial({ map: railTex, roughness: 0.45, metalness: 0.1 }),
        new T.MeshStandardMaterial({ color: 0x64748b }),
        new T.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.3 }),
        new T.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.3 })
      ]
    );
    rail.position.set(0, 1.8, 0);
    rail.castShadow = true;
    rail.receiveShadow = true;
    scene.add(rail);

    // 导轨支脚
    [-46, 0, 46].forEach(function (fx) {
      var foot = kit.box(4.5, 1.2, 11, 0x475569, { metalness: 0.4, roughness: 0.5 });
      foot.position.set(fx, 0.6, 0);
      scene.add(foot);
    });

    // 光轴中心高度 y = 12.2
    var AXIS_Y = 12.2;

    function makeSliderBase(accentColor) {
      var g = new T.Group();
      var base = kit.box(4.4, 2.2, 7.6, 0x334155, { metalness: 0.35, roughness: 0.5 });
      base.position.y = 3.2;
      g.add(base);
      var stripe = kit.box(4.5, 0.5, 7.7, accentColor, { roughness: 0.4 });
      stripe.position.y = 4.3;
      g.add(stripe);
      var rod = kit.cyl(0.45, 0.45, 5.2, 0x94a3b8, { metalness: 0.65, roughness: 0.3 });
      rod.position.y = 6.9;
      g.add(rod);
      return g;
    }

    // ---------- 2. 3D 蜡烛 ----------
    var candleGroup = makeSliderBase(0xea7a12);
    var holder = kit.cyl(1.4, 1.6, 0.8, 0xd97706, { metalness: 0.6, roughness: 0.35 });
    holder.position.y = 7.4;
    candleGroup.add(holder);
    var wax = kit.cyl(0.85, 0.85, 3.6, 0xfff7ed, { roughness: 0.7 });
    wax.position.y = 9.5;
    candleGroup.add(wax);
    var wick = kit.cyl(0.08, 0.08, 0.6, 0x1e293b);
    wick.position.y = 11.45;
    candleGroup.add(wick);

    // 烛焰（外焰 + 内焰）
    var flameGroup = new T.Group();
    flameGroup.position.y = AXIS_Y;
    var outerGeo = new T.SphereGeometry(0.62, 16, 16);
    outerGeo.scale(0.85, 2.1, 0.85);
    var outerFlame = new T.Mesh(outerGeo, new T.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.9 }));
    outerFlame.position.y = 0.6;
    flameGroup.add(outerFlame);

    var innerGeo = new T.SphereGeometry(0.32, 14, 14);
    innerGeo.scale(0.8, 1.85, 0.8);
    var innerFlame = new T.Mesh(innerGeo, new T.MeshBasicMaterial({ color: 0xfff4b8 }));
    innerFlame.position.y = 0.35;
    flameGroup.add(innerFlame);

    var candleLight = new T.PointLight(0xffae42, 1.1, 45);
    candleLight.position.y = 0.8;
    flameGroup.add(candleLight);
    candleGroup.add(flameGroup);
    scene.add(candleGroup);

    // ---------- 3. 3D 凸透镜（含半遮挡挡板） ----------
    var lensGroup = makeSliderBase(0x2563eb);
    var lensRing = new T.Mesh(
      new T.TorusGeometry(4.4, 0.36, 16, 48),
      new T.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.55, roughness: 0.35 })
    );
    lensRing.rotation.y = Math.PI / 2;
    lensRing.position.y = AXIS_Y;
    lensRing.castShadow = true;
    lensGroup.add(lensRing);

    var glassGeo = new T.SphereGeometry(4.2, 32, 24);
    glassGeo.scale(0.22, 1, 1);
    var glassMat = new T.MeshPhysicalMaterial({
      color: 0x93c5fd, transparent: true, opacity: 0.42,
      roughness: 0.08, metalness: 0.05, side: T.DoubleSide
    });
    var glassMesh = new T.Mesh(glassGeo, glassMat);
    glassMesh.position.y = AXIS_Y;
    lensGroup.add(glassMesh);

    // 遮挡凸透镜上半部分的黑卡纸挡板
    var coverCard = new T.Mesh(
      new T.BoxGeometry(0.3, 4.8, 9.6),
      new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 })
    );
    coverCard.position.set(-0.9, AXIS_Y + 2.4, 0);
    coverCard.visible = false;
    lensGroup.add(coverCard);
    scene.add(lensGroup);

    // ---------- 4. 3D 光屏（带实时投影纹理） ----------
    var screenGroup = makeSliderBase(0x0d9488);
    var screenBack = kit.box(0.55, 11.4, 11.4, 0x334155, { roughness: 0.6 });
    screenBack.position.set(0.3, AXIS_Y, 0);
    screenGroup.add(screenBack);

    var screenTex = kit.makeCanvasTexture(256, 256);
    var screenFace = new T.Mesh(
      new T.PlaneGeometry(10.6, 10.6),
      new T.MeshBasicMaterial({ map: screenTex })
    );
    screenFace.rotation.y = -Math.PI / 2; // 面向左侧（朝向凸透镜）
    screenFace.position.set(-0.02, AXIS_Y, 0);
    screenGroup.add(screenFace);
    scene.add(screenGroup);

    // ---------- 5. 3D 虚像幽灵烛焰（u < f 时显示） ----------
    var virtualGroup = new T.Group();
    var vWax = new T.Mesh(
      new T.CylinderGeometry(0.85, 0.85, 3.6, 20),
      new T.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.28, wireframe: false })
    );
    vWax.position.y = -2.7;
    virtualGroup.add(vWax);
    var vFlameGeo = new T.SphereGeometry(0.62, 16, 16);
    vFlameGeo.scale(0.85, 2.1, 0.85);
    var vFlame = new T.Mesh(vFlameGeo, new T.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.45 }));
    vFlame.position.y = 0.6;
    virtualGroup.add(vFlame);
    virtualGroup.position.y = AXIS_Y;
    virtualGroup.visible = false;
    scene.add(virtualGroup);

    // ---------- 6. F / 2F 焦点标记 ----------
    var marksGroup = new T.Group();
    function makeMarkPin(color) {
      var m = new T.Group();
      var cone = new T.Mesh(new T.ConeGeometry(0.55, 1.4, 12), new T.MeshStandardMaterial({ color: color }));
      cone.rotation.x = Math.PI;
      cone.position.y = 3.8;
      m.add(cone);
      var stem = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 7.8, 8), new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.35 }));
      stem.position.y = 8.1;
      m.add(stem);
      return m;
    }
    var markL2F = makeMarkPin(0x6366f1);
    var markLF  = makeMarkPin(0xef4444);
    var markRF  = makeMarkPin(0xef4444);
    var markR2F = makeMarkPin(0x6366f1);
    marksGroup.add(markL2F, markLF, markRF, markR2F);
    scene.add(marksGroup);

    // ---------- 7. 光路线条 ----------
    var raysGroup = new T.Group();
    scene.add(raysGroup);

    function addLine(pts, color, dashed) {
      var geo = new T.BufferGeometry().setFromPoints(pts);
      var mat = dashed
        ? new T.LineDashedMaterial({ color: color, dashSize: 1.4, gapSize: 0.9, transparent: true, opacity: 0.7 })
        : new T.LineBasicMaterial({ color: color, transparent: true, opacity: 0.92 });
      var line = new T.Line(geo, mat);
      if (dashed) line.computeLineDistances();
      raysGroup.add(line);
    }

    function rebuildRays(phy) {
      while (raysGroup.children.length) {
        var ch = raysGroup.children.pop();
        ch.geometry.dispose(); ch.material.dispose();
      }
      if (!S.showRays) return;

      var xO = S.candleX - 50;
      var xL = S.lensX - 50;
      var xS = S.screenX - 50;
      var yTop = AXIS_Y + 1.9; // 烛焰尖端高度
      var hObj = 1.9;

      // 主光轴虚线
      addLine([new T.Vector3(-50, AXIS_Y, 0), new T.Vector3(50, AXIS_Y, 0)], 0x94a3b8, true);

      // 1) 平行主光轴 → 经右焦点 F（若半遮挡上半部，则该上侧光线被挡住！）
      if (!S.halfCover) {
        var p1Start = new T.Vector3(xO, yTop, 0);
        var p1Lens  = new T.Vector3(xL, yTop, 0);
        addLine([p1Start, p1Lens], 0xf59e0b, false);
        // 过右焦点 (xL + f, AXIS_Y) 向右延伸到光屏或 +50
        var endX = Math.max(xS, Math.min(50, xL + (phy.isReal ? Math.min(phy.vIdeal + 10, 48) : 34)));
        var slope1 = -hObj / S.f;
        var endY1 = yTop + slope1 * (endX - xL);
        addLine([p1Lens, new T.Vector3(endX, endY1, 0)], 0xf59e0b, false);

        if (phy.isVirtual) {
          var vx = xL + phy.vIdeal;
          var vy = AXIS_Y + hObj * phy.mag;
          addLine([p1Lens, new T.Vector3(vx, vy, 0)], 0xf59e0b, true);
        }
      }

      // 2) 过光心 O → 直线传播
      var p2Start = new T.Vector3(xO, yTop, 0);
      var p2Lens  = new T.Vector3(xL, AXIS_Y, 0);
      addLine([p2Start, p2Lens], 0x2563eb, false);
      var endX2 = Math.max(xS, Math.min(50, xL + (phy.isReal ? Math.min(phy.vIdeal + 10, 48) : 34)));
      var slope2 = -hObj / phy.u;
      var endY2 = AXIS_Y + slope2 * (endX2 - xL);
      addLine([p2Lens, new T.Vector3(endX2, endY2, 0)], 0x2563eb, false);
      if (phy.isVirtual) {
        var vx2 = xL + phy.vIdeal;
        var vy2 = AXIS_Y + hObj * phy.mag;
        addLine([p2Lens, new T.Vector3(vx2, vy2, 0)], 0x2563eb, true);
      }

      // 3) 经过透镜下半部分的光线（验证半遮挡时依然有光线会聚成完整像！）
      var yLower = AXIS_Y - 2.2;
      var p3Lens = new T.Vector3(xL, yLower, 0);
      addLine([p2Start, p3Lens], 0x10b981, false);
      if (phy.isReal && isFinite(phy.vIdeal)) {
        var imgX = xL + phy.vIdeal;
        var imgY = AXIS_Y - hObj * phy.mag;
        var endX3 = Math.max(xS, Math.min(50, imgX + 6));
        var slope3 = (imgY - yLower) / (imgX - xL);
        addLine([p3Lens, new T.Vector3(endX3, yLower + slope3 * (endX3 - xL), 0)], 0x10b981, false);
      } else if (phy.isVirtual) {
        var vx3 = xL + phy.vIdeal;
        var vy3 = AXIS_Y + hObj * phy.mag;
        var slope3v = (yLower - vy3) / (xL - vx3);
        var endX3v = Math.min(50, xL + 30);
        addLine([p3Lens, new T.Vector3(endX3v, yLower + slope3v * (endX3v - xL), 0)], 0x10b981, false);
        addLine([p3Lens, new T.Vector3(vx3, vy3, 0)], 0x10b981, true);
      } else {
        // u = f 平行射出
        var slopeF = -hObj / S.f;
        addLine([p3Lens, new T.Vector3(Math.min(50, xL + 34), yLower + slopeF * Math.min(34, 50 - xL), 0)], 0x10b981, false);
      }
    }

    // ---------- 8. 绘制光屏 / 局部放大窗上的烛焰像 ----------
    var insetCanvas = ctx.useInset('光屏上的像', '');
    var insetCtx = insetCanvas.getContext('2d');

    function drawFlameProjection(c, w, h, phy, isInset) {
      c.save();
      // 光屏背景（室内微暗屏，便于看清亮焰）
      c.fillStyle = phy.isVirtual ? '#f0f7ff' : '#1e293b';
      c.fillRect(0, 0, w, h);

      // 淡网格参考（帮助判断大小）
      c.strokeStyle = phy.isVirtual ? 'rgba(37,99,235,0.12)' : 'rgba(255,255,255,0.08)';
      c.lineWidth = 1;
      for (var gx = w / 4; gx < w; gx += w / 4) {
        c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, h); c.stroke();
      }
      for (var gy = h / 4; gy < h; gy += h / 4) {
        c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke();
      }
      // 中心十字
      c.strokeStyle = phy.isVirtual ? 'rgba(37,99,235,0.28)' : 'rgba(255,255,255,0.2)';
      c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();

      var bright = S.halfCover ? 0.52 : 1.0;

      if (phy.isReal) {
        // 实像：倒立（Canvas y 轴向下，尖端画在 +fh 即为倒立！），按放大率缩放、离焦模糊
        var scale = Math.min(2.4, Math.max(0.28, phy.mag));
        var fh = h * 0.25 * scale;
        var fw = fh * 0.42;
        var blurPx = phy.blur * (isInset ? 14 : 18);

        c.translate(w / 2, h / 2 - fh * 0.2);
        if (blurPx > 0.5) c.filter = 'blur(' + blurPx.toFixed(1) + 'px)';
        c.globalAlpha = bright * (1 - phy.blur * 0.45);

        // 烛身（在倒立烛焰上方）
        c.fillStyle = '#94a3b8';
        c.fillRect(-fw * 0.35, -fh * 0.48, fw * 0.7, fh * 0.48);

        // 外焰渐变（焰尖朝下）
        var grad = c.createRadialGradient(0, fh * 0.35, fw * 0.08, 0, fh * 0.4, fh * 0.65);
        grad.addColorStop(0, '#fff7cc');
        grad.addColorStop(0.45, '#ff981a');
        grad.addColorStop(1, 'rgba(255, 90, 0, 0)');
        c.fillStyle = grad;
        c.beginPath();
        c.moveTo(0, fh);
        c.quadraticCurveTo(fw, fh * 0.4, fw * 0.55, 0);
        c.quadraticCurveTo(0, -fh * 0.1, -fw * 0.55, 0);
        c.quadraticCurveTo(-fw, fh * 0.4, 0, fh);
        c.fill();

        // 内焰
        c.fillStyle = '#fffbeb';
        c.beginPath();
        c.ellipse(0, fh * 0.28, fw * 0.26, fh * 0.28, 0, 0, Math.PI * 2);
        c.fill();
        c.filter = 'none';
      } else if (phy.isVirtual) {
        if (isInset) {
          // 局部放大窗提示“撤光屏透过透镜看虚像”
          var sc = Math.min(2.4, Math.max(1.1, phy.mag));
          var vfh = h * 0.24 * sc, vfw = vfh * 0.42;
          c.translate(w / 2, h * 0.62);
          c.globalAlpha = bright * 0.88;
          c.fillStyle = '#cbd5e1';
          c.fillRect(-vfw * 0.35, 0, vfw * 0.7, vfh * 0.4);
          var g2 = c.createRadialGradient(0, -vfh * 0.35, vfw * 0.08, 0, -vfh * 0.4, vfh * 0.65);
          g2.addColorStop(0, '#fff7cc');
          g2.addColorStop(0.5, '#f59e0b');
          g2.addColorStop(1, 'rgba(245,158,11,0)');
          c.fillStyle = g2;
          c.beginPath();
          c.moveTo(0, -vfh);
          c.quadraticCurveTo(vfw, -vfh * 0.4, vfw * 0.55, 0);
          c.quadraticCurveTo(0, vfh * 0.08, -vfw * 0.55, 0);
          c.quadraticCurveTo(-vfw, -vfh * 0.4, 0, -vfh);
          c.fill();
        } else {
          // 3D 光屏上只有一片散开的光斑（虚像无法呈现在光屏上）
          var spot = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.45);
          spot.addColorStop(0, 'rgba(255,190,90,' + (0.25 * bright) + ')');
          spot.addColorStop(1, 'rgba(255,190,90,0)');
          c.fillStyle = spot;
          c.fillRect(0, 0, w, h);
        }
      } else {
        // u = f 平行光圆斑
        var spot2 = c.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w * 0.32);
        spot2.addColorStop(0, 'rgba(255,205,110,' + (0.35 * bright) + ')');
        spot2.addColorStop(1, 'rgba(255,205,110,0)');
        c.fillStyle = spot2;
        c.fillRect(0, 0, w, h);
      }

      if (isInset) {
        c.restore();
        c.save();
        c.font = 'bold 11px sans-serif';
        c.fillStyle = phy.isVirtual ? '#1d4ed8' : (phy.sharp ? '#34d399' : '#fbbf24');
        var msg = phy.isVirtual
          ? '虚像（撤光屏透过透镜看）'
          : (phy.isReal ? (phy.sharp ? '✓ 清晰' + (S.halfCover ? ' · 变暗但完整' : '') : '模糊（拖动光屏对焦）') : '平行光斑（不成像）');
        c.fillText(msg, 8, h - 8);
      }
      c.restore();
    }

    // ---------- 9. 3D 标签与拖拽 ----------
    var labCandle = stage.addLabel('', function () {
      var nearLens = (S.lensX - S.candleX) < 12;
      return new T.Vector3(S.candleX - 50, nearLens ? 1.5 : AXIS_Y + 4.4, nearLens ? 5.8 : 0);
    }, 'orange');
    var labLens   = stage.addLabel('', function () { return new T.Vector3(S.lensX - 50, AXIS_Y + 6.4, 0); }, 'blue');
    var labScreen = stage.addLabel('', function () {
      var nearInset = S.screenX >= 74;
      return new T.Vector3(S.screenX - 50, nearInset ? 1.5 : AXIS_Y + 7.2, nearInset ? 5.8 : 0);
    }, 'teal');
    var labLF  = stage.addLabel('F',  function () { return new T.Vector3(S.lensX - S.f - 50, 2.2, 4.4); }, 'plain');
    var labL2F = stage.addLabel('2F', function () { return new T.Vector3(S.lensX - 2 * S.f - 50, 2.2, 4.4); }, 'plain');
    var labRF  = stage.addLabel('F',  function () { return new T.Vector3(S.lensX + S.f - 50, 2.2, 4.4); }, 'plain');
    var labR2F = stage.addLabel('2F', function () { return new T.Vector3(S.lensX + 2 * S.f - 50, 2.2, 4.4); }, 'plain');

    stage.draggable(candleGroup, {
      planeNormal: new T.Vector3(0, 0, 1),
      onMove: function (p) {
        S.candleX = Math.max(0, Math.min(S.lensX - 3, Math.round((p.x + 50) * 2) / 2));
        S.preset = 'lab';
        syncAll();
      }
    });
    stage.draggable(screenGroup, {
      planeNormal: new T.Vector3(0, 0, 1),
      onMove: function (p) {
        S.screenX = Math.max(S.lensX + 4, Math.min(100, Math.round((p.x + 50) * 2) / 2));
        S.preset = 'lab';
        syncAll();
      }
    });
    stage.draggable(lensGroup, {
      planeNormal: new T.Vector3(0, 0, 1),
      onMove: function (p) {
        var nx = Math.max(Math.max(25, S.candleX + 3), Math.min(Math.min(75, S.screenX - 4), Math.round(p.x + 50)));
        S.lensX = nx;
        S.preset = 'lab';
        syncAll();
      }
    });

    // 烛焰微弱闪烁动画
    stage.onFrame(function (dt, t) {
      var k = 1 + Math.sin(t * 14) * 0.04 + Math.cos(t * 23) * 0.03;
      outerFlame.scale.set(0.85 * k, 2.1 * (2 - k * 0.98), 0.85 * k);
      candleLight.intensity = 1.05 + Math.sin(t * 17) * 0.1;
    });

    // ---------- 10. 顶部情境切换 & 侧边栏 UI ----------
    ctx.setHint('直接左右拖动 3D 蜡烛 / 凸透镜 / 光屏改变位置；拖动空白处旋转视角，滚轮缩放');
    ctx.scenesEl.innerHTML =
      '<div class="seg" id="lens-presets">' +
        '<button class="active" data-p="lab">🔬 实验台</button>' +
        '<button data-p="camera">📷 照相机 (u&gt;2f)</button>' +
        '<button data-p="projector">📽️ 投影仪 (f&lt;u&lt;2f)</button>' +
        '<button data-p="magnifier">🔍 放大镜 (u&lt;f)</button>' +
      '</div>';

    ctx.scenesEl.querySelectorAll('button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.dataset.p;
        S.preset = p;
        S.f = 10; S.lensX = 50;
        if (p === 'lab')       { S.candleX = 20; S.screenX = 65; }
        if (p === 'camera')    { S.candleX = 15; S.screenX = 64; } // u=35, v=14
        if (p === 'projector') { S.candleX = 35; S.screenX = 80; } // u=15, v=30
        if (p === 'magnifier') { S.candleX = 44; S.screenX = 85; } // u=6, 虚像
        syncAll();
      });
    });

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>器材调节 <button class="btn small" id="btn-autofocus">🎯 一键对焦</button></h5>' +
        '<div class="ctrl-row"><span>焦距 f</span><div class="slider-wrap"><input id="sl-f" type="range" min="5" max="20" step="1"><output id="out-f"></output></div></div>' +
        '<div class="ctrl-row"><span>蜡烛位置</span><div class="slider-wrap"><input id="sl-candle" type="range" min="0" max="47" step="0.5"><output id="out-candle"></output></div></div>' +
        '<div class="ctrl-row"><span>透镜位置</span><div class="slider-wrap"><input id="sl-lens" type="range" min="30" max="70" step="1"><output id="out-lens"></output></div></div>' +
        '<div class="ctrl-row"><span>光屏位置</span><div class="slider-wrap"><input id="sl-screen" type="range" min="54" max="100" step="0.5"><output id="out-screen"></output></div></div>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>课堂演示开关</h5>' +
        '<label class="toggle"><span>显示三条特殊光线（光路图）</span><input type="checkbox" id="chk-rays" checked></label>' +
        '<label class="toggle"><span>显示 F / 2F 焦点标尺</span><input type="checkbox" id="chk-marks" checked></label>' +
        '<label class="toggle"><span>🧱 遮住凸透镜上半部分（踩坑实验）</span><input type="checkbox" id="chk-cover"></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>检查与成像结果</h5>' +
        '<div class="check-list" id="lens-checks"></div>' +
        '<div class="result-box" id="lens-result"></div>' +
        '<button class="btn primary block" id="btn-record" style="margin-top:10px;">📝 记录这组数据</button>' +
      '</div>';

    var slF = ctx.sideLabEl.querySelector('#sl-f');
    var slC = ctx.sideLabEl.querySelector('#sl-candle');
    var slL = ctx.sideLabEl.querySelector('#sl-lens');
    var slS = ctx.sideLabEl.querySelector('#sl-screen');
    var outF = ctx.sideLabEl.querySelector('#out-f');
    var outC = ctx.sideLabEl.querySelector('#out-candle');
    var outL = ctx.sideLabEl.querySelector('#out-lens');
    var outS = ctx.sideLabEl.querySelector('#out-screen');

    slF.addEventListener('input', function () { S.f = +slF.value; S.preset = 'lab'; syncAll(); });
    slC.addEventListener('input', function () { S.candleX = Math.min(+slC.value, S.lensX - 3); S.preset = 'lab'; syncAll(); });
    slL.addEventListener('input', function () {
      S.lensX = +slL.value;
      if (S.candleX > S.lensX - 3) S.candleX = S.lensX - 3;
      if (S.screenX < S.lensX + 4) S.screenX = S.lensX + 4;
      S.preset = 'lab'; syncAll();
    });
    slS.addEventListener('input', function () { S.screenX = Math.max(+slS.value, S.lensX + 4); S.preset = 'lab'; syncAll(); });

    ctx.sideLabEl.querySelector('#chk-rays').addEventListener('change', function (e) { S.showRays = e.target.checked; syncAll(); });
    ctx.sideLabEl.querySelector('#chk-marks').addEventListener('change', function (e) { S.showMarks = e.target.checked; syncAll(); });
    ctx.sideLabEl.querySelector('#chk-cover').addEventListener('change', function (e) { S.halfCover = e.target.checked; syncAll(); });

    ctx.sideLabEl.querySelector('#btn-autofocus').addEventListener('click', function () {
      var phy = calcPhysics();
      if (!phy.isReal) { ctx.toast('当前成虚像或不成像，光屏无法承接清晰像'); return; }
      var targetX = S.lensX + phy.vIdeal;
      if (targetX > 100) {
        ctx.toast('理论像距 v = ' + phy.vIdeal.toFixed(1) + ' cm，超出 100 cm 光具座范围，可把透镜左移或减小焦距');
        S.screenX = 100;
      } else {
        S.screenX = Math.round(targetX * 2) / 2;
        ctx.toast('已自动对焦：v = ' + phy.vIdeal.toFixed(1) + ' cm');
      }
      syncAll();
    });

    ctx.sideLabEl.querySelector('#btn-record').addEventListener('click', function () {
      var phy = calcPhysics();
      records.push({
        f: S.f,
        u: phy.u.toFixed(1),
        v: phy.isReal ? (phy.sharp ? phy.sDist.toFixed(1) : phy.vIdeal.toFixed(1) + '*') : '虚像/无',
        type: phy.type,
        app: phy.app
      });
      renderDataTab();
      ctx.toast('已记录第 ' + records.length + ' 组数据（点击顶部「数据」查看）');
    });

    function renderDataTab() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.f + '</td><td>' + r.u + '</td><td>' + r.v + '</td><td>' + esc(r.type) + '</td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:18px;">还没有记录数据，在「实验台」调好清晰像后点“记录这组数据”。</td></tr>';

      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">实验数据记录表（单位：cm）</strong>' +
          (records.length ? '<button class="btn small" id="btn-clear-data">清空</button>' : '') +
        '</div>' +
        '<table class="data-table">' +
          '<thead><tr><th>次</th><th>f</th><th>物距 u</th><th>像距 v</th><th>像的性质</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
        '<div class="panel-sec" style="margin-top:12px;">' +
          '<h5>📋 规律速查表（沪科版 4.5）</h5>' +
          '<table class="data-table">' +
            '<thead><tr><th>物距 u</th><th>像距 v</th><th>像的性质</th><th>应用</th></tr></thead>' +
            '<tbody>' +
              '<tr><td>u &gt; 2f</td><td>f &lt; v &lt; 2f</td><td>倒立缩小实像</td><td>照相机</td></tr>' +
              '<tr><td>u = 2f</td><td>v = 2f</td><td>倒立等大实像</td><td>测焦距</td></tr>' +
              '<tr><td>f &lt; u &lt; 2f</td><td>v &gt; 2f</td><td>倒立放大实像</td><td>投影仪</td></tr>' +
              '<tr><td>u = f</td><td>—</td><td>不成像</td><td>平行光</td></tr>' +
              '<tr><td>u &lt; f</td><td>同侧虚像</td><td>正立放大虚像</td><td>放大镜</td></tr>' +
            '</tbody>' +
          '</table>' +
        '</div>';

      var clr = ctx.sideDataEl.querySelector('#btn-clear-data');
      if (clr) clr.addEventListener('click', function () { records = []; renderDataTab(); });
    }

    function syncAll() {
      var phy = calcPhysics();

      // 1) 更新 3D 位置
      candleGroup.position.x = S.candleX - 50;
      lensGroup.position.x   = S.lensX - 50;
      screenGroup.position.x = S.screenX - 50;
      coverCard.visible = S.halfCover;

      // 焦点标尺位置
      marksGroup.visible = S.showMarks;
      markLF.position.x  = S.lensX - S.f - 50;
      markL2F.position.x = S.lensX - 2 * S.f - 50;
      markRF.position.x  = S.lensX + S.f - 50;
      markR2F.position.x = S.lensX + 2 * S.f - 50;

      // 边界外隐藏标记
      function placeMark(m, lab, cm) {
        var vis = S.showMarks && cm >= 0 && cm <= 100;
        m.visible = vis;
        lab.show(vis);
      }
      placeMark(markLF, labLF, S.lensX - S.f);
      placeMark(markL2F, labL2F, S.lensX - 2 * S.f);
      placeMark(markRF, labRF, S.lensX + S.f);
      placeMark(markR2F, labR2F, S.lensX + 2 * S.f);

      // 虚像 3D 模型
      if (phy.isVirtual) {
        virtualGroup.visible = true;
        virtualGroup.position.x = S.lensX + phy.vIdeal - 50;
        var sc = Math.min(2.8, phy.mag);
        virtualGroup.scale.set(sc, sc, sc);
      } else {
        virtualGroup.visible = false;
      }

      // 光路与投影纹理
      rebuildRays(phy);
      drawFlameProjection(screenTex.ctx, 256, 256, phy, false);
      screenTex.needsUpdate = true;
      drawFlameProjection(insetCtx, insetCanvas.width, insetCanvas.height, phy, true);
      ctx.setInsetSub(phy.isVirtual ? '虚像视角' : (phy.sharp ? '最清晰' : '离焦'));

      // 3D 标签文字
      labCandle.set('蜡烛 ' + S.candleX.toFixed(1) + ' cm');
      labLens.set('凸透镜 ' + S.lensX.toFixed(0) + ' cm (f=' + S.f + ')');
      labScreen.set('光屏 ' + S.screenX.toFixed(1) + ' cm');

      // 顶栏实时读数
      ctx.setReadouts([
        { label: '焦距 f', value: S.f + ' cm' },
        { label: '物距 u', value: phy.u.toFixed(1) + ' cm' },
        { label: '屏距 v', value: phy.sDist.toFixed(1) + ' cm' }
      ]);

      // 滑块同步
      slF.value = S.f; outF.textContent = S.f + ' cm';
      slC.max = S.lensX - 3; slC.value = S.candleX; outC.textContent = S.candleX.toFixed(1) + ' cm';
      slL.value = S.lensX; outL.textContent = S.lensX.toFixed(0) + ' cm';
      slS.min = S.lensX + 4; slS.value = S.screenX; outS.textContent = S.screenX.toFixed(1) + ' cm';

      // 情境按钮高亮
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('active', b.dataset.p === S.preset);
      });

      // 检查与结果
      var checks = [
        '<div class="check ok">✓ 烛焰、凸透镜、光屏中心在同一高度</div>'
      ];
      if (phy.isReal) {
        if (phy.sharp) {
          checks.push('<div class="check ok">✓ 对焦清晰，可以记录数据</div>');
        } else if (!phy.inRange) {
          checks.push('<div class="check bad">⚠ 理论像距 v = ' + phy.vIdeal.toFixed(1) + ' cm 超出光具座范围</div>');
        } else {
          var dir = phy.sDist < phy.vIdeal ? '向右' : '向左';
          checks.push('<div class="check info">↔ 光屏上的像较模糊，试试把光屏' + dir + '移动（目标约 ' + (S.lensX + phy.vIdeal).toFixed(1) + ' cm）</div>');
        }
      } else if (phy.isVirtual) {
        checks.push('<div class="check info">👁 u &lt; f 成虚像，光屏无清晰像，请从右侧透过透镜观察</div>');
      } else {
        checks.push('<div class="check info">☀ u = f 折射光线平行射出，不成像</div>');
      }
      if (S.halfCover) {
        checks.push('<div class="check ok">🧱 已遮住上半透镜：像仍完整，亮度减半！</div>');
      }
      ctx.sideLabEl.querySelector('#lens-checks').innerHTML = checks.join('');

      ctx.sideLabEl.querySelector('#lens-result').innerHTML =
        '<div>成像规律：<b>' + esc(phy.type) + '</b></div>' +
        '<div>物距关系：' + (phy.u > 2 * S.f + 0.4 ? 'u &gt; 2f' : Math.abs(phy.u - 2 * S.f) <= 0.4 ? 'u = 2f' : phy.u > S.f + 0.25 ? 'f &lt; u &lt; 2f' : Math.abs(phy.u - S.f) <= 0.25 ? 'u = f' : 'u &lt; f') +
        (phy.isReal ? ' · 理论像距 v = ' + phy.vIdeal.toFixed(1) + ' cm' : '') + '</div>' +
        '<div>生活应用：<b>' + esc(phy.app) + '</b></div>';
    }

    renderDataTab();
    syncAll();

    return {
      reset: function () {
        S.f = 10; S.candleX = 20; S.lensX = 50; S.screenX = 65;
        S.showRays = true; S.showMarks = true; S.halfCover = false; S.preset = 'lab';
        ctx.sideLabEl.querySelector('#chk-rays').checked = true;
        ctx.sideLabEl.querySelector('#chk-marks').checked = true;
        ctx.sideLabEl.querySelector('#chk-cover').checked = false;
        syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
