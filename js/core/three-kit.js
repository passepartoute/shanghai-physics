/* =========================================================
   three-kit：所有 3D 实验共用的小工具
   - createStage(el, opts)：场景 / 相机 / 渲染器 / 旋转缩放 / 拖拽 / 3D 标签
   - makeCanvasTexture(w, h, draw)：用 2D canvas 画贴图（刻度尺、表盘等）
   不依赖 OrbitControls 等扩展文件，双击 index.html 即可离线运行。
   ========================================================= */
PHYS.three = (function () {
  var T = window.THREE;

  function createStage(container, opts) {
    opts = opts || {};
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(opts.fov || 38, 1, 0.5, 4000);
    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding;
    container.appendChild(renderer.domElement);

    var labelLayer = document.createElement('div');
    labelLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;';
    container.appendChild(labelLayer);

    /* ---------- 视角（球坐标轨道） ---------- */
    var view = {
      target: (opts.target || new T.Vector3(0, 0, 0)).clone(),
      dist: opts.distance || 100,
      theta: opts.theta != null ? opts.theta : 0,     // 水平角（绕 y 轴）
      phi: opts.phi != null ? opts.phi : 1.2,         // 与 +y 的夹角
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
    var draggables = [];   // {obj, opts}
    var drag = null;       // 当前拖拽
    var orbit = null;      // 当前旋转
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

    /* ---------- 3D 标签（HTML 覆盖层） ---------- */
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
      labels.forEach(function (l) {
        if (!l.visible) return;
        var p = l.getPos();
        if (p.isObject3D) p = p.getWorldPosition(tmpV);
        tmpV.copy(p).project(camera);
        if (tmpV.z > 1) { l.el.style.display = 'none'; return; }
        l.el.style.display = '';
        l.el.style.transform = 'translate(' + ((tmpV.x + 1) / 2 * w) + 'px,' + ((1 - tmpV.y) / 2 * hgt) + 'px) translate(-50%, -100%)';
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

    function addDefaultLights() {
      scene.add(new T.HemisphereLight(0xffffff, 0xdfe6f0, 0.75));
      var sun = new T.DirectionalLight(0xffffff, 0.75);
      sun.position.set(40, 90, 60);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      var s = 90;
      sun.shadow.camera.left = -s; sun.shadow.camera.right = s; sun.shadow.camera.top = s; sun.shadow.camera.bottom = -s;
      sun.shadow.camera.far = 400;
      sun.shadow.bias = -0.0005;
      scene.add(sun);
      return sun;
    }

    function dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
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

  /* 圆角立方体（简化：普通 Box + 柔和材质） */
  function box(w, h, d, color, extra) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.6, metalness: 0.05 }, extra || {})));
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function cyl(rt, rb, h, color, extra, seg) {
    var m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 32), new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.5, metalness: 0.1 }, extra || {})));
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  return { createStage: createStage, makeCanvasTexture: makeCanvasTexture, box: box, cyl: cyl };
})();
