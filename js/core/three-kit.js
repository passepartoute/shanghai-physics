/* =========================================================
   three-kit：所有 3D 实验共用的精密舞台底座（风格 C · 深空光学精密台）
   - createStage(el, opts)：场景 / 相机 / ACESFilmic 棚拍渲染 / 轨道控制 / 拖拽 / 智能防遮挡 3D 标签
   - makeRoundedSlab / makeOpticalBoard / makePlinth：倒角圆角精密底座与 M6 光学面包板
   - makeCanvasTexture(w, h, draw)：高清晰 2D canvas 程序化贴图
   ========================================================= */
PHYS.three = (function () {
  var T = window.THREE;

  /* ---------- 共享程序化 M6 光学面包板贴图（缓存复用，节省内存） ---------- */
  var cachedBreadboardTex = null;
  function getBreadboardTexture() {
    if (cachedBreadboardTex) return cachedBreadboardTex;
    cachedBreadboardTex = makeCanvasTexture(1024, 640, function (c, w, h) {
      var g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#263347');
      g.addColorStop(1, '#192231');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);

      // 精密 M6 螺孔矩阵
      for (var x = 40; x <= w - 40; x += 32) {
        for (var y = 40; y <= h - 40; y += 32) {
          c.fillStyle = '#0b1019';
          c.beginPath(); c.arc(x, y, 4.0, 0, Math.PI * 2); c.fill();
          c.strokeStyle = 'rgba(148,163,184,0.26)';
          c.lineWidth = 1;
          c.beginPath(); c.arc(x, y, 5.2, 0, Math.PI * 2); c.stroke();
        }
      }

      // 激光蚀刻青色精密边框与刻度线
      c.strokeStyle = 'rgba(56,189,248,0.42)';
      c.lineWidth = 2;
      c.strokeRect(18, 18, w - 36, h - 36);
      c.strokeStyle = 'rgba(56,189,248,0.16)';
      c.lineWidth = 1;
      c.strokeRect(26, 26, w - 52, h - 52);
    });
    return cachedBreadboardTex;
  }

  /* ---------- 倒角圆角平板（ExtrudeGeometry） ---------- */
  function makeRoundedSlab(w, h, d, r, bevel, mat) {
    var rad = Math.min(r || 0.8, w / 2 - 0.1, d / 2 - 0.1);
    var hw = w / 2 - rad, hd = d / 2 - rad;
    var sh = new T.Shape();
    sh.moveTo(-hw, -d / 2);
    sh.lineTo(hw, -d / 2);
    sh.quadraticCurveTo(w / 2, -d / 2, w / 2, -hd);
    sh.lineTo(w / 2, hd);
    sh.quadraticCurveTo(w / 2, d / 2, hw, d / 2);
    sh.lineTo(-hw, d / 2);
    sh.quadraticCurveTo(-w / 2, d / 2, -w / 2, hd);
    sh.lineTo(-w / 2, -hd);
    sh.quadraticCurveTo(-w / 2, -d / 2, -hw, -d / 2);

    var b = Math.min(bevel != null ? bevel : 0.16, h * 0.35);
    var geo = new T.ExtrudeGeometry(sh, {
      depth: Math.max(0.08, h - b * 2),
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 3
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, b, 0);
    var m = new T.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  /* ---------- 风格 C：深空精密光学面包板主实验台 ---------- */
  function makeOpticalBoard(w, d) {
    var g = new T.Group();
    var sideMat = new T.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.30 });
    var slab = makeRoundedSlab(w, 1.8, d, 1.8, 0.28, sideMat);
    slab.position.y = -1.8;
    g.add(slab);

    var topMat = new T.MeshStandardMaterial({ map: getBreadboardTexture(), roughness: 0.42, metalness: 0.22 });
    var top = new T.Mesh(new T.PlaneGeometry(w - 1.8, d - 1.8), topMat);
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.02;
    top.receiveShadow = true;
    g.add(top);

    // 四个防滑减震脚垫 + 四角六角定位螺钉
    var footMat = new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88 });
    var screwMat = new T.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 });
    var fx = w / 2 - 2.6, fz = d / 2 - 2.4;
    [[-fx, -fz], [fx, -fz], [-fx, fz], [fx, fz]].forEach(function (xy) {
      var foot = new T.Mesh(new T.CylinderGeometry(1.1, 1.35, 0.9, 18), footMat);
      foot.position.set(xy[0], -2.25, xy[1]);
      g.add(foot);
      var scr = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.14, 12), screwMat);
      scr.position.set(xy[0] * 0.96, 0.08, xy[1] * 0.94);
      g.add(scr);
    });
    return g;
  }

  /* ---------- 风格 C：机加工钛灰圆角器材仪座（带阳极色腰线 + 四角螺钉） ---------- */
  function makePlinth(w, h, d, accentHex) {
    var g = new T.Group();
    var baseMat = new T.MeshStandardMaterial({ color: 0x263244, metalness: 0.45, roughness: 0.36 });
    var base = makeRoundedSlab(w, h, d, 0.7, 0.14, baseMat);
    g.add(base);

    var trimMat = new T.MeshStandardMaterial({ color: accentHex || 0x38bdf8, metalness: 0.45, roughness: 0.28 });
    var trim = makeRoundedSlab(w + 0.18, 0.22, d + 0.18, 0.7, 0.05, trimMat);
    trim.position.y = 0.18;
    g.add(trim);

    var screwMat = new T.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.22 });
    var sx = Math.max(0.5, w / 2 - 0.65), sz = Math.max(0.5, d / 2 - 0.65);
    [[-sx, -sz], [sx, -sz], [-sx, sz], [sx, sz]].forEach(function (p) {
      var s = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.08, 10), screwMat);
      s.position.set(p[0], h + 0.04, p[1]);
      g.add(s);
    });
    return g;
  }

  function createStage(container, opts) {
    opts = opts || {};
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(opts.fov || 38, 1, 0.5, 4000);
    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    var labelLayer = document.createElement('div');
    labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3;';
    container.appendChild(labelLayer);

    /* ---------- 视角（球坐标轨道） ---------- */
    var view = {
      target: (opts.target || new T.Vector3(0, 0, 0)).clone(),
      dist: opts.distance || 100,
      theta: opts.theta != null ? opts.theta : 0,
      phi: opts.phi != null ? opts.phi : 1.2,
      minDist: opts.minDist || 20, maxDist: opts.maxDist || 400,
      minPhi: 0.15, maxPhi: 1.52
    };
    var home = { theta: view.theta, phi: view.phi, dist: view.dist, target: view.target.clone() };
    var anim = null;

    function applyView() {
      var s = Math.sin(view.phi);
      camera.position.set(
        view.target.x + view.dist * s * Math.sin(view.theta),
        view.target.y + view.dist * Math.cos(view.phi),
        view.target.z + view.dist * s * Math.cos(view.theta)
      );
      camera.lookAt(view.target);
    }
    function setView(v, animate) {
      var to = {
        theta: v.theta != null ? v.theta : view.theta,
        phi: v.phi != null ? v.phi : view.phi,
        dist: v.dist != null ? v.dist : view.dist,
        target: v.target ? v.target.clone() : view.target.clone()
      };
      if (!animate) { view.theta = to.theta; view.phi = to.phi; view.dist = to.dist; view.target.copy(to.target); applyView(); return; }
      anim = { from: { theta: view.theta, phi: view.phi, dist: view.dist, target: view.target.clone() }, to: to, t: 0 };
    }
    function resetView() { setView(home, true); }
    applyView();

    /* ---------- 尺寸 ---------- */
    function resize() {
      var w = container.clientWidth || 1, hgt = container.clientHeight || 1;
      renderer.setSize(w, hgt, false);
      renderer.domElement.style.width = w + 'px';
      renderer.domElement.style.height = hgt + 'px';
      camera.aspect = w / hgt;
      camera.updateProjectionMatrix();
    }
    var ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    /* ---------- 拖拽 & 旋转 ---------- */
    var raycaster = new T.Raycaster();
    var pointer = new T.Vector2();
    var draggables = [];
    var drag = null;
    var orbit = null;
    var el = renderer.domElement;

    function setPointer(e) {
      var r = el.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
    }
    function hitDraggable() {
      var objs = draggables.filter(function (d) { return d.obj.visible && (!d.opts.enabled || d.opts.enabled()); }).map(function (d) { return d.obj; });
      var hits = raycaster.intersectObjects(objs, true);
      if (!hits.length) return null;
      var o = hits[0].object;
      while (o) {
        var d = draggables.find(function (x) { return x.obj === o; });
        if (d) return { d: d, point: hits[0].point };
        o = o.parent;
      }
      return null;
    }
    function dragPlaneFor(point, d) {
      var n;
      if (d.opts.planeNormal) n = d.opts.planeNormal.clone();
      else {
        var dir = new T.Vector3(); camera.getWorldDirection(dir);
        n = Math.abs(dir.y) > 0.75 ? new T.Vector3(0, 1, 0) : new T.Vector3(0, 0, 1);
      }
      return new T.Plane().setFromNormalAndCoplanarPoint(n, point);
    }

    el.addEventListener('pointerdown', function (e) {
      setPointer(e);
      var hit = hitDraggable();
      el.setPointerCapture(e.pointerId);
      if (hit) {
        drag = { d: hit.d, plane: dragPlaneFor(hit.point, hit.d), start: hit.point.clone() };
        el.style.cursor = 'grabbing';
        hit.d.opts.onStart && hit.d.opts.onStart(hit.point);
      } else {
        orbit = { x: e.clientX, y: e.clientY, theta: view.theta, phi: view.phi, pan: e.button === 2 || e.shiftKey };
      }
    });
    el.addEventListener('pointermove', function (e) {
      setPointer(e);
      if (drag) {
        var p = new T.Vector3();
        if (raycaster.ray.intersectPlane(drag.plane, p)) drag.d.opts.onMove && drag.d.opts.onMove(p, drag.start);
        return;
      }
      if (orbit) {
        var dx = e.clientX - orbit.x, dy = e.clientY - orbit.y;
        if (orbit.pan) {
          var k = view.dist / el.clientHeight * 0.9;
          var right = new T.Vector3().setFromMatrixColumn(camera.matrix, 0);
          var up = new T.Vector3().setFromMatrixColumn(camera.matrix, 1);
          view.target.addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
          orbit.x = e.clientX; orbit.y = e.clientY;
        } else {
          view.theta = orbit.theta - dx * 0.006;
          view.phi = Math.max(view.minPhi, Math.min(view.maxPhi, orbit.phi - dy * 0.006));
        }
        anim = null;
        applyView();
        return;
      }
      el.style.cursor = hitDraggable() ? 'grab' : 'default';
    });
    function endPointer(e) {
      if (drag) { drag.d.opts.onEnd && drag.d.opts.onEnd(); el.style.cursor = 'grab'; }
      drag = null; orbit = null;
      try { el.releasePointerCapture(e.pointerId); } catch (err) { /* noop */ }
    }
    el.addEventListener('pointerup', endPointer);
    el.addEventListener('pointercancel', endPointer);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      view.dist = Math.max(view.minDist, Math.min(view.maxDist, view.dist * (1 + e.deltaY * 0.0012)));
      anim = null;
      applyView();
    }, { passive: false });

    function draggable(obj, dopts) {
      draggables.push({ obj: obj, opts: dopts || {} });
    }

    /* ---------- 3D 标签（自动避让右上角放大读数框 + 防互相重叠） ---------- */
    var labels = [];
    var tmpV = new T.Vector3();
    function addLabel(html, getPos, cls) {
      var div = document.createElement('div');
      div.className = 'label3d ' + (cls || '');
      div.innerHTML = html;
      labelLayer.appendChild(div);
      var lab = {
        el: div, getPos: getPos, visible: true,
        set: function (s) { if (div._h !== s) { div.innerHTML = s; div._h = s; } },
        show: function (v) { lab.visible = v; div.style.display = v ? '' : 'none'; }
      };
      labels.push(lab);
      return lab;
    }

    function updateLabels() {
      var w = el.clientWidth, hgt = el.clientHeight;
      if (!w || !hgt) return;

      // 获取右上角读数框（若显示）的相对避让区
      var insetBox = null;
      var insetEl = container.querySelector('.inset:not(.hidden)');
      if (insetEl) {
        var cr = container.getBoundingClientRect();
        var ir = insetEl.getBoundingClientRect();
        if (ir.width > 0 && ir.height > 0) {
          insetBox = {
            l: ir.left - cr.left - 10,
            t: ir.top - cr.top - 8,
            r: ir.right - cr.left + 8,
            b: ir.bottom - cr.top + 10
          };
        }
      }

      labels.forEach(function (l) {
        if (!l.visible) return;
        var p = l.getPos();
        if (p.isObject3D) p = p.getWorldPosition(tmpV);
        tmpV.copy(p).project(camera);
        if (tmpV.z > 1) { l.el.style.display = 'none'; return; }
        l.el.style.display = '';

        var lw = l.el.offsetWidth || 84;
        var lh = l.el.offsetHeight || 24;
        var sx = (tmpV.x + 1) / 2 * w;
        var sy = (1 - tmpV.y) / 2 * hgt;

        // 限制在画布安全边界内
        sx = Math.max(lw / 2 + 8, Math.min(w - lw / 2 - 8, sx));
        sy = Math.max(lh + 8, Math.min(hgt - 8, sy));

        // 自动避让右上角读数放大窗（inset）：如果与读数框重叠，选择移动距离更小的左侧或下方
        if (insetBox) {
          var rl = sx - lw / 2, rr = sx + lw / 2, rt = sy - lh, rb = sy;
          var overlaps = !(rr < insetBox.l || rl > insetBox.r || rb < insetBox.t || rt > insetBox.b);
          if (overlaps) {
            var moveLeftX = insetBox.l - lw / 2 - 4;
            var moveDownY = insetBox.b + lh + 4;
            var dLeft = Math.abs(sx - moveLeftX);
            var dDown = Math.abs(sy - moveDownY);
            if (dLeft <= dDown && moveLeftX >= lw / 2 + 8) {
              sx = moveLeftX;
            } else if (moveDownY <= hgt - 8) {
              sy = moveDownY;
            } else if (moveLeftX >= lw / 2 + 8) {
              sx = moveLeftX;
            }
          }
        }

        l.el.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) translate(-50%, -100%)';
      });
    }

    /* ---------- 渲染循环 ---------- */
    var frameFns = [];
    var raf, last = performance.now(), alive = true;
    function loop(now) {
      if (!alive) return;
      var dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      if (anim) {
        anim.t = Math.min(1, anim.t + dt * 2.2);
        var k = 1 - Math.pow(1 - anim.t, 3);
        view.theta = anim.from.theta + (anim.to.theta - anim.from.theta) * k;
        view.phi = anim.from.phi + (anim.to.phi - anim.from.phi) * k;
        view.dist = anim.from.dist + (anim.to.dist - anim.from.dist) * k;
        view.target.lerpVectors(anim.from.target, anim.to.target, k);
        applyView();
        if (anim.t >= 1) anim = null;
      }
      for (var i = 0; i < frameFns.length; i++) frameFns[i](dt, now / 1000);
      renderer.render(scene, camera);
      updateLabels();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    /* ---------- 三点棚拍布光（适配风格 C 深空光学台） ---------- */
    function addDefaultLights() {
      scene.add(new T.HemisphereLight(0xe0f2fe, 0x1e293b, 0.85));
      var sun = new T.DirectionalLight(0xffffff, 0.96);
      sun.position.set(36, 84, 54);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      var s = 90;
      sun.shadow.camera.left = -s; sun.shadow.camera.right = s; sun.shadow.camera.top = s; sun.shadow.camera.bottom = -s;
      sun.shadow.camera.far = 400;
      sun.shadow.bias = -0.0005;
      scene.add(sun);
      var rim = new T.DirectionalLight(0x38bdf8, 0.45);
      rim.position.set(-48, 36, -42);
      scene.add(rim);
      return sun;
    }

    function dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach(function (m) {
          if (m.map && m.map !== cachedBreadboardTex) m.map.dispose();
          m.dispose();
        });
      });
      renderer.dispose();
      container.innerHTML = '';
    }

    return {
      THREE: T, scene: scene, camera: camera, renderer: renderer, el: el,
      onFrame: function (fn) { frameFns.push(fn); },
      setView: setView, resetView: resetView, view: view,
      draggable: draggable, addLabel: addLabel, addDefaultLights: addDefaultLights,
      dispose: dispose
    };
  }

  function makeCanvasTexture(w, h, draw) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    draw && draw(ctx, w, h);
    var tex = new T.CanvasTexture(c);
    tex.encoding = T.sRGBEncoding;
    tex.anisotropy = 8;
    tex.canvas = c; tex.ctx = ctx;
    return tex;
  }

  function box(w, h, d, color, extra) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.52, metalness: 0.12 }, extra || {})));
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function cyl(rt, rb, h, color, extra, seg) {
    var m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 32), new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.45, metalness: 0.18 }, extra || {})));
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  return {
    createStage: createStage,
    makeCanvasTexture: makeCanvasTexture,
    makeRoundedSlab: makeRoundedSlab,
    makeOpticalBoard: makeOpticalBoard,
    makePlinth: makePlinth,
    box: box,
    cyl: cyl
  };
})();
