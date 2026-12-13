/* =========================================================
   22 个课标学生必做实验（9 个测量类 + 12 个探究类，
   其中“串、并联电路的电流、电压特点”拆成两页，共 22 页）
   status: 'ready'   已上线（有 3D 互动页）
           'planned' 建设中（先占位，逐个嵌入）
   module: 对应 js/experiments/ 下注册的实验模块 id
   ========================================================= */
PHYS.experiments = [
  { no: 1,  id: 'length-time',   type: '测量', domain: 'motion', chapter: 'c2',  section: '2.2', icon: '📏', title: '测长度和时间',     full: '用刻度尺测量长度，用表测量时间', desc: '认识分度值与量程，读数估读到分度值下一位；停表读数。', status: 'ready', module: 'length-time' },
  { no: 2,  id: 'avg-speed',     type: '测量', domain: 'motion', chapter: 'c2',  section: '2.4', icon: '🛷', title: '测平均速度',       full: '测量物体运动的速度',            desc: '小车沿斜面下滑，分段测路程与时间，比较前半程和全程的平均速度。', status: 'ready', module: 'avg-speed' },
  { no: 3,  id: 'thermometer',   type: '测量', domain: 'heat',   chapter: 'c12', section: '12.1', icon: '🌡️', title: '温度计测温',     full: '用常见温度计测量温度',          desc: '玻璃泡浸没、不碰杯底杯壁，示数稳定后视线与液柱上表面相平读数。', status: 'ready', module: 'thermometer' },
  { no: 4,  id: 'boiling',       type: '探究', domain: 'heat',   chapter: 'c12', section: '12.3', icon: '♨️', title: '水的沸腾',         full: '探究水在沸腾前后温度变化的特点', desc: '每隔 0.5 min 记录一次水温，画温度—时间图像，找出沸腾前后的特点。', status: 'ready', module: 'boiling' },
  { no: 5,  id: 'reflection',    type: '探究', domain: 'optics', chapter: 'c4',  section: '4.1', icon: '🔦', title: '光的反射',         full: '探究光的反射定律',              desc: '改变入射角，测反射角；折转纸板验证三线共面。', status: 'ready', module: 'reflection' },
  { no: 6,  id: 'plane-mirror',  type: '探究', domain: 'optics', chapter: 'c4',  section: '4.2', icon: '🪞', title: '平面镜成像',       full: '探究平面镜成像的特点',          desc: '用玻璃板代替平面镜，两支相同的蜡烛比较像与物的大小和位置关系。', status: 'ready', module: 'plane-mirror' },
  { no: 7,  id: 'convex-lens',   type: '探究', domain: 'optics', chapter: 'c4',  section: '4.5', icon: '🕯️', title: '凸透镜成像',       full: '探究凸透镜成像的规律',          desc: '移动蜡烛和光屏，观察像的倒正、大小、虚实；生活情境：照相机、投影仪、放大镜。', status: 'ready', module: 'convex-lens' },
  { no: 8,  id: 'balance',       type: '测量', domain: 'mech',   chapter: 'c5',  section: '5.2', icon: '⚖️', title: '天平测质量',       full: '用天平测量物体的质量',          desc: '放平、游码归零、调平衡螺母；左物右码，读数 = 砝码 + 游码。', status: 'ready', module: 'balance' },
  { no: 9,  id: 'density',       type: '测量', domain: 'mech',   chapter: 'c5',  section: '5.3', icon: '🧪', title: '测量密度',         full: '测量固体和液体的密度',          desc: '天平 + 量筒，排水法测体积；液体密度测量的顺序与误差分析。', status: 'ready', module: 'density' },
  { no: 10, id: 'spring-scale',  type: '测量', domain: 'mech',   chapter: 'c6',  section: '6.3', icon: '🧷', title: '弹簧测力计',       full: '练习使用弹簧测力计',            desc: '观察量程和分度值、调零，拉力方向与弹簧轴线一致。', status: 'ready', module: 'spring-scale' },
  { no: 11, id: 'friction',      type: '探究', domain: 'mech',   chapter: 'c6',  section: '6.5', icon: '🧱', title: '滑动摩擦力',       full: '探究影响滑动摩擦力大小的因素',  desc: '水平匀速拉动木块，改变压力和接触面粗糙程度，控制变量比较。', status: 'ready', module: 'friction' },
  { no: 12, id: 'liquid-pressure', type: '探究', domain: 'mech', chapter: 'c8',  section: '8.2', icon: '💧', title: '液体压强',         full: '探究液体压强与哪些因素有关',    desc: '压强计 U 形管液面高度差反映压强；改变深度、方向、液体密度。', status: 'ready', module: 'liquid-pressure' },
  { no: 13, id: 'buoyancy',      type: '探究', domain: 'mech',   chapter: 'c9',  section: '9.1–9.2', icon: '🚢', title: '浮力大小',   full: '探究浮力大小与哪些因素有关',    desc: '称重法测浮力，改变浸入体积、深度、液体密度；生活情境：轮船装货、潜水艇。', status: 'ready', module: 'buoyancy' },
  { no: 14, id: 'lever',         type: '探究', domain: 'mech',   chapter: 'c10', section: '10.1', icon: '🏗️', title: '杠杆平衡',     full: '探究杠杆的平衡条件',            desc: '调节杠杆在水平位置平衡，改变钩码数量和位置，多次实验找规律。', status: 'ready', module: 'lever' },
  { no: 15, id: 'ammeter',       type: '测量', domain: 'elec',   chapter: 'c14', section: '14.4', icon: '🅰️', title: '电流表测电流',   full: '用电流表测量电流',              desc: '串联接入、正进负出、试触选量程，读数看清分度值。', status: 'ready', module: 'ammeter' },
  { no: 16, id: 'series-current', type: '探究', domain: 'elec',  chapter: 'c14', section: '14.4', icon: '💡', title: '串并联电流',     full: '探究串联电路和并联电路中电流的特点', desc: '测 A、B、C 三点电流，换不同规格灯泡多次实验。', status: 'ready', module: 'series-current' },
  { no: 17, id: 'voltmeter',     type: '测量', domain: 'elec',   chapter: 'c14', section: '14.5', icon: '🔋', title: '电压表测电压',   full: '用电压表测量电压',              desc: '并联接入、正进负出、选择合适量程。', status: 'ready', module: 'voltmeter' },
  { no: 18, id: 'series-voltage', type: '探究', domain: 'elec',  chapter: 'c14', section: '14.5', icon: '🔌', title: '串并联电压',     full: '探究串联电路和并联电路中电压的特点', desc: '测各用电器两端电压与总电压，换灯泡规格多次实验。', status: 'ready', module: 'series-voltage' },
  { no: 19, id: 'ohm',           type: '探究', domain: 'elec',   chapter: 'c15', section: '15.2', icon: '📈', title: '欧姆定律',       full: '探究电流与电压、电阻的关系',    desc: '控制变量：保持 R 不变改变 U；保持 U 不变更换 R，滑动变阻器的作用。', status: 'ready', module: 'ohm' },
  { no: 20, id: 'voltammetry',   type: '测量', domain: 'elec',   chapter: 'c15', section: '15.3', icon: '🔬', title: '伏安法测电阻',   full: '用电流表和电压表测量电阻',      desc: '多次测量求平均值；小灯泡电阻随温度变化。', status: 'ready', module: 'voltammetry' },
  { no: 21, id: 'power-wiring',  type: '实操', domain: 'elec',   chapter: 'c16', section: '16.3', icon: '🧵', title: '测电功率(自由连线)', full: '测量小灯泡的电功率（3D 实物自由连线）', desc: '6 件 3D 器材就位，亲手点击接线柱连线；实时检测短路、反偏、变阻器同上/同下，含中考改错线关卡！', status: 'ready', module: 'power-wiring' },
  { no: 22, id: 'solenoid',      type: '探究', domain: 'mag',    chapter: 'c17', section: '17.2', icon: '🧲', title: '螺线管磁场',     full: '探究通电螺线管外部磁场的方向',  desc: '小磁针显示磁场方向，改变电流方向观察变化，总结安培定则。', status: 'ready', module: 'solenoid' },
  { no: 23, id: 'induction',     type: '探究', domain: 'mag',    chapter: 'c18', section: '18.2', icon: '⚡', title: '感应电流',       full: '探究导体在磁场中运动时产生感应电流的条件', desc: '导体棒沿不同方向运动，观察灵敏电流计指针是否偏转。', status: 'ready', module: 'induction' }
];

PHYS.expById = function (id) { return PHYS.experiments.find(function (e) { return e.id === id; }); };
PHYS.expsOfChapter = function (cid) { return PHYS.experiments.filter(function (e) { return e.chapter === cid; }); };

/* 实验模块注册表：js/experiments/*.js 调用 PHYS.registerExperiment(...) */
PHYS.modules = {};
PHYS.registerExperiment = function (id, def) { PHYS.modules[id] = def; };
