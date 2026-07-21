/* ===========================
   FORGE · 种子数据
   基于乐刻 24h 健身房常见设施
   =========================== */

const FACILITIES = [
  { id:'cardio',    name:'有氧区', icon:'🏃', items:['跑步机','椭圆机','动感单车','划船机','台阶机'] },
  { id:'strength',  name:'力量区', icon:'🏋️', items:['杠铃区','哑铃区','深蹲架','卧推架','综合训练器','史密斯架'] },
  { id:'studio',    name:'操房',   icon:'🤸', items:['瑜伽垫','战绳','TRX悬挂','BOSU球','踏板','小哑铃'] },
  { id:'stretch',   name:'拉伸区', icon:'🧘', items:['泡沫轴','瑜伽垫','弹力带','筋膜枪','拉伸架'] },
  { id:'body',      name:'体测区', icon:'📊', items:['体测仪','血压计','皮脂钳','软尺'] },
];

/* ============ 3 阶段训练计划 ============
   阶段1 (W1-W12)  适应期：建立运动习惯，保护关节
   阶段2 (W13-W24) 进阶期：增加力量训练比重，提升代谢
   阶段3 (W25-W36) 巩固期：力量+HIIT，达到目标体重
   每周 5 训 + 2 休，36 周完成后循环
*/
const PHASES = [
  {
    id:'p1', name:'适应期', weeks:12, startWeek:1, endWeek:12,
    goal:'建立运动习惯，关节适应性强化，逐步降低体重 8-10kg',
    color:'orange',
    strategy:'以低冲击有氧为主 (60%) + 全身基础力量 (30%) + 拉伸恢复 (10%)；心率控制在 120-140 bpm；每周 4-5 次，单次 40-50 分钟。',
    dailyKcalTarget: 1900, proteinPerKg: 1.4,
  },
  {
    id:'p2', name:'进阶期', weeks:12, startWeek:13, endWeek:24,
    goal:'提升基础代谢，强化力量，体重再降 12-15kg',
    color:'accent',
    strategy:'力量训练为主 (50%) + 中等强度有氧 (35%) + 拉伸 (15%)；引入分化训练 (推/拉/腿)；每周 5-6 次，单次 60-70 分钟。',
    dailyKcalTarget: 1800, proteinPerKg: 1.6,
  },
  {
    id:'p3', name:'巩固期', weeks:12, startWeek:25, endWeek:36,
    goal:'达到目标体重 75kg，体型塑形，建立长期可持续方案',
    color:'blue',
    strategy:'力量 + HIIT + 心肺并重；每周 5-6 次，单次 60-80 分钟；引入循环训练与超级组；卡路里 1700-1800。',
    dailyKcalTarget: 1750, proteinPerKg: 1.8,
  },
];

/* 周训练模板：5 训 + 2 休，按阶段差异化 */
const WEEK_TEMPLATES = {
  p1: [
    { day:1, type:'cardio',   name:'低冲击有氧', duration:45, zone:'有氧区',   focus:'跑步机快走 + 椭圆机', exercises:['ex_treadmill_walk','ex_elliptical','ex_stretch_full'] },
    { day:2, type:'strength', name:'全身基础力量', duration:45, zone:'力量区', focus:'自重 + 轻负荷', exercises:['ex_goblet_squat','ex_pushup_knee','ex_band_row','ex_plank','ex_deadbug'] },
    { day:3, type:'cardio',   name:'动感单车课', duration:45, zone:'操房',     focus:'初阶团课', exercises:['ex_spin_bike','ex_stretch_hip'] },
    { day:4, type:'rest',     name:'主动恢复', duration:20, zone:'拉伸区',     focus:'泡沫轴 + 拉伸', exercises:['ex_foam_roll','ex_stretch_full'] },
    { day:5, type:'strength', name:'全身基础力量 B', duration:45, zone:'力量区', focus:'器械入门', exercises:['ex_leg_press','ex_chest_press_machine','ex_lat_pulldown','ex_plank'] },
    { day:6, type:'cardio',   name:'恒定心率有氧', duration:50, zone:'有氧区',  focus:'划船机 + 跑步机', exercises:['ex_rowing','ex_treadmill_walk','ex_stretch_hamstring'] },
    { day:7, type:'rest',     name:'完全休息', duration:0, zone:'—',          focus:'充足睡眠', exercises:[] },
  ],
  p2: [
    { day:1, type:'strength', name:'推日 (胸/肩/三头)', duration:65, zone:'力量区', focus:'杠铃哑铃组合', exercises:['ex_bench_press','ex_incline_db_press','ex_ohp','ex_lateral_raise','ex_tricep_pushdown'] },
    { day:2, type:'cardio',   name:'恒定心率有氧', duration:40, zone:'有氧区',   focus:'跑步机坡度走', exercises:['ex_treadmill_incline','ex_elliptical','ex_stretch_full'] },
    { day:3, type:'strength', name:'拉日 (背/二头)', duration:65, zone:'力量区', focus:'垂直水平拉', exercises:['ex_pullup_assist','ex_barbell_row','ex_lat_pulldown','ex_cable_row','ex_barbell_curl'] },
    { day:4, type:'cardio',   name:'动感单车团课', duration:50, zone:'操房',     focus:'中阶团课', exercises:['ex_spin_bike','ex_core_circuit'] },
    { day:5, type:'strength', name:'腿日 (股四/臀/腘绳)', duration:70, zone:'力量区', focus:'复合动作', exercises:['ex_back_squat','ex_rdl','ex_leg_press','ex_leg_curl','ex_calf_raise'] },
    { day:6, type:'cardio',   name:'划船机 + 跑步', duration:45, zone:'有氧区',  focus:'间歇 1:1', exercises:['ex_rowing','ex_treadmill_run','ex_stretch_hip'] },
    { day:7, type:'rest',     name:'拉伸恢复', duration:25, zone:'拉伸区',       focus:'泡沫轴 + 髋部', exercises:['ex_foam_roll','ex_stretch_hip','ex_stretch_hamstring'] },
  ],
  p3: [
    { day:1, type:'strength', name:'推日 (胸/肩/三头)', duration:75, zone:'力量区', focus:'大重量 + 超级组', exercises:['ex_bench_press','ex_incline_db_press','ex_ohp','ex_dips','ex_tricep_pushdown','ex_lateral_raise'] },
    { day:2, type:'cardio',   name:'HIIT 间歇', duration:30, zone:'有氧区',     focus:'战绳 + 跑步', exercises:['ex_battlerope','ex_treadmill_sprint','ex_burpee'] },
    { day:3, type:'strength', name:'拉日 (背/二头)', duration:75, zone:'力量区', focus:'负重引体 + 划船', exercises:['ex_pullup','ex_barbell_row','ex_lat_pulldown','ex_cable_row','ex_barbell_curl','ex_hammer_curl'] },
    { day:4, type:'cardio',   name:'动感单车 HIIT', duration:45, zone:'操房',    focus:'冲刺间歇', exercises:['ex_spin_bike','ex_core_circuit'] },
    { day:5, type:'strength', name:'腿日 + 核心', duration:80, zone:'力量区',   focus:'深蹲 + 硬拉', exercises:['ex_back_squat','ex_deadlift','ex_rdl','ex_bulgarian_split','ex_leg_curl','ex_hanging_leg_raise'] },
    { day:6, type:'cardio',   name:'长距离慢跑', duration:60, zone:'有氧区',    focus:'5-8km LSD', exercises:['ex_treadmill_run','ex_stretch_full'] },
    { day:7, type:'rest',     name:'拉伸恢复', duration:30, zone:'拉伸区',      focus:'全身筋膜放松', exercises:['ex_foam_roll','ex_stretch_full','ex_thoracic_rotate'] },
  ],
};

/* ============ 动作库（40+ 动作） ============ */
const EXERCISES = [
  /* 胸 */
  { id:'ex_bench_press',        name:'杠铃卧推',          muscle:'胸',  equipment:'杠铃',    difficulty:4, compound:true,
    steps:['仰卧于卧推架，双脚踩实地面，肩胛后缩下沉','双手握距略宽于肩，全握杠铃','取下杠铃，控制下放至胸骨下沿','胸部发力推起至原位，肘关节微屈不锁死'],
    tips:['肩胛始终保持收紧，避免耸肩','臀部不离开椅面，腰部可微拱','下放 2-3 秒，推起 1 秒'],
    errors:['手腕弯折：保持手腕中立','肩前耸：肩胛下沉后缩','杠铃弹胸：轻触即推'],
    regress:'哑铃卧推', progress:'上斜杠铃卧推' },
  { id:'ex_incline_db_press',   name:'上斜哑铃卧推',      muscle:'胸',  equipment:'哑铃',    difficulty:3, compound:true,
    steps:['调整椅背 30-45°，仰卧稳定','哑铃置于膝上，借腿蹬起至肩侧','控制下放至上胸外侧','推起时哑铃呈 V 形轨迹靠近'],
    tips:['角度不超过 45°，否则肩前束主导','肘部与躯干 45-60°','避免哑铃相互碰撞'],
    errors:['角度太大变肩推','肘部完全外展伤肩'],
    regress:'器械上斜推胸', progress:'上斜杠铃卧推' },
  { id:'ex_pushup_knee',        name:'跪姿俯卧撑',        muscle:'胸',  equipment:'自重',    difficulty:1, compound:true,
    steps:['双膝跪地，双手撑地略宽于肩','身体从膝到肩成直线','屈臂下放至胸近地','胸发力推起'],
    tips:['核心收紧，避免塌腰','下放 2 秒，推起 1 秒'],
    errors:['塌腰：核心收紧','只用手臂：胸发力想象推开地面'],
    regress:'推墙俯卧撑', progress:'标准俯卧撑' },
  { id:'ex_pushup',             name:'标准俯卧撑',        muscle:'胸',  equipment:'自重',    difficulty:2, compound:true,
    steps:['双手撑地略宽于肩，身体成一直线','收紧核心，肩胛稳定','屈臂下放至胸距地 5cm','推起回到原位'],
    tips:['肘部 45°，避免直角外展','全程核心收紧'],
    errors:['塌腰或撅臀','只下半程'],
    regress:'跪姿俯卧撑', progress:'钻石俯卧撑' },
  { id:'ex_dips',               name:'双杠臂屈伸',        muscle:'胸',  equipment:'自重',    difficulty:4, compound:true,
    steps:['双手握杠撑起，肩胛下沉','身体微前倾（练胸）或直立（练三头）','屈臂下放至上臂与地面平行','推起回原位'],
    tips:['前倾 30° 主导胸部','下沉至肩同高即可，避免过度拉伸'],
    errors:['下沉过深伤肩','耸肩'],
    regress:'辅助双杠臂屈伸', progress:'负重双杠臂屈伸' },
  { id:'ex_chest_press_machine',name:'器械推胸',          muscle:'胸',  equipment:'器械',    difficulty:1, compound:false,
    steps:['调整座椅高度，把手与胸线齐平','背靠实椅背，双脚踩实','双手对握把手，胸发力前推','回放 2 秒控制'],
    tips:['入门动作，安全可靠','肘部与肩同高'],
    errors:['推到底锁死肘关节','座椅过高/过低'],
    regress:'弹力带推胸', progress:'哑铃卧推' },

  /* 背 */
  { id:'ex_pullup',             name:'引体向上',          muscle:'背',  equipment:'自重',    difficulty:5, compound:true,
    steps:['双手宽握杠，悬挂稳定，肩胛下沉','背发力拉起，下巴过杠','控制下放至完全伸展','避免借力摆动'],
    tips:['想象用手肘下沉发力','避免蹬腿借力'],
    errors:['只拉半程','脖子前伸过杠'],
    regress:'辅助引体向上', progress:'负重引体向上' },
  { id:'ex_pullup_assist',      name:'辅助引体向上',      muscle:'背',  equipment:'器械',    difficulty:3, compound:true,
    steps:['调整辅助重量，跪于踏板','双手宽握，肩胛下沉','背发力拉起，下巴过杠','控制下放'],
    tips:['辅助重量越轻难度越大','循序渐进减重'],
    errors:['蹬腿借力','只用手臂'],
    regress:'高位下拉', progress:'标准引体向上' },
  { id:'ex_lat_pulldown',       name:'高位下拉',          muscle:'背',  equipment:'器械',    difficulty:2, compound:true,
    steps:['调整腿挡，双脚踩实','双手宽握杠，肩胛下沉','背发力拉至锁骨上沿','控制回放至完全伸展'],
    tips:['想象肘部下沉','身体微后倾 10°'],
    errors:['拉到胸前过低','用二头代偿'],
    regress:'弹力带下拉', progress:'颈后下拉（慎用）' },
  { id:'ex_barbell_row',        name:'杠铃划船',          muscle:'背',  equipment:'杠铃',    difficulty:4, compound:true,
    steps:['髋屈，上身前倾 45°，背部中立','双手略宽于肩握杠','背发力拉杠至下腹','控制下放回原位'],
    tips:['肘部贴近躯干','肩胛先收缩再拉'],
    errors:['腰部弯曲伤腰椎','用二头代偿'],
    regress:'哑铃划船', progress:'Pendlay 划船' },
  { id:'ex_cable_row',          name:'坐姿划船',          muscle:'背',  equipment:'器械',    difficulty:2, compound:true,
    steps:['坐于器械，双脚踩踏板，膝微屈','双手握把手，背挺直','肩胛收缩，拉把手至腹部','控制回放'],
    tips:['全程躯干稳定','肩胛先行'],
    errors:['躯干前后摇摆借力'],
    regress:'弹力带坐姿划船', progress:'单臂哑铃划船' },
  { id:'ex_band_row',           name:'弹力带划船',        muscle:'背',  equipment:'自重',    difficulty:1, compound:true,
    steps:['弹力带固定于前方等高点','双手握把手，肩胛下沉','拉把手至肋侧','慢回放'],
    tips:['适合居家或热身','感受背阔肌收缩'],
    errors:['只用二头','回放过快'],
    regress:'减小弹力带阻力', progress:'坐姿划船' },
  { id:'ex_deadlift',           name:'硬拉',              muscle:'背',  equipment:'杠铃',    difficulty:5, compound:true,
    steps:['双脚与髋同宽，杠铃贴胫骨','髋屈膝屈，双手正握杠铃','核心收紧，背挺直','脚跟蹬地站起，髋部前推'],
    tips:['杠铃全程贴腿','肩胛保持稳定，不耸肩'],
    errors:['腰部弯曲','杠铃离身体太远'],
    regress:'相扑硬拉', progress:'罗马尼亚硬拉' },
  { id:'ex_rdl',                name:'罗马尼亚硬拉',     muscle:'腿',  equipment:'杠铃',    difficulty:4, compound:true,
    steps:['双脚与髋同宽，杠铃置于大腿前','膝微屈，髋部后推','杠铃沿大腿下放至胫骨中段','臀部发力回原位'],
    tips:['全程感受腘绳肌拉伸','背部始终保持中立'],
    errors:['深蹲式硬拉','腰部弯曲'],
    regress:'哑铃罗马尼亚硬拉', progress:'直腿硬拉' },

  /* 腿 */
  { id:'ex_back_squat',         name:'杠铃深蹲',          muscle:'腿',  equipment:'杠铃',    difficulty:5, compound:true,
    steps:['杠铃置于斜方肌上沿，双手握距宽于肩','双脚与肩同宽，脚尖外展 15°','屈髋屈膝下蹲，大腿与地面平行','脚跟蹬地站起'],
    tips:['膝盖朝脚尖方向','保持背部中立','膝盖不内扣'],
    errors:['膝盖内扣','脚跟离地','腰部弯曲'],
    regress:'高脚杯深蹲', progress:'前蹲' },
  { id:'ex_goblet_squat',       name:'高脚杯深蹲',        muscle:'腿',  equipment:'哑铃',    difficulty:2, compound:true,
    steps:['双手捧哑铃于胸前','双脚与肩同宽','屈髋屈膝下蹲，肘部分开双腿','脚跟蹬地站起'],
    tips:['适合初学者建立深蹲模式','胸口挺起'],
    errors:['膝盖内扣','身体前倾过度'],
    regress:'箱式深蹲', progress:'杠铃深蹲' },
  { id:'ex_leg_press',          name:'腿举',              muscle:'腿',  equipment:'器械',    difficulty:2, compound:true,
    steps:['调整座椅，双脚与肩同宽踩踏板','脚尖微外展，膝盖对齐','屈膝下放至 90°','脚掌推起回原位'],
    tips:['膝盖不锁死','脚位高 = 臀主导；脚位低 = 股四主导'],
    errors:['下放过深伤腰','膝盖锁死'],
    regress:'减小重量', progress:'单腿腿举' },
  { id:'ex_bulgarian_split',    name:'保加利亚分腿蹲',   muscle:'腿',  equipment:'哑铃',    difficulty:3, compound:false,
    steps:['后脚置于长凳，前脚向前一步','双手持哑铃于体侧','前脚下蹲至后膝近地','前脚跟蹬地起身'],
    tips:['前脚远 = 臀主导；前脚近 = 股四主导','保持躯干直立'],
    errors:['前膝内扣','后腿借力'],
    regress:'自重保加利亚蹲', progress:'负重保加利亚蹲' },
  { id:'ex_leg_curl',           name:'腿弯举',            muscle:'腿',  equipment:'器械',    difficulty:2, compound:false,
    steps:['俯卧器械，腿后挡板贴小腿','腘绳肌发力屈膝','控制回放'],
    tips:['避免臀部抬起','顶峰收缩 1 秒'],
    errors:['用臀部代偿'],
    regress:'哑铃腿弯举', progress:'北欧腿弯举' },
  { id:'ex_leg_extension',      name:'腿屈伸',            muscle:'腿',  equipment:'器械',    difficulty:1, compound:false,
    steps:['调整器械，挡板贴小腿前侧','股四发力伸膝','控制回放'],
    tips:['避免快速弹震','顶峰收缩 1 秒'],
    errors:['腰部抬起'],
    regress:'减小重量', progress:'单腿腿屈伸' },
  { id:'ex_calf_raise',         name:'提踵',              muscle:'腿',  equipment:'自重',    difficulty:1, compound:false,
    steps:['前脚掌踩台阶，脚跟悬空','小腿发力提踵','控制下放至拉伸'],
    tips:['顶峰收缩 2 秒','全程感受小腿拉伸'],
    errors:['弹震式','只做半程'],
    regress:'坐姿提踵', progress:'负重提踵' },

  /* 肩 */
  { id:'ex_ohp',                name:'杠铃推举',          muscle:'肩',  equipment:'杠铃',    difficulty:4, compound:true,
    steps:['杠铃置于锁骨前，双手略宽于肩','核心收紧，臀部夹紧','推举至头顶，肘部微屈不锁死','控制下放至锁骨'],
    tips:['避免腰部过度反弓','肩胛下沉在上推末段上旋'],
    errors:['腰部反弓过度','推到顶耸肩'],
    regress:'哑铃推举', progress:'站姿推举' },
  { id:'ex_lateral_raise',      name:'哑铃侧平举',        muscle:'肩',  equipment:'哑铃',    difficulty:2, compound:false,
    steps:['双手持哑铃于体侧，肘微屈','肩发力抬至与肩同高','控制下放'],
    tips:['想象倒水动作（前臂微旋）','避免借力摆动'],
    errors:['超过肩高伤肩','用躯干甩起'],
    regress:'减小重量', progress:'绳索侧平举' },
  { id:'ex_front_raise',        name:'前平举',            muscle:'肩',  equipment:'哑铃',    difficulty:2, compound:false,
    steps:['双手持哑铃于体侧','前举至与肩同高','控制下放'],
    tips:['避免借力','肘部微屈'],
    errors:['超过肩高','甩动'],
    regress:'减小重量', progress:'杠铃前平举' },
  { id:'ex_face_pull',          name:'面拉',              muscle:'肩',  equipment:'器械',    difficulty:2, compound:false,
    steps:['绳索调至面部高度','双手握绳，拉向额头','外旋前臂，结尾呈双二头'],
    tips:['肩健康黄金动作','轻重量高次数'],
    errors:['拉得太低变成划船','重量过大'],
    regress:'弹力带面拉', progress:'加大重量' },

  /* 臂 */
  { id:'ex_barbell_curl',       name:'杠铃弯举',          muscle:'臂',  equipment:'杠铃',    difficulty:2, compound:false,
    steps:['双手与肩同宽反握杠铃','上臂贴体侧不动','二头发力弯举至胸前','控制下放'],
    tips:['肘部固定不前后移动','避免借力摆动'],
    errors:['腰部摆动借力','肘部前移'],
    regress:'哑铃弯举', progress:'EZ 杠弯举' },
  { id:'ex_hammer_curl',        name:'锤式弯举',          muscle:'臂',  equipment:'哑铃',    difficulty:2, compound:false,
    steps:['双手持哑铃，掌心相对（中立握）','上臂贴体侧','弯举至肩前','控制下放'],
    tips:['刺激肱肌和肱桡肌','避免身体借力'],
    errors:['肘部前后移动'],
    regress:'减小重量', progress:'绳索锤式弯举' },
  { id:'ex_tricep_pushdown',    name:'三头下压',          muscle:'臂',  equipment:'器械',    difficulty:1, compound:false,
    steps:['绳索高位，双手握把','上臂贴体侧不动','三头发力下压至伸直','控制回放'],
    tips:['避免肘部前后移动','顶峰收缩 1 秒'],
    errors:['肘部张开','用体重下压'],
    regress:'减小重量', progress:'绳索下压 + 末端外旋' },
  { id:'ex_skullcrusher',       name:'仰卧臂屈伸',        muscle:'臂',  equipment:'哑铃',    difficulty:3, compound:false,
    steps:['仰卧长凳，双手持哑铃于胸前','上臂垂直不动','屈肘下放至头侧','三头发力伸直'],
    tips:['上臂保持稳定','避免肘部外展'],
    errors:['肘部张开','下放过低伤肘'],
    regress:'减小重量', progress:'EZ 杠仰卧臂屈伸' },

  /* 核心 */
  { id:'ex_plank',              name:'平板支撑',          muscle:'核心', equipment:'自重',   difficulty:2, compound:false,
    steps:['前臂撑地，肘部正对肩','身体成一直线','核心收紧，臀部不塌不翘','保持呼吸均匀'],
    tips:['想象肚脐拉向脊柱','避免憋气'],
    errors:['塌腰伤腰','撅臀减少效果'],
    regress:'跪姿平板', progress:'侧平板' },
  { id:'ex_deadbug',            name:'死虫式',            muscle:'核心', equipment:'自重',   difficulty:1, compound:false,
    steps:['仰卧，双臂垂直，双腿屈 90°','对侧手脚缓慢伸展','下背始终贴地','回原位换另一侧'],
    tips:['核心训练黄金动作','下背贴地是关键'],
    errors:['下背拱起','伸展过快'],
    regress:'减小幅度', progress:'抗药球死虫' },
  { id:'ex_hanging_leg_raise',  name:'悬垂举腿',          muscle:'核心', equipment:'自重',   difficulty:4, compound:false,
    steps:['悬挂于单杠，肩胛下沉','核心发力抬腿至水平或更高','控制下放'],
    tips:['避免摆动借力','下腹主导'],
    errors:['摆动借力','腰部代偿'],
    regress:'仰卧举腿', progress:'负重悬垂举腿' },
  { id:'ex_russian_twist',      name:'俄罗斯转体',        muscle:'核心', equipment:'自重',   difficulty:2, compound:false,
    steps:['坐姿，双膝弯曲，脚跟轻触地或抬起','上身后倾 45°','双手相握左右转体触地'],
    tips:['感受腹斜肌发力','控制速度'],
    errors:['只动手臂','过快无控制'],
    regress:'脚跟着地', progress:'负重俄罗斯转体' },
  { id:'ex_core_circuit',       name:'核心循环',          muscle:'核心', equipment:'自重',   difficulty:3, compound:false,
    steps:['平板支撑 30s','侧平板每侧 20s','仰卧举腿 15 次','俄罗斯转体 20 次','循环 3 轮'],
    tips:['每个动作间休息 15s','保持核心始终收紧'],
    errors:['动作变形时立即停止'],
    regress:'减少时长', progress:'增加轮次' },

  /* 有氧 */
  { id:'ex_treadmill_walk',     name:'跑步机快走',        muscle:'有氧', equipment:'器械',   difficulty:1, compound:false,
    steps:['速度 5-6 km/h，坡度 1-3%','保持稳定心率 120-140 bpm','维持 30-45 分钟'],
    tips:['大体重人群首选','保持挺胸摆臂'],
    errors:['扶扶手（减少消耗）','步幅过大'],
    regress:'减速', progress:'增加坡度' },
  { id:'ex_treadmill_incline',  name:'跑步机坡度走',      muscle:'有氧', equipment:'器械',   difficulty:2, compound:false,
    steps:['速度 4.5-5.5 km/h','坡度 8-12%','维持 30-40 分钟'],
    tips:['臀部和大腿后侧主导','避免扶把手'],
    errors:['扶把手','步频过慢'],
    regress:'降低坡度', progress:'提高坡度或速度' },
  { id:'ex_treadmill_run',      name:'跑步机跑步',        muscle:'有氧', equipment:'器械',   difficulty:3, compound:false,
    steps:['速度 8-10 km/h','坡度 1%','维持 20-40 分钟'],
    tips:['前脚掌或全脚掌着地','保持 160+ 步频'],
    errors:['脚跟着地过重','步幅过大'],
    regress:'走跑结合', progress:'间歇跑' },
  { id:'ex_treadmill_sprint',   name:'跑步机冲刺',        muscle:'有氧', equipment:'器械',   difficulty:5, compound:false,
    steps:['冲刺 30s 速度 12-14 km/h','慢走 60s 恢复','重复 8-10 轮'],
    tips:['HIIT 高效燃脂','先做无氧热身'],
    errors:['未热身直接冲刺','冲刺次数过多'],
    regress:'减速', progress:'增加轮次' },
  { id:'ex_elliptical',         name:'椭圆机',            muscle:'有氧', equipment:'器械',   difficulty:1, compound:false,
    steps:['阻力 6-10','步频 130-150','维持 30-45 分钟'],
    tips:['低冲击首选','手臂配合摆动'],
    errors:['无阻力惯性骑行'],
    regress:'降低阻力', progress:'增加阻力' },
  { id:'ex_spin_bike',          name:'动感单车',          muscle:'有氧', equipment:'器械',   difficulty:3, compound:false,
    steps:['调节座椅高度（伸腿微屈）','阻力 5-10','坐姿/站姿交替骑行 30-45 分钟'],
    tips:['团课氛围强','注意节奏与阻力配合'],
    errors:['无阻力狂蹬','膝盖外展'],
    regress:'降低阻力', progress:'加入站姿冲刺' },
  { id:'ex_rowing',             name:'划船机',            muscle:'有氧', equipment:'器械',   difficulty:3, compound:true,
    steps:['腿-核心-手臂顺序：蹬腿、躯干后倾、拉把手','回放顺序相反：手臂-躯干-腿','维持 20-30 分钟'],
    tips:['全身有氧之王','动作顺序是关键'],
    errors:['只用手臂拉','背部弯曲'],
    regress:'降低阻力', progress:'间歇划船' },
  { id:'ex_battlerope',         name:'战绳',              muscle:'有氧', equipment:'器械',   difficulty:4, compound:false,
    steps:['双手握绳端，双脚与肩同宽','核心收紧，半蹲','双手交替甩绳 30s','休息 30s，重复 8-10 轮'],
    tips:['爆发性动作','保持半蹲'],
    errors:['只用手臂','腰部弯曲'],
    regress:'缩短时间', progress:'增加时长' },
  { id:'ex_burpee',             name:'波比跳',            muscle:'有氧', equipment:'自重',   difficulty:4, compound:true,
    steps:['站立→下蹲双手撑地','双脚后跳成平板→俯卧撑','双脚跳回→起身跳起'],
    tips:['全身燃脂黄金动作','节奏稳定'],
    errors:['俯卧撑塌腰','跳起缓冲不足'],
    regress:'去掉俯卧撑', progress:'增加次数' },

  /* 拉伸/恢复 */
  { id:'ex_stretch_full',       name:'全身拉伸',          muscle:'拉伸', equipment:'自重',   difficulty:1, compound:false,
    steps:['颈、肩、胸、背、髋、腿依次拉伸','每个部位 20-30s','保持深呼吸'],
    tips:['训练后必做','避免弹震'],
    errors:['拉伸到痛感','憋气'],
    regress:'减少时长', progress:'PNF 拉伸' },
  { id:'ex_stretch_hip',        name:'髋屈肌拉伸',        muscle:'拉伸', equipment:'自重',   difficulty:1, compound:false,
    steps:['弓步姿势，后膝着地','臀部收紧前推','感受髋屈肌拉伸 30s','换侧'],
    tips:['久坐人群必做','骨盆中立'],
    errors:['腰部前倾代偿'],
    regress:'减小幅度', progress:'增加时长' },
  { id:'ex_stretch_hamstring',  name:'腘绳肌拉伸',        muscle:'拉伸', equipment:'自重',   difficulty:1, compound:false,
    steps:['坐姿单腿伸直，另一腿屈膝','身体前倾，手触脚尖','保持 30s，换侧'],
    tips:['避免弹震','保持背部中立'],
    errors:['弯曲背部代偿'],
    regress:'减小幅度', progress:'增加时长' },
  { id:'ex_thoracic_rotate',    name:'胸椎旋转',          muscle:'拉伸', equipment:'自重',   difficulty:1, compound:false,
    steps:['侧卧，双膝并拢屈 90°','上侧手臂从胸前滑向背后','胸椎旋转，眼随手走','每侧 8-10 次'],
    tips:['改善胸椎灵活度','髋部保持稳定'],
    errors:['髋部翻转'],
    regress:'减小幅度', progress:'增加次数' },
  { id:'ex_foam_roll',          name:'泡沫轴放松',        muscle:'拉伸', equipment:'器械',   difficulty:1, compound:false,
    steps:['股四、IT 带、臀、背、小腿依次滚动','每个部位 60-90s','痛点停留深呼吸'],
    tips:['训练后或休息日做','放松筋膜'],
    errors:['滚过关节','速度过快'],
    regress:'减小压力', progress:'筋膜枪定点放松' },
];

/* ============ 食物库（60+ 食物） ============
   每 100g 数据；kcal, p (蛋白 g), c (碳水 g), f (脂肪 g)
*/
const FOODS = [
  /* 蛋白质 */
  { id:'f_chicken_breast', name:'鸡胸肉 (生)',     cat:'蛋白',  kcal:110, p:23, c:0,  f:1.9,  unit:'100g' },
  { id:'f_chicken_breast_cooked', name:'水煮鸡胸', cat:'蛋白',  kcal:165, p:31, c:0,  f:3.6,  unit:'100g' },
  { id:'f_egg',            name:'鸡蛋',           cat:'蛋白',  kcal:144, p:13, c:1.1,f:9.0,  unit:'1个(60g)' },
  { id:'f_egg_white',      name:'蛋白',           cat:'蛋白',  kcal:52,  p:11, c:0.7,f:0.2,  unit:'1个(35g)' },
  { id:'f_beef_lean',      name:'瘦牛肉',         cat:'蛋白',  kcal:175, p:26, c:0,  f:8,    unit:'100g' },
  { id:'f_pork_lean',      name:'瘦猪肉',         cat:'蛋白',  kcal:143, p:20, c:0,  f:6,    unit:'100g' },
  { id:'f_salmon',         name:'三文鱼',         cat:'蛋白',  kcal:208, p:20, c:0,  f:13,   unit:'100g' },
  { id:'f_tilapia',        name:'罗非鱼',         cat:'蛋白',  kcal:98,  p:18, c:0,  f:2,    unit:'100g' },
  { id:'f_shrimp',         name:'虾仁',           cat:'蛋白',  kcal:99,  p:24, c:0.2,f:0.3,  unit:'100g' },
  { id:'f_tuna_canned',    name:'金枪鱼罐头',     cat:'蛋白',  kcal:116, p:26, c:0,  f:1,    unit:'100g' },
  { id:'f_tofu',           name:'北豆腐',         cat:'蛋白',  kcal:98,  p:12, c:1.5,f:4.8,  unit:'100g' },
  { id:'f_milk',           name:'全脂牛奶',       cat:'蛋白',  kcal:65,  p:3.3,c:5,  f:3.6,  unit:'100ml' },
  { id:'f_milk_skim',      name:'脱脂牛奶',       cat:'蛋白',  kcal:34,  p:3.4,c:5,  f:0.1,  unit:'100ml' },
  { id:'f_yogurt_greek',   name:'希腊酸奶',       cat:'蛋白',  kcal:97,  p:9,  c:4,  f:5,    unit:'100g' },
  { id:'f_yogurt_plain',   name:'原味酸奶',       cat:'蛋白',  kcal:72,  p:2.5,c:9.3,f:2.7,  unit:'100g' },
  { id:'f_whey_protein',   name:'乳清蛋白粉',     cat:'蛋白',  kcal:400, p:80, c:8,  f:7,    unit:'100g' },
  { id:'f_turkey',         name:'火鸡胸',         cat:'蛋白',  kcal:135, p:30, c:0,  f:1,    unit:'100g' },
  { id:'f_duck',           name:'鸭肉 (去皮)',    cat:'蛋白',  kcal:240, p:24, c:0,  f:16,   unit:'100g' },

  /* 主食 */
  { id:'f_rice_white',     name:'白米饭',         cat:'主食',  kcal:130, p:2.7,c:28, f:0.3,  unit:'100g' },
  { id:'f_rice_brown',     name:'糙米饭',         cat:'主食',  kcal:112, p:2.6,c:23, f:0.9,  unit:'100g' },
  { id:'f_bread_ww',       name:'全麦面包',       cat:'主食',  kcal:247, p:13, c:41, f:3.4,  unit:'100g' },
  { id:'f_bread_white',    name:'白面包',         cat:'主食',  kcal:265, p:9,  c:49, f:3.2,  unit:'100g' },
  { id:'f_sweet_potato',   name:'红薯 (蒸)',      cat:'主食',  kcal:99,  p:1.6,c:23, f:0.2,  unit:'100g' },
  { id:'f_potato',         name:'土豆 (蒸)',      cat:'主食',  kcal:87,  p:1.9,c:20, f:0.1,  unit:'100g' },
  { id:'f_oats',           name:'燕麦片',         cat:'主食',  kcal:379, p:13, c:67, f:7,    unit:'100g' },
  { id:'f_corn',           name:'玉米',           cat:'主食',  kcal:112, p:4,  c:22, f:1.2,  unit:'100g' },
  { id:'f_pasta',          name:'意面 (煮)',      cat:'主食',  kcal:158, p:5.8,c:31, f:0.9,  unit:'100g' },
  { id:'f_noodle',         name:'挂面 (煮)',      cat:'主食',  kcal:138, p:4.5,c:28, f:0.6,  unit:'100g' },
  { id:'f_mantou',         name:'杂粮馒头',       cat:'主食',  kcal:223, p:7,  c:47, f:1.1,  unit:'100g' },
  { id:'f_quinoa',         name:'藜麦 (煮)',      cat:'主食',  kcal:120, p:4.4,c:21, f:1.9,  unit:'100g' },

  /* 蔬菜 */
  { id:'f_broccoli',       name:'西兰花',         cat:'蔬菜',  kcal:34,  p:2.8,c:3.6,f:0.4,  unit:'100g' },
  { id:'f_spinach',        name:'菠菜',           cat:'蔬菜',  kcal:23,  p:2.9,c:2.8,f:0.3,  unit:'100g' },
  { id:'f_cucumber',       name:'黄瓜',           cat:'蔬菜',  kcal:15,  p:0.8,c:2.9,f:0.2,  unit:'100g' },
  { id:'f_tomato',         name:'番茄',           cat:'蔬菜',  kcal:18,  p:0.9,c:3.9,f:0.2,  unit:'100g' },
  { id:'f_lettuce',        name:'生菜',           cat:'蔬菜',  kcal:13,  p:1.4,c:2,  f:0.2,  unit:'100g' },
  { id:'f_carrot',         name:'胡萝卜',         cat:'蔬菜',  kcal:39,  p:1,  c:8.8,f:0.2,  unit:'100g' },
  { id:'f_pepper',         name:'青椒',           cat:'蔬菜',  kcal:22,  p:1,  c:5.4,f:0.2,  unit:'100g' },
  { id:'f_mushroom',       name:'白蘑菇',         cat:'蔬菜',  kcal:22,  p:3.1,c:3.3,f:0.3,  unit:'100g' },
  { id:'f_cabbage',        name:'卷心菜',         cat:'蔬菜',  kcal:25,  p:1.3,c:5.8,f:0.1,  unit:'100g' },
  { id:'f_cauliflower',    name:'花菜',           cat:'蔬菜',  kcal:25,  p:1.9,c:4.9,f:0.3,  unit:'100g' },
  { id:'f_eggplant',       name:'茄子',           cat:'蔬菜',  kcal:21,  p:1.1,c:4.9,f:0.2,  unit:'100g' },
  { id:'f_onion',          name:'洋葱',           cat:'蔬菜',  kcal:40,  p:1.1,c:9,  f:0.1,  unit:'100g' },

  /* 水果 */
  { id:'f_apple',          name:'苹果',           cat:'水果',  kcal:54,  p:0.3,c:13.5,f:0.2, unit:'100g' },
  { id:'f_banana',         name:'香蕉',           cat:'水果',  kcal:93,  p:1.4,c:22, f:0.2,  unit:'100g' },
  { id:'f_blueberry',      name:'蓝莓',           cat:'水果',  kcal:57,  p:0.7,c:14.5,f:0.3, unit:'100g' },
  { id:'f_watermelon',     name:'西瓜',           cat:'水果',  kcal:30,  p:0.6,c:7.6,f:0.2,  unit:'100g' },
  { id:'f_orange',         name:'橙子',           cat:'水果',  kcal:48,  p:0.8,c:11.1,f:0.2, unit:'100g' },
  { id:'f_strawberry',     name:'草莓',           cat:'水果',  kcal:32,  p:0.7,c:7.1,f:0.3,  unit:'100g' },
  { id:'f_dragon',         name:'火龙果',         cat:'水果',  kcal:60,  p:1.1,c:13,f:0.2,   unit:'100g' },
  { id:'f_grape',          name:'葡萄',           cat:'水果',  kcal:67,  p:0.6,c:17,f:0.2,   unit:'100g' },

  /* 中餐/外卖 (估算每份) */
  { id:'f_kungpao',        name:'宫保鸡丁 (1份)', cat:'外卖',  kcal:650, p:30, c:35, f:42,   unit:'1份' },
  { id:'f_tomato_egg',     name:'番茄炒蛋 (1份)', cat:'外卖',  kcal:280, p:14, c:10, f:20,   unit:'1份' },
  { id:'f_red_pork',       name:'红烧肉 (1份)',   cat:'外卖',  kcal:850, p:25, c:18, f:75,   unit:'1份' },
  { id:'f_mapo',           name:'麻婆豆腐 (1份)', cat:'外卖',  kcal:380, p:18, c:12, f:28,   unit:'1份' },
  { id:'f_yuxiang',        name:'鱼香肉丝 (1份)', cat:'外卖',  kcal:520, p:22, c:32, f:32,   unit:'1份' },
  { id:'f_dandan',         name:'担担面 (1碗)',   cat:'外卖',  kcal:620, p:18, c:72, f:25,   unit:'1碗' },
  { id:'f_egg_fried_rice', name:'蛋炒饭 (1份)',   cat:'外卖',  kcal:580, p:14, c:78, f:20,   unit:'1份' },
  { id:'f_huangmen',       name:'黄焖鸡米饭 (1份)',cat:'外卖', kcal:720, p:32, c:85, f:25,   unit:'1份' },
  { id:'f_malatang',       name:'麻辣烫 (1碗)',   cat:'外卖',  kcal:550, p:25, c:35, f:32,   unit:'1碗' },
  { id:'f_burger',         name:'汉堡 (单层)',    cat:'外卖',  kcal:295, p:17, c:30, f:14,   unit:'1个' },
  { id:'f_burger_double',  name:'双层牛肉堡',     cat:'外卖',  kcal:540, p:30, c:40, f:28,   unit:'1个' },
  { id:'f_pizza',          name:'披萨 (1片)',     cat:'外卖',  kcal:285, p:12, c:36, f:10,   unit:'1片' },
  { id:'f_fried_chicken',  name:'炸鸡 (1块)',     cat:'外卖',  kcal:320, p:18, c:18, f:20,   unit:'1块' },
  { id:'f_fries',          name:'薯条 (中)',      cat:'外卖',  kcal:365, p:4,  c:48, f:17,   unit:'1份' },
  { id:'f_cola',           name:'可乐 (中)',      cat:'外卖',  kcal:180, p:0,  c:48, f:0,    unit:'1杯' },

  /* 坚果/油脂 */
  { id:'f_almond',         name:'杏仁',           cat:'坚果',  kcal:579, p:21, c:22, f:50,   unit:'100g' },
  { id:'f_walnut',         name:'核桃',           cat:'坚果',  kcal:654, p:15, c:14, f:65,   unit:'100g' },
  { id:'f_peanut',         name:'花生',           cat:'坚果',  kcal:567, p:26, c:16, f:49,   unit:'100g' },
  { id:'f_avocado',        name:'牛油果',         cat:'坚果',  kcal:160, p:2,  c:8.5,f:14.7, unit:'100g' },
  { id:'f_olive_oil',      name:'橄榄油',         cat:'坚果',  kcal:884, p:0,  c:0,  f:100,  unit:'100ml' },

  /* 饮品/其他 */
  { id:'f_coffee_black',   name:'黑咖啡',         cat:'饮品',  kcal:2,   p:0,  c:0,  f:0,    unit:'1杯' },
  { id:'f_tea_unsugar',    name:'无糖茶',         cat:'饮品',  kcal:0,   p:0,  c:0,  f:0,    unit:'1杯' },
  { id:'f_coconut_water',  name:'椰子水',         cat:'饮品',  kcal:46,  p:1.7,c:6.3,f:0.1,  unit:'100ml' },
  { id:'f_protein_shake',  name:'蛋白奶昔',       cat:'饮品',  kcal:180, p:25, c:8,  f:3,    unit:'1杯' },
];

/* 默认用户档案 */
const DEFAULT_PROFILE = {
  heightCm: 183,
  startWeightKg: 120,
  targetWeightKg: 75,
  startDate: new Date().toISOString().slice(0,10),
  age: 30,
  gender: 'male',
  totalDays: 1095,
};

/* 默认每日营养目标 (会根据阶段动态计算) */
function calcTargets(weightKg, phase){
  const p = phase || PHASES[0];
  return {
    kcal: p.dailyKcalTarget,
    protein: Math.round(weightKg * p.proteinPerKg),
    fat: Math.round(p.dailyKcalTarget * 0.25 / 9), // 25% 来自脂肪
    carb: Math.round((p.dailyKcalTarget - weightKg * p.proteinPerKg * 4 - p.dailyKcalTarget * 0.25) / 4),
  };
}

/* 工具：根据日期获取当前阶段与周数 */
function getProgressInfo(profile){
  const start = new Date(profile.startDate);
  const today = new Date();
  today.setHours(0,0,0,0);
  start.setHours(0,0,0,0);
  const days = Math.floor((today - start) / 86400000) + 1;
  const week = Math.floor((days - 1) / 7) + 1;
  let phaseIdx = 0;
  if(week > 24) phaseIdx = 2;
  else if(week > 12) phaseIdx = 1;
  const phase = PHASES[phaseIdx];
  const weekInPhase = week - phase.startWeek + 1;
  return {
    day: days,
    week,
    phaseIdx,
    phase,
    weekInPhase,
    totalDays: profile.totalDays,
    remainingDays: Math.max(0, profile.totalDays - days),
    progressPct: Math.min(100, (days / profile.totalDays) * 100),
  };
}

/* 工具：获取今日训练模板 */
function getTodayPlan(profile){
  const info = getProgressInfo(profile);
  // 36 周后循环
  const cycleWeek = ((info.week - 1) % 36) + 1;
  const phaseId = cycleWeek <= 12 ? 'p1' : (cycleWeek <= 24 ? 'p2' : 'p3');
  const dayOfWeek = new Date().getDay() || 7; // 周日=7
  const template = WEEK_TEMPLATES[phaseId].find(d => d.day === dayOfWeek);
  return { ...template, phaseId, week: cycleWeek, dayOfWeek };
}

/* 工具：日期格式化 */
function fmtDate(d){
  const dt = (typeof d === 'string') ? new Date(d) : d;
  return dt.toISOString().slice(0,10);
}
function fmtDateDisplay(d){
  const dt = (typeof d === 'string') ? new Date(d) : d;
  return `${dt.getMonth()+1}月${dt.getDate()}日`;
}

/* 工具：本周日期数组 */
function getWeekDates(refDate){
  const ref = refDate ? new Date(refDate) : new Date();
  ref.setHours(0,0,0,0);
  const day = ref.getDay() || 7;
  const monday = new Date(ref);
  monday.setDate(ref.getDate() - day + 1);
  const dates = [];
  for(let i=0;i<7;i++){
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

window.SEED = {
  FACILITIES, PHASES, WEEK_TEMPLATES, EXERCISES, FOODS,
  DEFAULT_PROFILE, calcTargets, getProgressInfo, getTodayPlan,
  fmtDate, fmtDateDisplay, getWeekDates,
};
