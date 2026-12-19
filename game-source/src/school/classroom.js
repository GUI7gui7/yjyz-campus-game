// Insert between finishChat and meal. All quiz state lives inside this closure.
const yjClassroom=(()=>{
 const q=(subject,title,answers,key,why)=>({subject,title,answers:answers.split('|'),key,why});
 const easy=[
  q('数学','若 2x − 3 = 7，x 等于多少？','2|5|7',1,'两边同时加 3，得到 2x = 10，再除以 2。'),
  q('语文','“海内存知己”的下一句是？','天涯若比邻|长河落日圆|江清月近人',0,'“海内存知己，天涯若比邻”出自王勃《送杜少府之任蜀州》。'),
  q('英语','图书馆的英文是什么？','Classroom|Laboratory|Library',2,'Library 是图书馆，classroom 是教室，laboratory 是实验室。'),
  q('物理','用 60 秒走完 120 米，平均速率是多少？','0.5 米/秒|2 米/秒|60 米/秒',1,'平均速率是路程除以时间，120 ÷ 60 = 2。'),
  q('化学','一个水分子中有几个氢原子？','2 个|1 个|3 个',0,'水的化学式为 H₂O。H 右下角的 2 表示两个氢原子。'),
  q('生物','绿叶中进行光合作用的主要细胞器是？','线粒体|细胞核|叶绿体',2,'叶绿体含有吸收光能的光合色素。'),
  q('地理','地图上标明上北下南，向右走是朝哪个方向？','西|东|南',1,'将北方放在上方时，东方位于右侧。'),
  q('数学','直角三角形的两个锐角中，一个是 35°，另一个是多少？','55°|65°|145°',0,'三角形内角和是 180°，两个锐角合计 90°。'),
  q('英语','选词填空。She ___ to school every day.','go|going|goes',2,'一般现在时中，主语 She 是第三人称单数，谓语用 goes。'),
  q('历史','以下朝代中，哪个出现得最早？','唐朝|秦朝|宋朝',1,'按建立时间由早到晚依次是秦、唐、宋。'),
  q('数学','校园卡有 30 元，买两份各 7 元的午餐，还剩多少元？','16 元|23 元|14 元',0,'两份共 14 元，余额为 30 − 14 = 16 元。'),
  q('信息技术','二进制数 101 表示十进制的几？','3|4|5',2,'从右到左各位的权值为 1、2、4，所以 101₂ = 4 + 0 + 1 = 5。')
 ];
 const conics=[
  q('椭圆 · 面积最值','过 P(1, 0) 作不过原点的直线，与椭圆 x²/9 + y²/4 = 1 交于 A、B。两点处的切线交于 T。求 △TAB 面积的最小值。',
   '8√2|32√2 / 3|16√2|64√2 / 3',1,[
    '把椭圆化为圆。令 X = x/3，Y = y/2。新图中的曲线是单位圆，P 变为 (1/3, 0)。直线与相切关系保留，原图面积是新图的 6 倍。',
    '设圆心到弦的距离为 d，则 0 < d ≤ 1/3。旋转坐标轴使弦方程为 X = d，弦端点为 (d, ±√(1−d²))。两条切线 dX ± √(1−d²)Y = 1 交于 (1/d, 0)。',
    '新图面积为 √(1−d²) · (1/d−d)。两个因子都为正，且随 d 增大而减小，所以 d = 1/3 时面积最小。',
    '还原面积得 6 × √(8/9) × (3−1/3) = 32√2 / 3。原图中的弦 x = 1 正好能取到这个值。'
   ]),
  q('抛物线 · 等长弦','过 P(2, 2) 的直线与抛物线 y² = 4x 交于 A、B，且 |AB| = 4√5。满足条件的两条直线对应的 △OAB 面积为 S₁、S₂，O 为原点。求 S₁S₂。',
   '8√5|20|24√5|16√5',3,[
    '设 A = (s², 2s)，B = (t², 2t)，记 k = s+t，p = st。由两点求弦方程 2x − ky + 2p = 0。代入 P 得 p = k−2。',
    '弦长平方为 (s−t)²(k²+4) = (k²−4k+8)(k²+4)。令 h = (k−1)²，原式化为 h²+6h+25 = 80。舍去负根 −11，得 h = 5，故 k = 1 ± √5。',
    '对每个 k，(s−t)² = k²−4k+8 = 10 ∓ 2√5，都大于零，确有两条不同的弦。用行列式求面积，S = |s²·2t−t²·2s|/2 = |p|·|s−t|。',
    '两组 |p| 的乘积为 |(−1+√5)(−1−√5)| = 4。两组 |s−t| 的乘积为 √(100−20) = 4√5。因此 S₁S₂ = 16√5。'
   ]),
  q('双曲线 · 直角与轨迹','A、B 为双曲线 x²/4 − y²/9 = 1 上两点，O 为原点，OA ⟂ OB。A、B 两点处的切线交于 T(u, v)。求 9u + 4v 的最大值。',
   '6√5|9√5|6√10|12√3',2,[
    '双曲线在 (a, b) 处的切线为 ax/4 − by/9 = 1。代入切线交点 T，可知 A、B 都在 ux/4 − vy/9 = 1 上。',
    '把弦方程左边的平方代替双曲线方程右边的 1，得到 OA、OB 两直线的联合方程 x²/4 − y²/9 − (ux/4 − vy/9)² = 0。',
    '两条直线均不竖直。除以 x² 后，关于斜率 y/x 的二次方程两根乘积为 −1，故 x² 与 y² 系数之和为 0。即 u²/16 + v²/81 = 5/36，整理得 (9u)² + (4v)² = 180。',
    '因此 (9u+4v)² ≤ 2 × 180。取 9u = 4v = 3√10 时，弦为 x−y = 12/√10。令 d = 12/√10，代回双曲线得 5x²+8dx−4d²−36 = 0，有两个不同实根且对应斜率互为负倒数。最大值 6√10 可以取得。'
   ])
 ];
 // Each row progresses from 高一 to 高三. Related custom names share the subject.
 const bank=[
  [/语文|早读|晨读|写作|阅读|文学/,[
   easy[1],
   q('语文','“月光像流水一般，静静地泻在这一片叶子和花上。”主要运用了哪种修辞？','借代|比喻|反问',1,'句中把月光比作流水，“像”点明了比喻关系。'),
   q('语文','“师者，所以传道受业解惑也”中的“所以”应怎样理解？','因此|事情的原因|用来……的',2,'这里说明老师的作用，“所以”相当于“用来……的”。')
  ]],
  [/数学|几何|代数/,[
   q('数学','函数 f(x) = x² − 4x + 5 的最小值是多少？','1|2|5',0,'配方得 f(x) = (x−2)² + 1，x = 2 时取得最小值 1。'),
   q('数学','等比数列首项为 3，公比为 2。前 5 项的和是多少？','48|93|96',1,'前五项为 3、6、12、24、48，和为 3 × (2⁵−1) = 93。'),
   q('数学','函数 f(x) = x³ − 3x 在闭区间 [−2, 1] 上的最大值是多少？','−2|0|2',2,'f′(x) = 3(x²−1)。比较端点与驻点，f(−2) = f(1) = −2，f(−1) = 2。')
  ]],
  [/英语|外语|English/i,[
   q('英语','Which is correct? I have lived here ___ 2020.','for|since|during',1,'since 接起始时间点，for 接一段时间。'),
   q('英语','The girl ___ won the race is my classmate.','who|whose|whom',0,'先行词指人，关系词在从句中作主语，应选 who。'),
   q('英语','Had I known about the meeting, I ___ earlier.','arrive|will arrive|would have arrived',2,'Had I known 是 If I had known 的倒装形式。对过去的虚拟用 would have done。')
  ]],
  [/物理/,[
   q('物理','质量 2 kg 的小车受到 6 N 的合力，加速度大小是多少？','12 m/s²|3 m/s²|8 m/s²',1,'由 F = ma，a = 6 ÷ 2 = 3 m/s²。'),
   q('物理','同一电阻两端的电压增为原来的 2 倍，电阻值不变，电功率变为几倍？','4 倍|2 倍|1 倍',0,'由 P = U²/R，电压翻倍后电功率变为 4 倍。'),
   q('物理','质量相等的两车，一辆速度为 v，另一辆静止。碰撞后粘在一起，外力冲量为零。损失了初动能的几分之几？','1/4|3/4|1/2',2,'动量守恒得共同速度 v/2。总动能由 mv²/2 降至 mv²/4。')
  ]],
  [/化学/,[
   q('化学','0.5 mol 水的质量是多少？取 H 为 1，O 为 16。','9 g|18 g|36 g',0,'水的摩尔质量为 18 g/mol，质量为 0.5 × 18 g。'),
   q('化学','反应达到化学平衡时，正、逆反应速率怎样？','均为零|相等且不为零|前者大于后者',1,'化学平衡是动态平衡，正、逆反应仍在进行且速率相等。'),
   q('化学','恒温下，气相平衡 N₂ + 3H₂ ⇌ 2NH₃。压缩容器使体积减半，平衡向哪边移动？','不移动|向左|向右',2,'增压有利于气体分子数较少的一侧，右侧的化学计量数之和较小。')
  ]],
  [/生物/,[
   easy[5],
   q('生物','Aa 与 Aa 杂交，子代出现 aa 的理论概率是多少？','1/2|1/4|3/4',1,'双方各有 1/2 的机会传递 a，相乘得 1/4。'),
   q('生物','两对基因独立遗传，AaBb 与 aabb 杂交。子代恰有一对杂合基因的概率是多少？','1/4|3/4|1/2',2,'Aabb 与 aaBb 均符合条件，两者各占 1/4。')
  ]],
  [/历史/,[
   easy[9],
   q('历史','《史记》的主要体例是哪一种？','纪传体|编年体|国别体',0,'《史记》通过本纪、列传等体例记叙历史，以人物为中心。'),
   q('历史','研究某年某地的粮价，哪项证据最直接？','后世改编的戏剧|当地当年的粮行账簿|虚构的历史小说',1,'同时同地的交易记录能直接反映成交价格，还应与其他账簿交叉核对。')
  ]],
  [/地理/,[
   q('地理','一幅地图的比例尺为 1∶50 000。图上 2 厘米相当于实地多远？','100 米|1 千米|10 千米',1,'实地距离为 100 000 厘米，即 1 千米。'),
   q('地理','两地经度相差 30°，地方时相差多久？','30 分钟|1 小时|2 小时',2,'地球平均每小时自转 15°，30° 对应 2 小时。'),
   q('地理','在等高距、比例尺相同的地形图上，哪处坡更陡？','等高线密集处|等高线稀疏处|两处坡度相同',0,'相同的高差对应更小的水平距离，意味着坡度更大。')
  ]],
  [/政治|思政/,[
   q('政治','某商品的需求不变，供给增加，其他条件不变，均衡价格通常如何变化？','上升|下降|不变',1,'供给曲线右移，新的均衡点对应较低的价格。'),
   q('政治','学校要改进午餐，哪种调查方式更能代表全体学生？','只问好友|只问同桌|各年级按比例随机抽样',2,'分层随机抽样覆盖各年级，能减少样本选择偏差。'),
   q('政治','若 A 则 B。现在已知 B 为假，可推出什么？','A 为假|A 为真|A 与 B 无关',0,'原命题与逆否命题等价。否定后件可以否定前件。')
  ]]
 ];
 const extras=[
  [/美术|艺术/,q('艺术','表现远近关系时，同样大小的物体离观察者越远，在画面上通常怎样？','越大|越小|不变',1,'近大远小是透视的重要特征。')],
  [/音乐/,q('音乐','一小节 3/4 拍的时值相当于几个四分音符？','2 个|3 个|4 个',1,'分母 4 表示四分音符为一拍，分子 3 表示每小节有三拍。')],
  [/信息|编程|计算机/,easy[11]],
  [/班会|社团/,q('班会','小组要准备一次班级分享，怎样让各项工作容易跟进？','只约定主题|等展示当天再准备|列明分工、截止时间和检查点',2,'把任务、负责人和反馈时间记下来，便于全组及时调整。')]
 ];
 // Insert inside yjClassroom after q is declared. Items with the same subject
// are in year order. Shorter sets may be cycled across years.
const MORE_SUBJECTS=[
 q('体育与健康','跑完一圈 400 米用时 100 秒，照这个速度跑 1000 米需要多久？','3 分 20 秒|4 分 10 秒|4 分 40 秒',1,'1000 米是 2.5 圈，用时 250 秒，即 4 分 10 秒。'),
 q('体育与健康','一次篮球练习投了 20 球，命中 8 球。再投 10 球，至少命中几球才能使总命中率达到 50%？','5 球|6 球|7 球',2,'30 球的一半是 15 球，已经命中 8 球，还需命中 7 球。'),
 q('体育与健康','接力队四人的分段用时依次为 13.2、12.9、13.1、12.8 秒。若只把最慢一段缩短到 13.0 秒，总用时是多少？','51.8 秒|52.0 秒|51.6 秒',0,'原总用时 52 秒，第一段缩短 0.2 秒，得到 51.8 秒。'),
 q('通用技术','设计一款可放进课桌抽屉的收纳盒。确定盒子外形尺寸前，应先取得哪组数据？','教室层高|抽屉内部尺寸和开口尺寸|课桌总重量',1,'盒子需要通过抽屉开口，并能在内部正常放置。'),
 q('通用技术','图纸按 1∶5 绘制，支架的图上长度为 48 毫米。实际长度是多少？','9.6 毫米|53 毫米|240 毫米',2,'比例是图上长度与实际长度之比。用 48 乘以 5，得到 240 毫米。'),
 q('通用技术','三根定长直杆首尾铰接成三角形。与四根直杆铰接的普通四边形相比，它为什么更不易变形？','三边长度确定后，三角形形状随之确定|三角形一定更轻|铰链不能转动',0,'在同一平面内，三边长度给定的三角形形状确定。普通四边形还可以改变内角。'),
 q('技术','想让桌面支架更方便折叠，做了两版模型。哪项测试最能直接比较折叠效率？','比较外包装|比较模型颜色|请同一组同学分别折叠两版并记录完成时间',2,'用相同条件下的完成时间比较操作效率，还可交换试用次序以减少熟练度的影响。'),
 q('劳动','班级要为 7 张长桌更换桌布，每张需要 1.8 米，另留 0.9 米备用。共准备多少米？','13.5 米|12.6 米|14.4 米',0,'7×1.8 + 0.9 = 13.5 米。'),
 q('劳动','校菜园里要比较两个品种的收成，种植面积不同。哪项数据更便于比较？','总收成|每平方米的收成|花圃编号',1,'按面积统一口径，可以减少种植面积不同对结果的影响。'),
 q('劳动','两位同学独立完成同样一批书的编号，分别用 30 分钟和 60 分钟。效率恒定且分工无重复，合作需要多久？','15 分钟|45 分钟|20 分钟',2,'每分钟合计完成 1/30 + 1/60 = 1/20 批，一批需要 20 分钟。'),
 q('综合实践活动','调查全校同学最常用的阅读场所，哪种取样方式更合适？','只问图书馆里的同学|从各年级按人数比例随机抽取|只问读书社成员',1,'在各年级抽样能覆盖更多群体，只在阅读场所取样会遗漏不去那里的人。'),
 q('综合实践活动','想比较校园里不同地面的午间温度，哪种记录方式最有可比性？','同一时段用同类仪器在相同光照条件下重复测量|草地只测早晨，水泥地只测中午|只记下每种地面最热的一次',0,'控制测量时段、光照与仪器差异，再比较重复测量结果。'),
 q('综合实践活动','问卷题“你是否喜欢图书馆的座位和开放时间”最适合怎样修改？','把“喜欢”换成“特别喜欢”|删掉所有否定选项|将座位和开放时间拆成两题',2,'一题同时询问两件事，受访者对两者评价不同时就难以作答。'),
 q('研究性学习','研究午间阅览室的使用率，哪一项最适合作为直接观测指标？','每天午间固定时刻已使用座位数占可用座位数的比例|阅览室的楼层|管理员的人数',0,'固定时刻记录占座比例，便于比较不同日期的使用情况。'),
 q('社会实践','调查社区居民对公交线路的需求，哪种做法最能减少遗漏？','只在一个站点访问候车者|在不同片区和时段访问使用与不使用公交的居民|只问每天坐车的人',1,'访问不同片区和出行习惯的人，能了解更多没有被现有线路满足的需求。'),
 q('志愿服务','校园志愿服务需要 3 名同学同时值岗，每班 40 分钟，连续安排 4 班。累计服务时长是多少人时？','2 人时|6 人时|8 人时',2,'3×40×4 = 480 人分钟，换算后为 8 人时。'),
 q('生涯规划','对建筑设计感兴趣，想了解这个职业的日常任务，哪种做法最直接？','只看办公楼外观|只看职业名称|访谈从业者，请对方介绍一个项目的工作流程',2,'询问真实项目的工作流程，有助于了解岗位职责、协作方式和所需技能。'),
 q('专题讲座','要在讲座结束后核对讲者引用的一项调查，笔记中最好记下什么？','调查名称、发布机构和年份|投影幕布的宽度|讲台的颜色',0,'调查名称、机构和年份能够帮助定位原始报告。'),
 q('视频讲演课','校庆采访只有 30 秒，哪一句最适合作为开场问题？','你的一生有哪些难忘的事？|听到下课铃，你第一个想去哪里？|你很喜欢这里，对吗？',1,'时间和情境越具体，被采访者越容易讲出一件小事。问题也应留给对方自由表达的空间。'),
 q('错题整理','把一道错题抄下之后，哪项记录最有助于发现同类错误？','记录原题页码即可|标出第一处出错的步骤，并写出修正理由|只抄最后答案',1,'找到推理从哪一步出错，才能在同类题中检查相同环节。'),
 q('试卷讲评','一道 6 分题，全班 40 人共得到 180 分。全班这道题的得分率是多少？','60%|70%|75%',2,'全班满分合计 40×6 = 240 分，180÷240 = 75%。'),
 q('校本课程','为校园导览制作一张无文字底图，想让读者知道地图上的符号各指什么，应增加什么？','图例|插画边框|摄影日期',0,'图例说明颜色、线条与符号各自代表的对象。'),
 q('校本课程','制作校园口述史时，两名校友记忆中的开幕日期不同，怎样处理更严谨？','只留下先采访的一位的说法|查阅同期材料并标记尚未核实的差异|挑一个好记的日期',1,'保留来源并交叉核对，让读者能分辨口述记忆与已核实的记录。'),
 q('校本课程','布置校史展时，希望参观者能区分复印件和原件。展签应怎样写？','一律写成原件|只注明展柜编号|注明原件来源与当前展品的复制情况',2,'展签交代来源和复制情况，参观者才能判断眼前展品的性质。'),
 q('心理健康','同桌说“上台前我有点紧张”。哪种回应更能表达倾听？','这有什么好紧张的|听起来你很在意这次展示，想和我说说吗|我比你紧张多了',1,'先回应对方的感受，再让对方决定是否愿意多说。'),
 q('心理健康','以下哪句话只描述了可观察到的事实？','小组成员一定不喜欢我|他们肯定故意忽略了我的消息|截至午休结束，这条消息还没有回复',2,'是否收到回复可以核对，别人的动机需要进一步了解。'),
 q('心理健康','组员意见不同，哪句话同时表达了自己的需要并提出了具体请求？','我需要时间复核数据，能把定稿时间改到周三吗|你们从不考虑别人|算了，随便你们',0,'这句话说清了需要，也给出了可以讨论的时间安排。'),
 q('美术','素描里，要表现球体由亮到暗的过渡，最直接要调整哪一项？','明度|纸张尺寸|画框厚度',0,'明度反映亮暗程度，连续的明暗变化能表现球面的转折。'),
 q('美术','平视一条向远处延伸的笔直长廊。中心透视中，两条平行的地砖边线看起来会怎样？','越来越远|向同一消失点汇聚|始终保持相同的画面间距',1,'朝纵深延伸的同向平行线，在透视图上汇聚到同一消失点。'),
 q('美术','用相同光源给静物写生，想突出主体的亮部，哪种处理能直接增强它与背景的明暗反差？','提高背景明度至与亮部相同|把亮部和背景都画成中灰|保持亮部明度并压暗附近背景',2,'保持亮部不变、降低相邻背景的明度，能拉开两者的明度差。'),
 q('音乐','在 4/4 拍中，一个二分音符后接两个四分音符，合计占几拍？','3 拍|4 拍|6 拍',1,'二分音符占两拍，两个四分音符合计占两拍。'),
 q('音乐','以四分音符为一拍，每分钟 120 拍。连续演奏 8 个完整的 3/4 拍小节需要多久？','12 秒|16 秒|24 秒',0,'共 24 拍，每秒两拍，因此用时 12 秒。'),
 q('音乐','一段旋律整体上移纯八度，节奏不变。按十二平均律，原来频率为 220 Hz 的音会变成多少？','330 Hz|880 Hz|440 Hz',2,'相隔一个纯八度的两个音频率比为 2∶1。'),
 q('艺术','制作无对白短片，想让观众先注意到桌上的一封信，哪种镜头最直接？','操场全景|天空远景|信封特写',2,'特写让信封占据画面主要位置，能突出它的细节。'),
 q('艺术','舞台上演员静止，只有灯光由蓝逐渐转成橙。这里主要改变的是哪一项视觉要素？','色相|舞台宽度|演员数量',0,'蓝与橙属于不同色相，舞台空间和人数没有改变。'),
 q('艺术','要研究同一段画面配不同音乐时的情绪效果，哪组对照最合适？','同时改变音乐和剪辑节奏|画面完全相同，只替换配乐|音乐相同，换两段画面',1,'只替换音乐，可以把观看感受的差异与配乐变化联系起来。'),
 q('信息技术','一幅宽 640 像素、高 480 像素的图像含有多少像素？','1120|307200|153600',1,'总像素数为宽乘高，即 640×480 = 307200。'),
 q('信息技术','设 x 初值为 1，连续三次执行 x = 2x + 1，最后 x 为多少？','7|9|15',2,'每次使用上一次的结果，x 依次变为 3、7、15。'),
 q('信息技术','将 8 个数按升序排列后，采用标准二分查找，每次检查一个中间元素。成功找到目标最多检查几个元素？','4 个|3 个|8 个',0,'较长的候选区间规模可依次为 8、4、2、1，因此最坏情况检查 4 个元素。'),
 q('日语','选出“图书馆”的日语读音。','としょかん|たいいくかん|きょうしつ',0,'図書館读作としょかん。体育館是たいいくかん，教室是きょうしつ。'),
 q('日语','填入表示动作发生场所的助词。図書館（　）本を読みます。','を|で|の',1,'で 表示读书这个动作发生的地点。'),
 q('日语','把「昨日は雨です」改成表示过去的礼貌说法，应选哪句？','昨日は雨でしょう。|昨日は雨ではありません。|昨日は雨でした。',2,'名词句的肯定过去式把 です 变为 でした。'),
 q('俄语','俄语中，哪个词表示“学校”？','книга|школа|окно',1,'школа 是学校，книга 是书，окно 是窗户。'),
 q('德语','选词填空。Wir ___ heute Deutsch.','lernen|lernt|lernst',0,'主语 wir 为第一人称复数，lernen 的现在时形式为 lernen。'),
 q('法语','选词填空。Nous ___ au lycée.','vas|va|allons',2,'aller 的直陈式现在时第一人称复数为 allons。'),
 q('西班牙语','选词填空。Ella ___ un libro.','leo|lee|leemos',1,'主语 ella 是第三人称单数，leer 在直陈式现在时变成 lee。'),
 q('班会','班级要投票选出一个活动方案，怎样做能让每名同学有同样的投票权？','每人一票并事先公开计票规则|按座位远近分配票数|允许少数人重复投票',0,'一人一票让每个人拥有相同票数，事先说明规则方便全班核对。'),
 q('班会','班会确定下周举办旧书交换，哪条会议记录最方便直接执行？','大家都很赞同|下周办好活动|周三午休前，宣传组张贴交换规则',2,'记录包含负责人、截止时间和具体任务。'),
 q('班会','三项方案分别获 20、15、9 票。按超过有效票一半才能通过的规则，结果如何？','第一项通过|没有方案通过|前两项都通过',1,'有效票共 44 张，必须至少 23 票。最高只有 20 票。'),
 q('社团活动','摄影社想把一年四季拍成一组可对比的照片，拍摄时最该保持什么一致？','每次选择不同地点|相机位置、朝向和取景范围|每次换一种滤镜',1,'保持机位和构图一致，能更清楚地对比同一地点的季节变化。'),
 q('社团活动','社团展演安排 5 个节目，每个 6 分钟，相邻节目间换场 2 分钟。总时长是多少？','38 分钟|40 分钟|42 分钟',0,'节目共 30 分钟，5 个节目之间只有 4 次换场，另需 8 分钟。'),
 q('社团活动','校刊编辑部要判断改版后读者是否更容易找到栏目，哪项测试最直接？','比较两版的页数|统计封面的颜色种类|记录读者在两版中找到同一栏目所需时间',2,'对同一查找任务计时，可直接比较定位栏目的效率。')
];

 function question(name){
  const n=name.replace(/\s/g,'');
  const special=[[/西班牙语|西语/,'西班牙语'],[/日语|日文/,'日语'],[/俄语/,'俄语'],[/法语/,'法语'],[/德语/,'德语'],[/信息|编程|计算机/,'信息技术'],[/通用技术|通技/,'通用技术'],[/技术/,'技术'],[/心理/,'心理健康'],[/体育|篮球|足球|游泳|田径|晨练/,'体育与健康'],[/艺术鉴赏/,'艺术'],[/综合实践/,'综合实践活动'],[/校本/,'校本课程'],[/社团/,'社团活动']].find(([re])=>re.test(n))?.[1]||MORE_SUBJECTS.find(v=>n.includes(v.subject))?.subject;
  const more=MORE_SUBJECTS.filter(v=>v.subject===special);if(more.length)return more[(schoolYear-1)%more.length];
  const row=bank.find(([test])=>test.test(name));
  if(row)return row[1][schoolYear-1];
  return extras.find(([test])=>test.test(name))?.[1]||easy[(day+schoolYear*3+progress.study)%easy.length]
 }
 const css=`<style>
 .yjlesson{overflow-wrap:anywhere}
 .yjlesson .board{background:linear-gradient(115deg,#154947,#166c60);border-radius:16px;color:#f8fff9;padding:13px 16px;margin-bottom:13px;gap:14px}
 .yjlesson .board .portrait{flex:0 0 66px;line-height:1}
 .yjlesson .board strong{display:block;font-size:16px}
 .yjlesson .board small{color:#dcf7ec;font-size:13px}
 .yjlesson .prompt{font-weight:700;font-size:17px;line-height:1.75;margin:8px 0 14px}
 .yjlesson .choices button{display:flex;align-items:center;gap:11px;min-height:45px;padding:10px 13px;border:1px solid #d2e2df;background:#f5f9f7;color:#173e46}
 .yjlesson .choices button[aria-pressed=true],.yjlesson .choices button:hover{background:#e0f2eb;border-color:#17766a}
 .yjlesson .choices button[aria-pressed=true] b{background:#10766f;color:white}
 .yjlesson .choices b{display:grid;place-items:center;flex:0 0 28px;height:28px;border-radius:50%;font-size:14px;background:#dcece8;color:#175d55}
 .yjlesson .sets{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}
 .yjlesson .sets button{background:white;border:1px solid #c9ded7;text-align:left;padding:17px;border-radius:15px;line-height:1.7}
 .yjlesson .sets button:hover{border-color:#10766f}
 .yjlesson .sets button:last-child{background:#fff9ed;border-color:#eddbb4}
 .yjlesson .sets strong{display:block;color:#0c655b;font-size:18px}
 .yjlesson .sets button:last-child strong{color:#96521d}
 .yjlesson .sets small{display:block;font-size:13px;color:#507079;padding-top:5px}
 .yjlesson .index{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;margin:9px 0}
 .yjlesson .index button{background:#e6eded;color:#455d69;border-radius:7px;min-height:34px;font-size:13px;padding:0}
 .yjlesson .index button.filled{background:#d3eee2;color:#175e54}
 .yjlesson .index button[aria-current=true]{background:#13685f;color:white;font-weight:700}
 .yjlesson .index.short{grid-template-columns:repeat(3,1fr)}
 .yjlesson .correct{color:#0e7063}.yjlesson .miss{color:#a2472e}
 .yjlesson .notes{border-left:3px solid #d1a148;padding:10px 14px;border-radius:0 10px 10px 0;background:#fff7e8;margin-top:10px;line-height:1.86}
 .yjlesson .notes p:last-child{margin-bottom:0}
 .yjlesson details>summary{cursor:pointer;font-weight:700;font-size:15px}
 .yjlesson .reviewTools{position:sticky;top:0;padding:6px 0 9px;background:#f7faf8;z-index:1;margin-bottom:5px}
 .yjlesson .mark{font-size:26px;font-weight:800;color:#12685d}
 @media(max-width:600px){
 .yjlesson .index{grid-template-columns:repeat(6,minmax(0,1fr))}
 .yjlesson .sets{grid-template-columns:1fr;gap:9px}.yjlesson .sets button{padding:13px}
 .yjlesson .card{padding:12px}.yjlesson .prompt{font-size:15px}
 .yjlesson .board{padding:10px 12px;gap:10px}.yjlesson .choices button{padding:8px 11px}
 }
 </style>`;
 let session=null;
 const letter=i=>String.fromCharCode(65+i);
 const valid=()=>session&&menu==='learn'&&session.slot===now()&&session.day===day&&session.year===schoolYear;
 const isReview=()=>valid()&&session.submitted;
 function header(line){
  const teacher=typeof teacherName==='function'?teacherName():'值班老师';
  const portrait=typeof teacherPortrait==='function'?'<div class="portrait">'+teacherPortrait(66)+'</div>':'';
  return '<div class="board row">'+portrait+'<div><strong>'+esc(teacher)+'</strong><small>'+esc(line)+'</small></div></div>'
 }
 function display(title,html,small=false){
  const s=session;
  const when=s.attend?'下课时间 '+(s.slot.b===1440?'24:00':fmt(s.slot.b)):'自由练习 20 分钟';
  modal('learn',title,yearProfile().name+'　'+daynames[day]+' '+fmt(time)+'　·　'+when,
   css+'<div class="yjlesson">'+html+'</div>',small)
 }
 function open(){
  const slot=now();
  const attend=['school','lab','lib'].includes(byId[slot.place]?.kind);
  const name=attend?slot.name:'课后自习';
  const evening=attend&&(/晚.*(?:自习|自修|修)|夜.*(?:自习|自修)/.test(name)||slot.a>=1080&&/自习|自修/.test(name));
  if(!session||session.slot!==slot||session.day!==day||session.year!==schoolYear){
   session={slot,day,year:schoolYear,name:attend?courseLabel(slot):name,attend,evening,quick:/早读|晨读/.test(name),index:0,submitted:false,kind:'',items:[],picks:[]};
   if(!evening){
    session.items=[question(name)];session.picks=[-1];session.kind='daily'
   }
  }
  if(session.submitted)return review();
  if(session.kind)return show();
  sets()
 }
 function sets(){
  const s=session;
  display(s.name+' · 选择练习',header('今晚可以做一组基础题，也可以试试三道圆锥曲线。')+
   '<div class="sets"><button onclick="yjClassroom.start(0)"><strong>轻松练习　12 题</strong><small>语数英和校园常识，适合热身。每题都有答案和讲解。</small></button>'+
   '<button onclick="yjClassroom.start(1)"><strong>圆锥曲线挑战　3 题</strong><small>椭圆、抛物线、双曲线各一题。备好草稿纸，交卷后查看完整推导。</small></button></div>'+
   '<div class="muted">单选题，交卷前可以回看和改答。中途关闭窗口，同一时段内再次坐下可以接着做。</div>')
 }
 function start(hard){
  if(!valid()||!session.evening||session.submitted||session.kind)return;
  session.kind=hard?'hard':'easy';
  session.items=hard?conics:easy;
  session.picks=session.items.map(()=>-1);
  show()
 }
 function show(message=''){
  const s=session,i=s.index,it=s.items[i],size=s.items.length,answered=s.picks.filter(n=>n>=0).length;
  const group=s.kind==='hard'?'圆锥曲线挑战':'轻松练习';
  let html=s.evening?
   '<div class="row between"><strong>'+group+'</strong><span class="muted">已答 '+answered+' / '+size+'</span></div>'+
   '<div class="index '+(size===3?'short':'')+'">'+s.items.map((_,j)=>
    '<button aria-label="第 '+(j+1)+' 题'+(s.picks[j]>=0?' 已答':' 未答')+'" aria-current="'+(i===j)+'" class="'+(s.picks[j]>=0?'filled':'')+'" onclick="yjClassroom.jump('+j+')">'+(j+1)+'</button>').join('')+'</div>':
   header(s.quick?'读一读，选出答案。回答后回到校园。':'先选出答案，再一起看看为什么。');
  html+='<div class="card"><div class="muted">'+(s.evening?'第 '+(i+1)+' 题　·　':'')+it.subject+'</div><div class="prompt">'+esc(it.title)+'</div><div class="choices">'+it.answers.map((a,j)=>
   '<button type="button" aria-pressed="'+(s.picks[i]===j)+'" onclick="yjClassroom.answer('+j+')"><b>'+letter(j)+'</b><span>'+esc(a)+'</span></button>').join('')+'</div></div>';
  if(s.evening){
   html+='<div role="status" class="miss">'+message+'</div><div class="row between wrap">'+
    (i?btn('上一题','yjClassroom.jump('+(i-1)+')'):btn('返回选题','yjClassroom.back()'))+
    (i<size-1?btn('下一题','yjClassroom.jump('+(i+1)+')','go'):'')+
    (i===size-1||answered===size?btn('交卷看解析','yjClassroom.submit()','go'):'')+'</div>'
  }
  display(s.name+(s.evening?'':' · 随堂练习'),html,!s.evening)
 }
 function back(){
  if(!valid()||!session.evening||session.submitted)return;
  if(session.picks.some(n=>n>=0)&&!confirm('返回选题会清除这一组的作答，确定返回吗？'))return;
  session.kind='';session.picks=[];session.items=[];session.index=0;sets()
 }
 function jump(i){
  if(!valid()||session.submitted||!session.items[i])return;
  session.index=i;show()
 }
 function answer(j){
  if(!valid()||session.submitted)return;
  const s=session,i=s.index,it=s.items[i];
  if(!it||!Number.isInteger(j)||!it.answers[j])return;
  s.picks[i]=j;
  if(s.evening){
   const y=$('content').scrollTop;show();$('content').scrollTop=y
  }else submit()
 }
 function submit(){
  if(!valid()||session.submitted||!session.items.length)return;
  const s=session,missing=s.picks.indexOf(-1);
  if(missing>=0){s.index=missing;show('还有题目未作答，已切换到第一道空题。');return}
  s.submitted=true;
  s.correct=s.items.filter((it,i)=>it.key===s.picks[i]).length;
  if(s.quick)finish();else review()
 }
 function solution(it,i){
  const j=session.picks[i],right=j===it.key;
  return '<div class="prompt">'+esc(it.title)+'</div><div class="'+(right?'correct':'miss')+'">你的答案　'+letter(j)+'　'+esc(it.answers[j])+'</div>'+
   (right?'':'<div class="correct">正确答案　'+letter(it.key)+'　'+esc(it.answers[it.key])+'</div>')+
   '<div class="notes">'+(Array.isArray(it.why)?it.why.map((line,k)=>'<p><strong>'+(k+1)+'　</strong>'+esc(line)+'</p>').join(''):esc(it.why))+'</div>'
 }
 function review(wrongOnly=false){
  if(!isReview())return;
  const s=session,n=s.items.length,wrong=n-s.correct;
  if(!s.evening){
   display(s.name+' · 随堂讲解',header(wrong?'再看一步，找出分歧。':'答对了！把理由也记下来吧。')+
    '<div class="card">'+solution(s.items[0],0)+'</div><div class="row between">'+
    '<span class="muted">学习 +'+(wrong?1:3)+'</span>'+btn('下课，返回校园','yjClassroom.finish()','go')+'</div>',true);
   return
  }
  let html='<div class="row between wrap"><div><strong class="mark">'+s.correct+' / '+n+'</strong>　答对</div><span class="muted">点“完成自习”后计入学习并推进时间。</span></div>';
  html+='<div class="row between wrap reviewTools">'+(wrong?btn(wrongOnly?'全部解析':'只看错题 · '+wrong,'yjClassroom.review('+(!wrongOnly)+')'):'<strong class="correct">全部答对</strong>')+
   btn('完成自习','yjClassroom.finish()','go')+'</div>';
  s.items.forEach((it,i)=>{
   const right=it.key===s.picks[i];
   if(wrongOnly&&right)return;
   html+='<details class="card" '+(!right||n===3||i===0?'open':'')+'><summary class="'+(right?'correct':'miss')+'">第 '+(i+1)+' 题　'+it.subject+'　·　'+(right?'答对':'错题')+'</summary>'+solution(it,i)+'</details>'
  });
  display((s.kind==='hard'?'圆锥曲线':'轻松练习')+' · 答卷解析',html)
 }
 function finish(){
  if(!isReview())return;
  const s=session,it=s.items[0],n=s.items.length;
  const minutes=s.attend?Math.max(1,Math.ceil(s.slot.b-time)):20;
  const learn=s.evening?2+s.correct*(s.kind==='hard'?4:1):s.correct?3:1;
  const text=s.evening?'晚自习结束，答对 '+s.correct+' / '+n+' 题。':s.correct?'回答正确！'+(s.quick?it.why:'已完成课堂练习。'):'正确答案为 '+it.answers[it.key]+'。';
  session=null;
  result(text,minutes,learn,0,0,0,'lesson');bell()
 }
 return {open,start,jump,answer,back,submit,review,finish,question}
})();
function classMenu(){
 if(isRecess(now()))return term.recess();
 if(!term.scheduled())yjClassroom.open()
}
