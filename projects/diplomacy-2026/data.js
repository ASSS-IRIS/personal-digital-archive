/**
 * 中国外交 2026 —— 内容与配置数据（v10.0，按《新闻逻辑稿（修订版）》重构）
 *
 * 逻辑变化（对应逻辑稿章节）：
 *   1. 双层组织（§二/§三）：年度重要内容 isAnnualHighlight（精选）+ 八大主题（自主探索）。
 *   2. 唯一事件记录（§5.1）：一条事件只建一份记录；同一访问与其间会晤用 relatedIds 互链。
 *   3. 一主多关联（§5.2/§7.6）：policy = 主分类（唯一），categories = 主分类 + 关联主题，
 *      subCategories = 二级分类，tags = 内容标签（元首外交 / 绿色发展等横切标签）。
 *   4. 统一详情字段（§七）：eventDate / publishDate / summary / content / background /
 *      actions / impact / coverImage / sources[] / status 全部按逻辑稿字段名输出。
 *   5. 八大主题以此为准（§7.6）：元首外交与绿色发展不再作为一级主题，
 *      元首外交降为横切标签、绿色发展降为内容标签（§5.3）。
 *
 * 数据接口总表（跨版本保持兼容）：
 *   window.DATA           事件数组（已按逻辑稿字段名归一化）
 *   window.TOPICS         八大主题唯一映射表（id/label/color/pageId/subs）
 *   window.TAGS           内容标签（横切标签，不占一级主题编号）
 *   window.NEWS_PANELS    章节/主题页文案（id 与 TOPICS.id 一一对应）
 *   window.COUNTRIES      国家标注锚点（37 国，外交部通行中文简称）
 *   window.ORGANIZATIONS  国际组织成员（含 asOf 时效声明）
 *   window.LAYERS         图层注册表
 *   window.CITY_LIGHTS    夜间城市灯光示意点
 *   window.IMAGE_SETS     已核验配图（事件ID -> 文件数组）
 *   window.IMAGE_SLOTS    预留配图位（图片后续处理；事件ID -> 计划画面）
 *   window.DATA_META / INTRO / DRAFT_TEXT / NOTES / SYNC / MASKCONFIG
 *
 * ———— 地图与主权标注规范（严格审查） ————
 * 1. 底图为 Natural Earth 110m 纯海岸线陆地剪影，不含任何国界线；
 *    不绘制、不暗示任何行政界线；页面底部常驻合规声明。
 * 2. COUNTRIES 仅“文字标注锚点”，国名采用外交部通行中文简称；
 *    中国锚点为北京，与其它国家同级、同构、同体量，不作特殊化表达。
 * 3. 台湾地区不出现在国家清单与国际组织成员中；组织成员仅收录主权国家。
 * 4. 国际组织成员名单以本清单所含国家为限，并标注 asOf；
 *    正式发布前须按各组织现行成员名录逐项核对（时效性要求）。
 * 5. CITY_LIGHTS 为程序化示意灯效（无边界暗示、无影像版权问题）。
 * 6. 正式发布前须依据《公开地图内容表示规范》整体复核。
 */

window.ORIGIN = {
  name: "北京",
  lon: 116.4,
  lat: 39.9
};

/* ———— 国家标注锚点（外交部通行中文简称 × 首都参考点） ———— */
window.COUNTRIES = [
  { name: "中国", capital: "北京", lon: 116.4, lat: 39.9 },
  { name: "俄罗斯", capital: "莫斯科", lon: 37.62, lat: 55.75 },
  { name: "日本", capital: "东京", lon: 139.69, lat: 35.69 },
  { name: "韩国", capital: "首尔", lon: 126.98, lat: 37.57 },
  { name: "蒙古", capital: "乌兰巴托", lon: 106.9, lat: 47.9 },
  { name: "印度", capital: "新德里", lon: 77.21, lat: 28.61 },
  { name: "巴基斯坦", capital: "伊斯兰堡", lon: 73.05, lat: 33.68 },
  { name: "印度尼西亚", capital: "雅加达", lon: 106.85, lat: -6.21 },
  { name: "马来西亚", capital: "吉隆坡", lon: 101.69, lat: 3.14 },
  { name: "泰国", capital: "曼谷", lon: 100.5, lat: 13.75 },
  { name: "越南", capital: "河内", lon: 105.85, lat: 21.03 },
  { name: "新加坡", capital: "新加坡", lon: 103.82, lat: 1.35 },
  { name: "菲律宾", capital: "马尼拉", lon: 120.98, lat: 14.6 },
  { name: "缅甸", capital: "内比都", lon: 96.1, lat: 19.75 },
  { name: "哈萨克斯坦", capital: "阿斯塔纳", lon: 71.45, lat: 51.17 },
  { name: "沙特阿拉伯", capital: "利雅得", lon: 46.68, lat: 24.71 },
  { name: "伊朗", capital: "德黑兰", lon: 51.39, lat: 35.69 },
  { name: "土耳其", capital: "安卡拉", lon: 32.85, lat: 39.93 },
  { name: "埃及", capital: "开罗", lon: 31.24, lat: 30.04 },
  { name: "南非", capital: "比勒陀利亚", lon: 28.19, lat: -25.75 },
  { name: "尼日利亚", capital: "阿布贾", lon: 7.49, lat: 9.06 },
  { name: "肯尼亚", capital: "内罗毕", lon: 36.82, lat: -1.29 },
  { name: "埃塞俄比亚", capital: "亚的斯亚贝巴", lon: 38.74, lat: 9.03 },
  { name: "法国", capital: "巴黎", lon: 2.35, lat: 48.86 },
  { name: "德国", capital: "柏林", lon: 13.4, lat: 52.52 },
  { name: "英国", capital: "伦敦", lon: -0.13, lat: 51.51 },
  { name: "意大利", capital: "罗马", lon: 12.48, lat: 41.9 },
  { name: "西班牙", capital: "马德里", lon: -3.7, lat: 40.42 },
  { name: "荷兰", capital: "阿姆斯特丹", lon: 4.9, lat: 52.37 },
  { name: "美国", capital: "华盛顿", lon: -77.04, lat: 38.9 },
  { name: "加拿大", capital: "渥太华", lon: -75.7, lat: 45.42 },
  { name: "墨西哥", capital: "墨西哥城", lon: -99.13, lat: 19.43 },
  { name: "巴西", capital: "巴西利亚", lon: -47.93, lat: -15.78 },
  { name: "阿根廷", capital: "布宜诺斯艾利斯", lon: -58.38, lat: -34.6 },
  { name: "智利", capital: "圣地亚哥", lon: -70.67, lat: -33.45 },
  { name: "澳大利亚", capital: "堪培拉", lon: 149.12, lat: -35.28 },
  { name: "新西兰", capital: "惠灵顿", lon: 174.78, lat: -41.29 }
];

/* ———— 国际组织图层（仅平面地图层级；每个组织独立呈现、互不重叠） ————
 * members 仅收录 COUNTRIES 清单内国家；asOf 为时效性声明，发布前须逐组织核对。 */
window.ORGANIZATIONS = [
  {
    id: "un", name: "联合国", short: "UN", color: "#3e78b5", asOf: "2026-12（示例）",
    desc: "普遍性国际组织，中国为创始会员国与安理会常任理事国",
    members: ["中国", "俄罗斯", "日本", "韩国", "蒙古", "印度", "巴基斯坦", "印度尼西亚", "马来西亚", "泰国", "越南", "新加坡", "菲律宾", "缅甸", "哈萨克斯坦", "沙特阿拉伯", "伊朗", "土耳其", "埃及", "南非", "尼日利亚", "肯尼亚", "埃塞俄比亚", "法国", "德国", "英国", "意大利", "西班牙", "荷兰", "美国", "加拿大", "墨西哥", "巴西", "阿根廷", "智利", "澳大利亚", "新西兰"]
  },
  {
    id: "g20", name: "二十国集团", short: "G20", color: "#b5651d", asOf: "2026-12（示例）",
    desc: "国际经济合作主要论坛",
    members: ["中国", "美国", "加拿大", "墨西哥", "巴西", "阿根廷", "法国", "德国", "意大利", "英国", "日本", "韩国", "印度", "印度尼西亚", "俄罗斯", "沙特阿拉伯", "南非", "澳大利亚", "土耳其"]
  },
  {
    id: "apec", name: "亚太经合组织", short: "APEC", color: "#5d9c6f", asOf: "2026-12（示例）",
    desc: "亚太地区重要经济合作机制（成员经济体中的地区仅不作标注，符合地图规范）",
    members: ["中国", "日本", "韩国", "俄罗斯", "美国", "加拿大", "墨西哥", "澳大利亚", "新西兰", "泰国", "马来西亚", "印度尼西亚", "菲律宾", "越南", "新加坡", "智利"]
  },
  {
    id: "sco", name: "上海合作组织", short: "SCO", color: "#8e5aa8", asOf: "2026-12（示例）",
    desc: "以中国城市命名、由中国参与创建的地区性国际组织",
    members: ["中国", "俄罗斯", "印度", "巴基斯坦", "伊朗", "哈萨克斯坦"]
  },
  {
    id: "brics", name: "金砖国家", short: "BRICS", color: "#c0392b", asOf: "2026-12（示例）",
    desc: "新兴市场与发展中国家合作机制",
    members: ["中国", "俄罗斯", "印度", "巴西", "南非", "埃及", "埃塞俄比亚", "伊朗", "印度尼西亚"]
  },
  {
    id: "aiib", name: "亚洲基础设施投资银行", short: "AIIB", color: "#2b7a8c", asOf: "2026-12（示例）",
    desc: "由中国倡议成立的多边开发银行",
    members: ["中国", "印度", "俄罗斯", "韩国", "澳大利亚", "新西兰", "印度尼西亚", "泰国", "菲律宾", "新加坡", "越南", "马来西亚", "哈萨克斯坦", "巴基斯坦", "伊朗", "土耳其", "埃及", "南非", "巴西", "法国", "德国", "意大利", "英国"]
  }
];

/* ———— 总体介绍（球面/首页导语位） ———— */
window.INTRO = {
  title: "2026 中国外交 · 年度脉络",
  body: "世界正经历深刻复杂的变化。2026年，中国外交以元首外交为战略引领，统筹发展与安全、国内与国际、合作与斗争，在大国关系、周边合作、全球治理、经贸往来、绿色发展和人文交流等领域持续开展工作。",
  facts: [
    "12 个月 · 6 条年度热点 · 8 个主题",
    "一条事件一份记录 · 主分类 + 关联主题",
    "37 个国家标注锚点（规范简称）"
  ]
};

/* ———— 内容标签（横切标签，不占一级主题编号；§5.3/§7.6） ————
 * 元首外交贯穿年度重要内容与各主题，绿色发展作为跨主题标签，均不单设第九主题。 */
window.TAGS = [
  { id: "headline_diplomacy", label: "元首外交" },
  { id: "green_development", label: "绿色发展" },
  { id: "sco", label: "上合机制" },
  { id: "brics", label: "金砖机制" },
  { id: "apec", label: "APEC" },
  { id: "un", label: "联合国" },
  { id: "youth", label: "青年交流" },
  { id: "tariff", label: "关税与贸易" },
  { id: "anniversary", label: "纪念活动" }
];

/* ———— 八大主题唯一映射表（§7.6 固定标识；唯一来源） ————
 * id 内部稳定（对外不暴露）/ label 对外显示 / color 地图与标签共用 / pageId = 章节页 id
 * subs = 二级分类（§5.4），用于主题页内的二级筛选；不得与标签混用。 */
window.TOPICS = [
  {
    id: "neighboring", label: "推进周边友好合作", color: "#3d8f8a", pageId: "neighboring",
    subs: [
      { id: "neighbor_leaders", label: "周边高层交往" },
      { id: "neighbor_friendship", label: "睦邻友好关系" },
      { id: "neighbor_connectivity", label: "区域互联互通" },
      { id: "neighbor_community", label: "周边命运共同体" }
    ]
  },
  {
    id: "great_power", label: "深化大国沟通协调", color: "#3e5c8f", pageId: "great_power",
    subs: [
      { id: "china_us", label: "中美关系" },
      { id: "china_russia", label: "中俄关系" },
      { id: "china_eu", label: "中欧关系" },
      { id: "other_powers", label: "其他大国关系" }
    ]
  },
  {
    id: "global_south", label: "携手全球南方国家", color: "#7a8f3d", pageId: "global_south",
    subs: [
      { id: "china_africa", label: "中国与非洲" },
      { id: "china_latin", label: "中国与拉美和加勒比" },
      { id: "china_arab", label: "中国与阿拉伯国家" },
      { id: "south_south", label: "南南团结合作" }
    ]
  },
  {
    id: "economic", label: "深化国际经贸合作", color: "#b08a1e", pageId: "economic",
    subs: [
      { id: "opening", label: "高水平对外开放" },
      { id: "bri", label: "共建“一带一路”" },
      { id: "trade_coop", label: "国际经贸合作" },
      { id: "multilateral_trade", label: "多边经贸机制" }
    ]
  },
  {
    id: "governance", label: "推动完善全球治理", color: "#6a4fa3", pageId: "governance",
    subs: [
      { id: "un_multilateral", label: "联合国与多边主义" },
      { id: "governance_initiative", label: "全球治理倡议" },
      { id: "rules_order", label: "国际规则与秩序" },
      { id: "emerging_fields", label: "新兴领域治理" }
    ]
  },
  {
    id: "security", label: "共同应对安全挑战", color: "#8a5a4a", pageId: "security",
    subs: [
      { id: "regional_hotspot", label: "地区热点问题" },
      { id: "mediation", label: "劝和促谈与和平斡旋" },
      { id: "intl_security_coop", label: "国际安全合作" },
      { id: "global_security_initiative", label: "全球安全倡议" }
    ]
  },
  {
    id: "people_exchange", label: "深化中外民心相通", color: "#c07a3a", pageId: "people_exchange",
    subs: [
      { id: "youth_education", label: "教育与青年交流" },
      { id: "culture_civilization", label: "文化与文明交流" },
      { id: "tourism_people", label: "旅游与人员往来" },
      { id: "local_civil", label: "民间与地方交往" }
    ]
  },
  {
    id: "sovereignty", label: "维护国家主权安全", color: "#55606e", pageId: "sovereignty",
    subs: [
      { id: "taiwan", label: "台湾问题" },
      { id: "south_china_sea", label: "南海与海洋权益" },
      { id: "territory", label: "领土与主权问题" },
      { id: "overseas_interests", label: "海外利益保护" }
    ]
  }
];

/* ———— 章节页文案（id 与 TOPICS.id / pageId 一一对应） ———— */
window.NEWS_PANELS = [
  {
    id: "neighboring", title: "推进周边友好合作", color: "#3d8f8a",
    desc: "周边是中国安身立命之所。中国坚持与邻为善、以邻为伴，通过高层交往增进政治互信，通过区域互联互通深化互利合作，推动构建周边命运共同体。",
    meaning: "周边外交以睦邻、安邻、富邻为取向：以高层交往稳定关系方向，以互联互通扩大共同利益，以对话协商维护地区稳定。"
  },
  {
    id: "great_power", title: "深化大国沟通协调", color: "#3e5c8f",
    desc: "大国关系牵动国际格局。中国同主要大国保持战略沟通，推动双边关系稳定发展，在分歧问题上坚持对话而不对抗、结伴而不结盟。",
    meaning: "大国沟通的价值在于管控分歧、扩大合作面；元首会晤与战略对话是把握关系方向的关键环节。"
  },
  {
    id: "global_south", title: "携手全球南方国家", color: "#7a8f3d",
    desc: "中国是发展中国家的一员。中国同非洲、拉美和加勒比、阿拉伯国家加强团结合作，推动南南合作走深走实，共同维护发展中国家正当权益。",
    meaning: "全球南方合作以共同发展为目标：机制化平台承接合作议程，务实项目落实合作成果。"
  },
  {
    id: "economic", title: "深化国际经贸合作", color: "#b08a1e",
    desc: "开放合作是推动世界经济增长的重要动力。中国坚持高水平对外开放，推进共建“一带一路”，维护多边贸易体制，深化双边与多边经贸往来。",
    meaning: "经贸合作把政治共识转化为具体利益：关税安排、投资便利化与多边机制共同构成合作通道。"
  },
  {
    id: "governance", title: "推动完善全球治理", color: "#6a4fa3",
    desc: "全球性挑战需要各国共同应对。中国坚持真正的多边主义，支持联合国发挥核心作用，参与国际规则建设，推动全球治理体系更加公平、包容、有效。",
    meaning: "全球治理参与包括议程设置、规则建设与新兴领域治理三个层面，目标是提升发展中国家的代表性与发言权。"
  },
  {
    id: "security", title: "共同应对安全挑战", color: "#8a5a4a",
    desc: "和平是发展的前提。中国坚持独立自主的和平外交政策，倡导共同、综合、合作、可持续的安全观，积极劝和促谈，推动地区热点问题政治解决。",
    meaning: "安全议题以政治解决为方向：既关注地区热点的缓和，也重视国际安全合作机制的长期建设。"
  },
  {
    id: "people_exchange", title: "深化中外民心相通", color: "#c07a3a",
    desc: "国与国关系的根基在人民。中国推动不同文明交流互鉴，通过青年、教育、文化、旅游和民间交往，增进各国人民之间的理解与友谊。",
    meaning: "民心相通以人的往来为载体：青年交流传承友谊，文化互鉴增进理解，民间交往积累信任。"
  },
  {
    id: "sovereignty", title: "维护国家主权安全", color: "#55606e",
    desc: "国家主权、安全和领土完整是国家生存与发展的根本前提。中国坚定维护国家主权和领土完整，在涉及台湾、南海等重大原则问题上坚持立场。",
    meaning: "主权议题坚持原则立场与对话协商并行：既表明不可让步的底线，也保留通过磋商处理分歧的渠道。"
  },
  { id: "summary", title: "小结", icon: "book", desc: "年度小结与延伸探索", type: "summary" }
];

/* ———— 数据口径（事实来源的元信息） ————
 * today 为统计基准日：晚于该日的事件必须按"计划"处理，不得计入已发生事实。
 * 事件由新闻稿节点规则化导入，主分类与二级分类为编辑规则推断，未经逐条核定。
 * previewAllowPending：预览期允许展示 pending 事件（页面一律标注"待核验"）；
 * 正式发布置为 false，按逻辑稿 §7.5 只展示 published。
 * v15.7：正式版口径，置 false —— 未经核实的条目不出现在读者页面上，
 * 页面也不再显示"待核验"等编辑状态标记；核验字段仍留在数据里供门禁与后续修订使用。
 * 核验口径（v13.0）：A稿"年度热点事件"6 条已由编辑部确认核实，status = published；
 * 其余条目核验前一律为 draft，页面标注"待核验"，不得因门禁或展示需要改为已核实。 */
window.DATA_META = {
  demo: true,
  logic: "新闻逻辑稿（修订版）",
  today: "2026-12-12",
  period: "2026-01-01 至 2026-12-01",
  imported: 53,
  previewAllowPending: false,
  note: "年度热点事件 6 条照录 A稿并已核实（published）；其余事件为新闻文稿节点导入，逐条核验前一律按 draft（初稿）处理，主分类为规则推断。状态枚举：draft / reviewing / verified / published。"
};

/* ———— 图层注册表 ———— */
window.LAYERS = [
  { id: "globe-base",     level: "overview", label: "基础球体",   policy: "solo",       desc: "球体底色与描边" },
  { id: "globe-grid",     level: "overview", label: "经纬网格",   policy: "on",         desc: "30° 经纬网" },
  { id: "globe-land",     level: "overview", label: "陆地剪影",   policy: "on",         desc: "Natural Earth 海岸线（无国界）" },
  { id: "globe-night",    level: "overview", label: "昼夜晨昏",   policy: "auto-night", desc: "实时晨昏阴影半球" },
  { id: "globe-stars",    level: "overview", label: "星空",       policy: "auto-night", desc: "夜间模式的静态星点" },
  { id: "globe-lights",   level: "overview", label: "城市灯光",   policy: "auto-night", desc: "夜间示意灯效（程序化，非卫星影像）" },
  { id: "globe-countries",level: "overview", label: "国家标注",   policy: "on",         desc: "37 国名称锚点" },
  { id: "globe-arcs",     level: "overview", label: "外交航线",   policy: "on",         desc: "北京出发的大圆航线" },
  { id: "globe-pulse",    level: "overview", label: "热力辐射",   policy: "on",         desc: "事件点呼吸脉冲" },
  { id: "atlas-continent",level: "atlas",    label: "大洲分色",   policy: "off",        desc: "七大洲示意性色块（默认关：非新闻区域不修饰）" },
  { id: "atlas-zone",     level: "atlas",    label: "国家分区",   policy: "on",         desc: "37 国按外交分区着色块" },
  { id: "atlas-countries",level: "atlas",    label: "国家标注",   policy: "on",         desc: "国名文字锚点" },
  { id: "atlas-arcs",     level: "atlas",    label: "外交航线",   policy: "on",         desc: "平面航线弧与流光" },
  { id: "atlas-events",   level: "atlas",    label: "事件热点",   policy: "on",         desc: "事件光点" },
  { id: "atlas-maskfill", level: "atlas",    label: "版图填色",   policy: "off",        desc: "标准图逐像素版图蒙版填色（需 country-mask.png 就绪，接口预留）" },
];

/* ———— 新闻草稿摘录：开篇 / 结尾 / 核验事项 ————
 * 正式发布前须按"核验事项"逐条核对，未核实内容不得作为正式事件节点呈现。 */
window.DRAFT_TEXT = {
  lead: "世界正经历深刻复杂的变化。2026年，中国外交以元首外交为战略引领，统筹发展与安全、国内与国际、合作与斗争，在大国关系、周边合作、全球治理、经贸往来、绿色发展和人文交流等领域持续开展工作。",
  closing: "从年初到岁末，一场场元首会晤、一次次重要出访、一系列国际会议，串联起中国与世界交往的年度轨迹。中国外交既服务国家发展和民族振兴，也始终关注世界和平与人类共同福祉。",
  closingLine: "大道不孤，天下一家。",
  verify: [
    "访问性质：区分国事访问、正式访问、工作访问，不统一写作国事访问",
    "访问日期：以外交部正式公布的起止日期为准；报道发布日期不得替代事件日期",
    "会议名称：核对届次、地点、日期与实际出席人员",
    "人物职务：以活动发生时的正式职务为准",
    "政策数据：核对税目、适用国家、贸易额等口径",
    "成果表述：区分倡议、签署、共识、启动与实际成果",
    "主分类唯一：以事件核心议题确定；关联主题须有实际内容依据，不为曝光量加标签",
    "重复事件：同一访问与其间会晤合并为一条核心记录（现标注 relatedIds 的 3 组待人工合并）",
    "年度热点：isAnnualHighlight 由编辑确定，不按新闻热度或发布时间自动产生"
  ]
};

/* ———— 备注层（版权 / 来源 / 用途 / 联系方式，与新闻内容独立） ———— */
window.NOTES = {
  purpose: "课程作业 · 2026 中国外交融媒体数据新闻交互 Demo（非商业用途）",
  author: "Ebi",
  contacts: [
    "作者：Ebi（课程作业小组）",
    "联系邮箱：待补充",
    "版权声明：页面文字与交互设计归作者所有；底图数据来自 Natural Earth（公有领域）"
  ]
};

/* ———— 3D 地球与时间线的同步配置 ———— */
window.SYNC = {
  enabled: true,
  duration: 1200,
  playingDuration: 620,
  debounceMs: 200,
  respectDrag: true,
  eastward: true,
  latLimit: 55
};

/* 版图蒙版接口（正式启用条件：assets/country-mask.png 存在且 maskReady=true；
 * 蒙版为标准图逐像素分割产物，国界以底图自身红像素为准，绝不由程序自绘。） */
window.MASKCONFIG = { enabled: false, file: "assets/country-mask.png", scale: 0.75 };

/* ———— 夜间城市灯光示意点（{lon, lat, s} s=0..1 强度；无文字标注） ———— */
window.CITY_LIGHTS = [
  { lon: -46.63, lat: -23.55, s: 0.9 },
  { lon: 106.85, lat: -6.21, s: 0.85 },
  { lon: 103.82, lat: 1.35, s: 0.8 },
  { lon: 100.5, lat: 13.75, s: 0.8 },
  { lon: 72.88, lat: 19.08, s: 0.9 },
  { lon: -99.13, lat: 19.43, s: 0.85 },
  { lon: 113.55, lat: 22.2, s: 0.7 },
  { lon: 114.17, lat: 22.32, s: 0.9 },
  { lon: 114.06, lat: 22.54, s: 0.9 },
  { lon: 88.36, lat: 22.57, s: 0.8 },
  { lon: 113.26, lat: 23.13, s: 0.95 },
  { lon: 121.56, lat: 25.03, s: 0.8 },
  { lon: 102.83, lat: 25.04, s: 0.5 },
  { lon: 55.27, lat: 25.2, s: 0.8 },
  { lon: 77.21, lat: 28.61, s: 0.9 },
  { lon: 106.55, lat: 29.56, s: 0.8 },
  { lon: 91.11, lat: 29.65, s: 0.35 },
  { lon: 31.24, lat: 30.04, s: 0.8 },
  { lon: 120.16, lat: 30.27, s: 0.75 },
  { lon: 104.07, lat: 30.57, s: 0.8 },
  { lon: 114.3, lat: 30.59, s: 0.75 },
  { lon: 121.47, lat: 31.23, s: 1 },
  { lon: 118.8, lat: 32.06, s: 0.7 },
  { lon: -118.24, lat: 34.05, s: 0.9 },
  { lon: 108.94, lat: 34.34, s: 0.7 },
  { lon: 135.5, lat: 34.69, s: 0.85 },
  { lon: 113.65, lat: 34.76, s: 0.65 },
  { lon: 139.69, lat: 35.69, s: 1 },
  { lon: 126.98, lat: 37.57, s: 0.9 },
  { lon: -77.04, lat: 38.9, s: 0.85 },
  { lon: 117.2, lat: 39.08, s: 0.6 },
  { lon: 116.4, lat: 39.9, s: 1 },
  { lon: -74.01, lat: 40.71, s: 1 },
  { lon: 28.98, lat: 41.01, s: 0.85 },
  { lon: 123.43, lat: 41.8, s: 0.6 },
  { lon: 76.89, lat: 43.24, s: 0.5 },
  { lon: 87.62, lat: 43.83, s: 0.45 },
  { lon: 126.53, lat: 45.8, s: 0.55 },
  { lon: 2.35, lat: 48.86, s: 0.9 },
  { lon: -0.13, lat: 51.51, s: 0.9 },
  { lon: 13.4, lat: 52.52, s: 0.8 },
  { lon: 37.62, lat: 55.75, s: 0.9 }
];

/* ———— 事件数据 ————
 * 精简书写 + load 时归一化：policy = 主分类（唯一），sub = 二级分类，
 * cats = 关联主题，tags = 内容标签，imp = 年度重要程度（1 最高，缺省 3），
 * hl = 年度热点，rel = 关联事件（同一访问与其间会晤互链，§5.1），
 * dateEnd / dateLabel = 多日活动的结束日期与编辑展示写法，loc = 地点展示名，
 * summary / content / impact = 导语 / 正文 / 意义，verified + verifyNote = 核验状态与依据。
 * 缺省值（region=多边 / type=外交 / weight=0.7 / source=待核验通稿）在归一化时补齐。 */

/* A稿《年度外交专题》"年度热点事件"的来源与核验依据：只用于下面标注 hl 的 6 条。
 * A稿未附具体报道链接，url 留空、页面显示"原文链接待补充"，不以媒体首页顶替。 */
const A_SRC = { media: "A稿《年度外交专题》· 年度热点事件", date: "", url: "", status: "verified" };
const A_NOTE = "照录 A稿“年度热点事件”原文，编辑部确认已核实（2026-12-12）";
/* A稿「八大主题」的年度事件：同样照录原文，无具体链接 */
const B_SRC = { media: "A稿《年度外交专题》· 八大主题", date: "", url: "", status: "verified" };
const B_NOTE = "照录 A稿「八大主题」所述年度事件原文（用户确认内容已审）";

window.DATA = [
  { id: "d20260101-1", date: "2026-01-01", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "economic", sub: "opening", title: "进口关税政策调整" },
  { id: "d20260107-2", date: "2026-01-07", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "people_exchange", sub: "youth_education", cats: ["great_power"], tags: ["headline_diplomacy"], imp: 2, title: "习近平复信美国青少年教育交流团师生" },
  { id: "d20260101-4", date: "2026-01-01", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "people_exchange", sub: "culture_civilization", cats: ["people_exchange"], imp: 2, title: "2026年中非人文交流年启动",
    summary: "2026年“中非人文交流年”开幕式在埃塞俄比亚亚的斯亚贝巴非盟总部举行。中非双方围绕文化、教育、青年、媒体和民间交往开展系列活动，进一步拓展人文合作。",
    dateLabel: "1月8日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20260116-3", date: "2026-01-16", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "governance", sub: "un_multilateral", tags: ["headline_diplomacy"], title: "习近平向外国新任驻华大使发表讲话" },
  { id: "d20260201-5", date: "2026-02-01", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "global_south", sub: "china_latin", tags: ["headline_diplomacy"], imp: 2, type: "访问", title: "乌拉圭总统奥尔西访华" },
  { id: "d20260214-6", date: "2026-02-14", place: { name: "慕尼黑", lon: 11.6, lat: 48.1, region: "大国" }, policy: "security", sub: "intl_security_coop", cats: ["great_power"], imp: 2, title: "慕尼黑安全会议相关外交活动" },
  { id: "d20260308-7", date: "2026-03-08", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "governance", sub: "rules_order", imp: 2, title: "王毅在两会记者会上阐述中国外交政策" },
  { id: "d20260326-8", date: "2026-03-26", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "economic", sub: "multilateral_trade", cats: ["governance"], tags: ["tariff"], imp: 2, title: "世贸组织第十四届部长级会议" },
  { id: "d20260328-9", date: "2026-03-28", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "sovereignty", sub: "south_china_sea", cats: ["security"], imp: 2, title: "中菲南海问题双边磋商机制会议" },
  { id: "d20260330-10", date: "2026-03-30", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "sovereignty", sub: "taiwan", imp: 2, title: "涉台反制相关外交行动" },
  { id: "d20260414-11", date: "2026-04-14", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_leaders", tags: ["headline_diplomacy"], imp: 1, type: "访问", title: "越共中央总书记、国家主席苏林访华",
    cats: ["neighboring"],
    summary: "越共中央总书记、国家主席苏林对中国进行国事访问。习近平主席同苏林举行会谈，双方围绕中越关系和共同关心的国际地区问题深入交换意见。",
    dateLabel: "4月14日至17日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE,
    content: "访问期间，双方签署两党合作计划等文件，并就铁路、海关、传统医药教育等领域合作达成安排。" },
  { id: "d20260415-12", date: "2026-04-15", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "people_exchange", sub: "youth_education", cats: ["neighboring"], tags: ["youth"], title: "中越青年代表交流活动" },
  { id: "d20260416-13", date: "2026-04-16", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "global_south", sub: "china_africa", tags: ["headline_diplomacy"], imp: 2, type: "访问", title: "莫桑比克总统查波访华" },
  { id: "d20260429-14", date: "2026-04-29", place: { name: "上海", lon: 121.5, lat: 31.2 }, policy: "neighboring", sub: "neighbor_connectivity", tags: ["sco", "green_development"], title: "上海合作组织绿色和可持续发展论坛" },
  { id: "d20260501-15", date: "2026-05-01", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "economic", sub: "opening", cats: ["global_south","economic"], tags: ["tariff"], imp: 2, title: "对部分非洲国家实施零关税政策",
    summary: "中国对53个非洲建交国全面实施零关税举措，为非洲特色商品进入中国市场提供更多便利。南非鲜苹果成为首批享惠进口商品，肯尼亚牛油果、埃及鲜橙等产品也陆续进入中国市场。",
    dateLabel: "5月1日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20260511-16", date: "2026-05-11", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_leaders", title: "中塔高层交往" },
  /* —— 年度热点事件（A稿 §二，6 条，已核实）：文字、日期、地点、年度意义照录原文 ——
   * 同一访问与其间会晤合并为一条记录：旧 d20260514-18 / d20260924-42 / d20261201-56 并入访问本身。 */
  { id: "d20260513-17", date: "2026-05-13", dateEnd: "2026-05-15", dateLabel: "5月13日至15日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "great_power", sub: "china_us", tags: ["headline_diplomacy"], imp: 1, hl: true, weight: 1, type: "国事访问", rel: ["d20260923-41"], source: A_SRC, verified: true, verifyNote: A_NOTE,
    title: "特朗普时隔9年再次访华",
    summary: "应国家主席习近平邀请，美国总统特朗普对中国进行国事访问。5月14日，习近平主席同特朗普总统举行会谈，就中美关系以及世界和平发展的重大问题深入交换意见。",
    content: "双方赞同将构建“中美建设性战略稳定关系”作为中美关系新定位，并同意通过会晤、通话和互致信函等方式保持密切联系。",
    impact: "美国总统时隔9年再次访华，中美双方就两国关系发展方向达成新的共识，为未来一段时期中美关系发展提供战略指引。",
    cats: ["great_power"] },
  { id: "d20260520-19", date: "2026-05-19", dateEnd: "2026-05-20", dateLabel: "5月19日至20日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "great_power", sub: "china_russia", tags: ["headline_diplomacy"], imp: 1, hl: true, weight: 1, type: "国事访问", source: A_SRC, verified: true, verifyNote: A_NOTE,
    title: "普京访华，中俄元首举行会谈",
    summary: "俄罗斯总统普京对中国进行国事访问。习近平主席同普京举行会谈，双方一致同意《中俄睦邻友好合作条约》继续延期。",
    content: "访问期间，两国发表《关于进一步加强全面战略协作、深化睦邻友好合作的联合声明》和《关于倡导世界多极化和新型国际关系的联合声明》，并共同出席2026—2027年“中俄教育年”开幕式，见证签署经贸、科技、交通等领域合作文件。",
    impact: "中俄通过条约延期和多领域合作文件，进一步巩固新时代全面战略协作伙伴关系，为两国关系长期稳定发展提供制度保障。",
    cats: ["great_power","people_exchange"] },
  { id: "d20260524-20", date: "2026-05-24", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "great_power", sub: "china_eu", tags: ["headline_diplomacy"], type: "访问", title: "塞尔维亚总统武契奇访华" },
  { id: "d20260525-21", date: "2026-05-25", place: { name: "伊斯兰堡", lon: 73.1, lat: 33.7, region: "周边" }, policy: "neighboring", sub: "neighbor_leaders", tags: ["headline_diplomacy"], imp: 2, title: "习近平会见巴基斯坦总理夏巴兹" },
  { id: "d20260602-22", date: "2026-06-02", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_leaders", tags: ["headline_diplomacy"], imp: 2, type: "访问", title: "老挝人民革命党中央委员会总书记、国家主席通伦访华" },
  { id: "d20260605-23", date: "2026-06-05", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_community", imp: 2, rel: ["d20260602-22"], title: "中老命运共同体相关联合声明" },
  { id: "d20260608-24", date: "2026-06-08", place: { name: "平壤", lon: 125.8, lat: 39, region: "周边" }, policy: "neighboring", sub: "neighbor_leaders", tags: ["headline_diplomacy"], imp: 1, type: "出访", weight: 1, title: "习近平对朝鲜进行国事访问" },
  { id: "d20260617-25", date: "2026-06-17", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "governance", sub: "governance_initiative", imp: 2, title: "全球治理白皮书发布",
    cats: ["governance"],
    summary: "国务院新闻办公室发布《构建更加公正合理的全球治理体系：中国的理念、倡议与行动》白皮书，系统阐述全球治理倡议的核心理念、原则立场和实践方向，强调主权平等、国际法治、多边主义、以人为本和行动导向。",
    dateLabel: "6月17日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20260712-26", date: "2026-07-12", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "sovereignty", sub: "south_china_sea", imp: 2, title: "南海仲裁案相关外交表态",
    cats: ["sovereignty"],
    summary: "外交部就有关国家炒作南海仲裁案裁决出台十年发表声明，重申中国对南海诸岛及相关海域拥有主权和相关权益，指出所谓仲裁裁决非法、无效，不具有法律约束力。",
    dateLabel: "7月12日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20260723-27", date: "2026-07-23", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "economic", sub: "trade_coop", title: "上半年经贸合作情况发布" },
  { id: "d20260724-28", date: "2026-07-24", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "governance", sub: "emerging_fields", cats: ["economic"], tags: ["green_development", "un"], title: "联合国大会全球能源转型对话会" },
  { id: "d20260727-29", date: "2026-07-27", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "great_power", sub: "china_eu", tags: ["headline_diplomacy"], type: "访问", title: "斯洛伐克总统佩列格里尼访华" },
  { id: "d20260731-30", date: "2026-07-31", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "sovereignty", sub: "south_china_sea", imp: 2, title: "黄岩岛相关外交表态" },
  { id: "d20260813-31", date: "2026-08-13", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "governance", sub: "emerging_fields", tags: ["green_development"], title: "“十五五”时期美丽中国建设和绿色低碳转型相关发布会" },
  { id: "d20260816-32", date: "2026-08-16", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "global_south", sub: "china_latin", tags: ["headline_diplomacy"], imp: 2, type: "访问", title: "厄瓜多尔总统诺沃亚访华" },
  { id: "d20260818-33", date: "2026-08-18", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "global_south", sub: "china_arab", tags: ["headline_diplomacy"], imp: 2, type: "访问", title: "约旦国王阿卜杜拉二世访华" },
  { id: "d20260820-34", date: "2026-08-20", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_leaders", cats: ["great_power"], imp: 2, title: "中韩战略对话" },
  { id: "d20260830-35", date: "2026-08-30", place: { name: "比什凯克", lon: 74.6, lat: 42.9, region: "周边" }, policy: "neighboring", sub: "neighbor_leaders", tags: ["headline_diplomacy"], imp: 1, type: "出访", weight: 1, title: "习近平对吉尔吉斯斯坦进行国事访问",
    summary: "访问期间，中吉发表关于高质量发展新时代全面战略伙伴关系的联合宣言，签署《中华人民共和国和吉尔吉斯共和国永久睦邻友好合作条约》。",
    content: "",
    impact: "",
    dateLabel: "8月30日至9月3日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20260901-36", date: "2026-09-01", place: { name: "比什凯克", lon: 74.6, lat: 42.9 }, policy: "neighboring", sub: "neighbor_community", tags: ["headline_diplomacy", "sco"], imp: 1, weight: 1, title: "上海合作组织成员国元首理事会第二十六次会议及相关活动",
    summary: "习近平主席出席在吉尔吉斯斯坦比什凯克举行的上海合作组织峰会，并对吉尔吉斯斯坦、埃及进行国事访问。",
    content: "",
    impact: "",
    dateLabel: "8月30日至9月3日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20260902-37", date: "2026-09-02", place: { name: "开罗", lon: 31.2, lat: 30, region: "发展中国家" }, policy: "global_south", sub: "china_arab", tags: ["headline_diplomacy"], imp: 1, type: "出访", weight: 1, title: "习近平对埃及进行国事访问",
    summary: "习近平主席还同埃及总统塞西举行会谈，双方发表进一步深化全面战略伙伴关系的联合声明。",
    content: "",
    impact: "",
    dateLabel: "8月30日至9月3日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20260903-38", date: "2026-09-03", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "sovereignty", sub: "territory", tags: ["anniversary"], imp: 2, title: "纪念中国人民抗日战争暨世界反法西斯战争胜利" },
  { id: "d20260908-39", date: "2026-09-08", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "economic", sub: "opening", title: "中国国际投资贸易洽谈会" },
  { id: "d20260913-40", date: "2026-09-13", place: { name: "新德里", lon: 77.21, lat: 28.61 }, policy: "governance", sub: "un_multilateral", cats: ["global_south","governance"], tags: ["brics"], imp: 1, weight: 1, title: "金砖国家领导人第十八次会晤",
    summary: "金砖国家领导人第十八次会晤在印度新德里举行。与会各方围绕全球治理、经济合作和发展中国家共同关切交换意见，并通过《金砖国家领导人第十八次会晤新德里宣言》。",
    dateLabel: "9月12日至13日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20260923-41", date: "2026-09-23", dateEnd: "2026-09-25", dateLabel: "9月23日至25日", place: { name: "华盛顿", lon: -77.04, lat: 38.9, region: "大国" }, loc: "美国 · 华盛顿", policy: "great_power", sub: "china_us", cats: ["great_power","security"], tags: ["headline_diplomacy"], imp: 1, hl: true, weight: 1, type: "国事访问", rel: ["d20260513-17"], source: A_SRC, verified: true, verifyNote: A_NOTE,
    title: "习近平主席对美国进行国事访问",
    summary: "国家主席习近平对美国进行国事访问，同美国总统特朗普举行会谈。双方围绕中美关系及重大国际地区问题深入交换意见，达成八点成果共识。",
    content: "成果涉及中美关系新定位、APEC和二十国集团合作、伊朗核问题及国际水道、经贸磋商、禁毒执法、人工智能对话等领域。",
    impact: "此访进一步明确中美关系的发展方向，为双方管控分歧、扩大合作和保持高层沟通提供新的战略指引。" },
  { id: "d20260929-43", date: "2026-09-29", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "governance", sub: "emerging_fields", tags: ["green_development"], title: "中国环境与发展国际合作委员会年会" },
  { id: "d20261012-44", date: "2026-10-12", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "global_south", sub: "china_africa", tags: ["headline_diplomacy"], imp: 2, type: "访问", title: "博茨瓦纳总统博科访华" },
  { id: "d20261021-45", date: "2026-10-21", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "governance", sub: "emerging_fields", tags: ["green_development"], title: "中国应对气候变化政策与行动年度报告发布" },
  { id: "d20261023-46", date: "2026-10-23", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "governance", sub: "governance_initiative", imp: 2, title: "全球治理论坛（雄安）",
    cats: ["governance"],
    summary: "2026全球治理论坛在河北雄安新区开幕，主题为“重建信心与合作：百年变局与改革完善全球治理”。习近平主席向论坛致信，外交部长王毅出席开幕式并发表主旨讲话。论坛围绕全球治理体系改革、多边主义和国际合作展开交流。",
    dateLabel: "10月23日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20261027-47", date: "2026-10-27", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "great_power", sub: "china_eu", tags: ["headline_diplomacy"], imp: 2, type: "访问", title: "德国总统施泰因迈尔访华" },
  { id: "d20261101-48", date: "2026-11-01", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "global_south", sub: "china_arab", tags: ["headline_diplomacy"], type: "访问", title: "阿曼苏丹海赛姆访华",
    cats: ["global_south"],
    summary: "阿曼苏丹海赛姆对中国进行国事访问。习近平主席同海赛姆举行会谈，双方发表《关于深化中阿战略伙伴关系的联合声明》。这是中阿建交48年来阿曼国家元首首次访华。",
    dateLabel: "11月1日至2日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20261101-54", date: "2026-11-01", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "governance", sub: "emerging_fields", cats: ["economic"], tags: ["green_development", "un"], imp: 2, title: "联合国气候变化大会（COP31）" },
  { id: "d20261103-49", date: "2026-11-03", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "global_south", sub: "china_africa", tags: ["headline_diplomacy"], type: "访问", title: "加蓬总统恩圭马访华",
    cats: ["global_south"],
    summary: "加蓬总统恩圭马对中国进行国事访问并出席第九届中国国际进口博览会。双方发表关于构建新时代中加命运共同体的联合声明，就经贸、矿业、数字经济、绿色发展和全球治理等领域合作交换意见。",
    dateLabel: "11月3日至7日",
    verified: true,
    source: B_SRC,
    verifyNote: B_NOTE },
  { id: "d20261106-50", date: "2026-11-06", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "people_exchange", sub: "youth_education", cats: ["great_power"], tags: ["headline_diplomacy", "youth"], title: "习近平复信澳大利亚青年学生" },
  { id: "d20261118-51", date: "2026-11-18", dateEnd: "2026-11-19", dateLabel: "11月18日至19日", place: { name: "深圳", lon: 114.06, lat: 22.54 }, policy: "economic", sub: "multilateral_trade", cats: ["governance"], tags: ["headline_diplomacy", "apec"], imp: 1, hl: true, weight: 1, type: "多边会议", rel: ["d20261119-52"], source: A_SRC, verified: true, verifyNote: A_NOTE,
    title: "亚太经合组织第三十三次领导人非正式会议在深圳举行",
    summary: "中国担任2026年亚太经合组织东道主，举办第三十三次领导人非正式会议。会议以“建设亚太共同体，促进共同繁荣”为主题，国家主席习近平出席会议并发表重要讲话。",
    content: "会议形成《APEC领导人关于建设亚太共同体的深圳展望》《APEC贸易数字化合作框架（2027—2030）》《APEC互联互通蓝图》《APEC关于亚太地区新兴技术促进就业和繁荣的声明》等重要成果文件。",
    impact: "中国通过主办APEC会议，推动亚太地区深化贸易、数字经济、科技创新和区域互联互通合作，为亚太共同体建设注入新的动力。" },
  { id: "d20261119-52", date: "2026-11-19", dateLabel: "11月19日", place: { name: "深圳", lon: 114.06, lat: 22.54 }, policy: "great_power", sub: "other_powers", cats: ["great_power","security"], tags: ["headline_diplomacy"], imp: 1, hl: true, weight: 1, type: "元首会晤", rel: ["d20261118-51"], source: A_SRC, verified: true, verifyNote: A_NOTE,
    title: "中俄美元首在深圳举行历史性会晤",
    summary: "国家主席习近平同俄罗斯总统普京、美国总统特朗普举行中俄美元首会晤。三国元首围绕当前国际形势、世界和平和大国关系战略稳定等问题深入交换意见。",
    content: "会晤后，三国元首发表《中俄美元首和平宣言》，就推动联合国改革、能源供应稳定、国家官员豁免以及核风险防范等问题表达共同立场。",
    impact: "三个联合国安理会常任理事国领导人首次举行面对面会晤，为大国沟通协调和国际战略稳定提供新的外交实践。" },
  { id: "d20261123-53", date: "2026-11-23", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "security", sub: "regional_hotspot", cats: ["global_south"], imp: 2, title: "声援巴勒斯坦人民国际日相关活动" },
  { id: "d20261201-55", date: "2026-12-01", dateLabel: "12月1日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_leaders", tags: ["headline_diplomacy"], imp: 1, hl: true, weight: 1, type: "国事访问", source: A_SRC, verified: true, verifyNote: A_NOTE,
    title: "金正恩对中国进行国事访问",
    summary: "朝鲜劳动党总书记、国务委员长金正恩对中国进行国事访问，同习近平主席举行会谈。",
    content: "双方围绕中朝关系及共同关心的国际和地区问题深入交换意见，就保持高水平高层交往、深化务实合作和加强人文交流达成新的重要共识。",
    impact: "此访是2026年中朝高层交往的重要节点。年内两国最高领导人实现互访，体现了双方继续巩固和发展传统友好关系的意愿。" }
,
  { id: "a20260615-1", date: "2026-06-15", dateLabel: "6月15日至19日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_leaders", cats: ["neighboring"], imp: 2, type: "访问", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "缅甸领导人敏昂莱访华",
    summary: "缅甸领导人敏昂莱对中国进行访问。双方发表关于构建中缅命运共同体的联合声明，强调深化政治互信、经贸合作和互联互通，推动中缅关系持续发展。",
    impact: "" },
  { id: "a20260622-1", date: "2026-06-22", dateLabel: "6月22日至26日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_leaders", cats: ["neighboring","economic","sovereignty"], imp: 2, type: "访问", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "孟加拉国总理塔里克·拉赫曼访华",
    summary: "孟加拉国总理塔里克·拉赫曼对中国进行正式访问，并出席第十七届夏季达沃斯论坛。双方发表联合公报，同意构建新时代中孟命运共同体，建立外长战略对话机制，深化共建“一带一路”合作。",
    impact: "" },
  { id: "a20260722-1", date: "2026-07-22", dateLabel: "7月22日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_connectivity", cats: ["neighboring","security"], imp: 2, type: "多边会议", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "中国—东盟外长会就地区局势和能源合作发表联合声明",
    summary: "中国与东盟国家围绕中东局势对地区的影响、能源安全和区域合作等问题交换意见，发表关于应对中东局势演变对本地区影响及加强区域能源合作的联合声明。",
    impact: "" },
  { id: "a20260825-1", date: "2026-08-25", dateLabel: "8月25日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "neighboring", sub: "neighbor_community", cats: ["neighboring","sovereignty"], imp: 2, type: "磋商", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "中印边界问题特别代表举行第25次会晤",
    summary: "中共中央政治局委员、中央外办主任王毅同印度国家安全顾问多瓦尔举行会晤。双方围绕边界问题和两国关系深入交换意见，并达成八点成果共识，包括成立划界专家小组和边境管控工作小组，继续通过外交渠道推动边界问题妥善处理。",
    impact: "" },
  { id: "a20261130-1", date: "2026-11-30", dateLabel: "11月30日至12月2日", place: { name: "南京", lon: 118.8, lat: 32.06 }, policy: "neighboring", sub: "neighbor_connectivity", cats: ["neighboring","people_exchange"], imp: 2, type: "论坛", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "第十三届中国—中亚合作论坛在南京举行",
    summary: "第十三届中国—中亚合作论坛和第四届中国—哈萨克斯坦地方合作论坛在南京举行，约600名中国和中亚各界嘉宾参加。论坛围绕基础设施、能源、产业投资、数字经济、农业、旅游和人文交流等领域展开讨论，并发布《南京倡议》。",
    impact: "" },
  { id: "a20261008-1", date: "2026-10-08", dateLabel: "10月8日至9日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "great_power", sub: "china_eu", cats: ["great_power"], imp: 2, type: "磋商", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "中欧贸易投资磋商机制第二次例会举行",
    summary: "中国商务部部长王文涛与欧盟委员会贸易和经济安全委员谢夫乔维奇在北京共同主持中欧贸易投资磋商机制第二次例会。双方围绕贸易和投资平衡、出口管制、知识产权、世界贸易组织改革等议题深入磋商，形成16项成果共识。",
    content: "此次磋商体现了中欧通过对话协商处理经贸分歧、维护双方合作关系的努力。",
    impact: "" },
  { id: "a20261118-1", date: "2026-11-18", dateLabel: "11月18日", place: { name: "深圳", lon: 114.06, lat: 22.54 }, policy: "great_power", sub: "china_russia", cats: ["great_power"], imp: 2, type: "会见", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "习近平会见俄罗斯总统普京",
    summary: "APEC深圳会议期间，习近平主席会见普京总统，双方就中俄关系和共同关心的国际地区问题交换意见。",
    impact: "" },
  { id: "a20260108-1", date: "2026-01-08", dateLabel: "1月8日", place: { name: "亚的斯亚贝巴", lon: 38.75, lat: 9.03 }, policy: "global_south", sub: "china_africa", cats: ["global_south","security","sovereignty"], imp: 2, type: "对话", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "中国—非盟第九次战略对话举行",
    summary: "中共中央政治局委员、外交部长王毅在埃塞俄比亚亚的斯亚贝巴同非盟委员会主席优素福举行中国—非盟第九次战略对话。双方围绕中非现代化合作、全球治理、对非零关税举措及非洲之角和平发展等议题交换意见。",
    impact: "" },
  { id: "a20260901-1", date: "2026-09-01", dateLabel: "9月1日至4日", place: { name: "乌鲁木齐", lon: 87.62, lat: 43.83 }, policy: "global_south", sub: "china_latin", cats: ["global_south","people_exchange"], imp: 2, type: "参访", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "拉美和加勒比国家驻华使节代表团访问新疆",
    summary: "外交部拉美司组织拉美和加勒比国家驻华使节代表团赴新疆参访，来自20个国家的外交官参加。代表团先后访问乌鲁木齐、喀什和昌吉，了解当地经济社会发展、文化生活和对外合作情况。",
    impact: "" },
  { id: "a20261101-1", date: "2026-11-01", dateLabel: "11月1日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "economic", sub: "trade_coop", cats: ["economic"], imp: 2, type: "协定生效", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "中国—秘鲁自贸协定升级议定书正式生效",
    summary: "中国—秘鲁自贸协定升级议定书正式生效，进一步拓展双方在服务贸易、投资、电子商务、海关程序和全球供应链等领域的合作空间。",
    impact: "" },
  { id: "a20261105-1", date: "2026-11-01", dateLabel: "11月", place: { name: "上海", lon: 121.5, lat: 31.2 }, policy: "economic", sub: "opening", cats: ["economic"], imp: 2, type: "展会", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "第九届中国国际进口博览会举行",
    summary: "第九届中国国际进口博览会在上海举行，继续发挥国际采购、投资促进和人文交流平台作用。按一年计，本届进博会意向成交额达854.5亿美元，较上届增长2.3%。",
    impact: "" },
  { id: "a20261201-1", date: "2026-12-01", dateLabel: "12月1日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "economic", sub: "trade_coop", cats: ["economic"], imp: 2, type: "协定生效", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "中国—东盟自贸区3.0版升级议定书正式生效",
    summary: "中国—东盟自贸区3.0版升级议定书正式生效。升级内容拓展至数字经济、绿色经济、标准合作和产供链互联互通等新兴领域，推动中国—东盟经贸合作从传统市场开放向规则标准融合迈进。",
    impact: "" },
  { id: "a20260716-1", date: "2026-07-16", dateLabel: "7月16日", place: { name: "上海", lon: 121.5, lat: 31.2 }, policy: "governance", sub: "emerging_fields", cats: ["governance"], imp: 2, type: "多边机制", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "世界人工智能合作组织成立协定在上海签署",
    summary: "世界人工智能合作组织成立协定签署仪式在上海举行。来自29个国家的代表签署协定，成为创始成员国。该组织是独立的政府间国际组织，总部设在上海，旨在促进人工智能国际合作和全球治理。",
    impact: "" },
  { id: "a20260717-1", date: "2026-07-17", dateLabel: "7月17日至20日", place: { name: "上海", lon: 121.5, lat: 31.2 }, policy: "governance", sub: "emerging_fields", cats: ["governance"], imp: 2, type: "会议", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "世界人工智能大会暨人工智能全球治理高级别会议举行",
    summary: "世界人工智能大会暨人工智能全球治理高级别会议在上海举行。大会围绕人工智能技术创新、产业发展、风险治理和国际合作展开交流，推动各国政府、科研机构和企业加强合作。",
    impact: "" },
  { id: "a20261110-1", date: "2026-11-01", dateLabel: "11月上中旬", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "security", sub: "mediation", cats: ["security"], imp: 2, type: "斡旋", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "中国政府特使集中访问中东和非洲之角七国",
    summary: "中国政府中东问题特使翟隽、非洲事务特别代表刘显法、外交部非洲之角事务特使胡长春分别赴伊朗、阿曼、沙特、埃塞俄比亚、吉布提、埃及和厄立特里亚访问，围绕地区热点问题开展外交沟通，推动劝和促谈、缓局降温。",
    impact: "" },
  { id: "a20261028-1", date: "2026-10-28", dateLabel: "10月28日至11月3日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "people_exchange", sub: "youth_education", cats: ["people_exchange"], imp: 2, type: "交流活动", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "第十届中非青年大联欢举行",
    summary: "第十届中非青年大联欢在北京、陕西举行。来自50个中非合作论坛非方成员国及非盟等机构的60多名非方青年代表参加活动，走进北京、延安和西安，参访历史文化地标、红色教育基地、高等院校和科技企业，开展青年交流。",
    impact: "" }
,
  { id: "a20260108-2", date: "2026-01-08", dateLabel: "1月8日", place: { name: "亚的斯亚贝巴", lon: 38.75, lat: 9.03 }, policy: "sovereignty", sub: "taiwan", cats: [], imp: 2, type: "声明", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "非盟重申坚定奉行一个中国原则",
    summary: "中国—非盟第九次战略对话联合新闻公报中，非盟方面重申坚定奉行一个中国原则，明确世界上只有一个中国，台湾是中国领土不可分割的一部分，中华人民共和国政府是代表全中国的唯一合法政府。",
    impact: ""
  },
  { id: "a20260626-1", date: "2026-06-26", dateLabel: "6月26日", place: { name: "北京", lon: 116.4, lat: 39.9 }, policy: "sovereignty", sub: "taiwan", cats: [], imp: 2, type: "声明", source: B_SRC, verified: true, verifyNote: B_NOTE,
    title: "中孟联合公报重申一个中国原则",
    summary: "中国与孟加拉国发表联合公报。孟方重申坚定恪守一个中国原则，明确台湾是中国领土不可分割的一部分，支持中国实现国家统一。",
    impact: ""
  }
];


/* ———— 外交航线（v14.1）：每条新闻至少一条双向航线，没有固定起点 ————
 * 写法：["参与方", ...]，节点为该国首都；"@城市" 指定主办地（默认北京），"@place" 表示主办地就是事件发生地
 * （在国外举办的事件用它，中国写作参与方 "中国"，不再充当起点）；
 * 小写单词为国际组织 id，展开为该组织会员国。ROUTE_NODES 收录 COUNTRIES 之外的国家（首都名 + 坐标）与主办城市；
 * 页面上的航线文字写作「主办地—参与方首都」。
 * 已核实 6 条据 A稿原文；其余 47 条按标题与主题做规则推断，均待编辑部核验。 */
/* ———— 结语（A稿第四部分原文照录，结尾页使用） ———— */
window.OUTRO = {
  title: "中国与世界：迈向共同未来",
  lines: ["2026年的中国外交，是在复杂国际环境中持续寻求合作、推动发展、维护和平的一年。","从周边友好合作到大国沟通协调，从携手全球南方到深化国际经贸往来，从参与全球治理到共同应对安全挑战，中国外交始终面对一个重要命题：如何在世界变局中维护自身发展，同时为世界和平与繁荣创造更多合作空间。","这一年的外交实践表明，国家之间既有差异，也有共同利益；既存在分歧，也拥有合作的可能。无论是推动区域经济合作、扩大市场开放，还是参与人工智能治理、应对气候变化、促进人文交流，都需要各国以平等、尊重和合作的态度共同面对。","中国将继续坚持独立自主的和平外交政策，坚定维护国家主权、安全和发展利益，积极参与全球治理，推动建设开放型世界经济，深化同各国人民的友好交往。","大道不孤，天下一家。","面向未来，中国愿同世界各国一道，在合作中增进互信，在发展中创造机遇，在交流中凝聚共识，携手推动构建人类命运共同体。"]
};

window.ROUTE_NODES = { "亚的斯亚贝巴": [38.75, 9.03, "亚的斯亚贝巴"], "南京": [118.8,32.06], "雄安": [115.97,38.99], "乌鲁木齐": [87.62,43.83], "秘鲁": [-77.04,-12.05,"利马"], "孟加拉国": [90.4,23.81,"达卡"], "缅甸": [96.16,16.87,"内比都"],
  "上海": [121.5, 31.2], "深圳": [114.06, 22.54],
  "朝鲜": [125.8, 39.0, "平壤"], "老挝": [102.6, 17.97, "万象"], "吉尔吉斯斯坦": [74.6, 42.9, "比什凯克"], "塔吉克斯坦": [68.79, 38.56, "杜尚别"],
  "乌拉圭": [-56.2, -34.9, "蒙得维的亚"], "莫桑比克": [32.57, -25.97, "马普托"], "塞尔维亚": [20.46, 44.8, "贝尔格莱德"], "斯洛伐克": [17.11, 48.15, "布拉迪斯拉发"],
  "约旦": [35.93, 31.95, "安曼"], "厄瓜多尔": [-78.47, -0.18, "基多"], "博茨瓦纳": [25.91, -24.65, "哈博罗内"], "阿曼": [58.4, 23.6, "马斯喀特"], "加蓬": [9.45, 0.39, "利伯维尔"]
};
window.ROUTES = {
  "a20260626-1": ["孟加拉国"],
  "a20260108-2": ["@亚的斯亚贝巴","中国"],
  "a20260615-1": ["缅甸"],
  "a20260622-1": ["孟加拉国"],
  "a20260722-1": ["新加坡","马来西亚","泰国","越南","印度尼西亚","菲律宾"],
  "a20260825-1": ["印度"],
  "a20261130-1": ["@南京","哈萨克斯坦","吉尔吉斯斯坦","塔吉克斯坦"],
  "a20261008-1": ["德国","法国"],
  "a20261118-1": ["@深圳","俄罗斯"],
  "a20260108-1": ["@亚的斯亚贝巴","中国"],
  "a20260901-1": ["@乌鲁木齐","巴西","阿根廷","智利","秘鲁","墨西哥"],
  "a20261101-1": ["秘鲁"],
  "a20261105-1": ["@上海","un"],
  "a20261201-1": ["新加坡","马来西亚","泰国","越南","印度尼西亚","菲律宾"],
  "a20260716-1": ["@上海","un"],
  "a20260717-1": ["@上海","un"],
  "a20261110-1": ["南非","肯尼亚","埃及","埃塞俄比亚","尼日利亚","伊朗"],
  "a20261028-1": ["un"],
  "d20260101-1": ["g20"], "d20260107-2": ["美国"], "d20260101-4": ["埃及", "肯尼亚", "南非", "尼日利亚", "埃塞俄比亚"],
  "d20260116-3": ["法国", "哈萨克斯坦", "泰国", "墨西哥", "南非"], "d20260201-5": ["乌拉圭"],
  "d20260214-6": ["@place", "中国", "美国", "法国", "英国"], "d20260308-7": ["美国", "俄罗斯", "法国", "印度", "巴西"], "d20260326-8": ["g20"],
  "d20260328-9": ["菲律宾"], "d20260330-10": ["美国"], "d20260414-11": ["越南"], "d20260415-12": ["越南"], "d20260416-13": ["莫桑比克"],
  "d20260429-14": ["@上海", "sco"], "d20260501-15": ["埃及", "肯尼亚", "南非", "尼日利亚", "埃塞俄比亚"], "d20260511-16": ["塔吉克斯坦"],
  "d20260513-17": ["美国"], "d20260520-19": ["俄罗斯"], "d20260524-20": ["塞尔维亚"], "d20260525-21": ["@place", "中国"],
  "d20260602-22": ["老挝"], "d20260605-23": ["老挝"], "d20260608-24": ["@place", "中国"], "d20260617-25": ["美国", "俄罗斯", "法国", "印度", "巴西"],
  "d20260712-26": ["菲律宾","美国"], "d20260723-27": ["美国", "德国", "日本", "韩国", "印度尼西亚"], "d20260724-28": ["g20"],
  "d20260727-29": ["斯洛伐克"], "d20260731-30": ["菲律宾"], "d20260813-31": ["法国", "德国", "巴西", "印度"], "d20260816-32": ["厄瓜多尔"],
  "d20260818-33": ["约旦"], "d20260820-34": ["韩国"], "d20260830-35": ["@place", "中国"], "d20260901-36": ["@place", "sco"], "d20260902-37": ["@place", "中国"],
  "d20260903-38": ["俄罗斯"], "d20260908-39": ["德国", "日本", "韩国", "新加坡", "美国"], "d20260913-40": ["@place", "brics"],
  "d20260923-41": ["@place", "中国"], "d20261012-44": ["博茨瓦纳"], "d20260929-43": ["法国", "德国", "加拿大", "日本", "巴西"], "d20261021-45": ["g20"],
  "d20261023-46": ["法国", "巴西", "埃塞俄比亚", "巴基斯坦", "新加坡"], "d20261027-47": ["德国"], "d20261101-48": ["阿曼"],
  "d20261101-54": ["g20"], "d20261103-49": ["加蓬"], "d20261106-50": ["澳大利亚"], "d20261118-51": ["@深圳", "apec"],
  "d20261119-52": ["@深圳", "俄罗斯", "美国"], "d20261123-53": ["埃及", "沙特阿拉伯", "约旦"], "d20261201-55": ["朝鲜"]
};

/* ———— 事件配图（仅收录已通过人物/国旗/场景核对的照片） ————
 * 存疑图片（人物与公开形象不符、合成背景板、场景与事件不符）一律不接入。
 * credit 在拿到正式署名之前一律写“来源待补充”，页面按原文显示，不编造来源。 */
window.IMAGE_SETS = {
  "d20260513-17": ["assets/img/d20260513-17-1.jpg","assets/img/d20260513-17-2.jpg","assets/img/d20260513-17-3.jpg"],
  "d20260520-19": ["assets/img/d20260520-19-1.jpg","assets/img/d20260520-19-2.jpg"],
  "d20260608-24": ["assets/img/d20260608-24-1.jpg","assets/img/d20260608-24-2.jpg","assets/img/d20260608-24-3.jpg"],
  "d20260901-36": ["assets/img/d20260901-36-1.jpg","assets/img/d20260901-36-2.jpg"],
  "d20260913-40": ["assets/img/d20260913-40-1.jpg"],
  "d20260923-41": ["assets/img/d20260923-41-1.jpg","assets/img/d20260923-41-2.jpg","assets/img/d20260923-41-3.jpg"],
  "d20261118-51": ["assets/img/d20261118-51-1.jpg","assets/img/d20261118-51-2.jpg"],
  "d20261119-52": ["assets/img/d20261119-52-1.jpg","assets/img/d20261119-52-2.jpg","assets/img/d20261119-52-3.jpg"],
  "d20260201-5": ["assets/img/d20260201-5-1.jpg"],
  "d20260414-11": ["assets/img/d20260414-11-1.jpg"],
  "d20260416-13": ["assets/img/d20260416-13-1.jpg"],
  "d20260524-20": ["assets/img/d20260524-20-1.jpg"],
  "d20260602-22": ["assets/img/d20260602-22-1.jpg"],
  "d20260727-29": ["assets/img/d20260727-29-1.jpg"],
  "d20260816-32": ["assets/img/d20260816-32-1.jpg"],
  "d20260818-33": ["assets/img/d20260818-33-1.jpg"],
  "d20260830-35": ["assets/img/d20260830-35-1.jpg","assets/img/d20260830-35-2.jpg"],
  "d20260902-37": ["assets/img/d20260902-37-1.jpg","assets/img/d20260902-37-2.jpg"],
  "d20261012-44": ["assets/img/d20261012-44-1.jpg"],
  "d20261027-47": ["assets/img/d20261027-47-1.jpg"],
  "d20261101-48": ["assets/img/d20261101-48-1.jpg"],
  "d20261103-49": ["assets/img/d20261103-49-1.jpg"],
  "d20261201-55": ["assets/img/d20261201-55-1.jpg"]
};

/* ———— 预留配图位（图片后续处理，先占位）————
 * 只为没有已核验配图的年度热点事件预留；note = 计划画面（据《图片单》），比例优先 16:9。
 * 占位不是图片：页面只画一个空的图位框并注明“待补充”，不生成、不外链任何图片。
 * 图片到位并核验后：在 IMAGE_SETS 登记文件、删除这里的占位，页面自动换成实图。 */
window.IMAGE_SLOTS = {};
/* 配图署名：外交部出图（用户提供） */
window.IMAGE_CREDIT = "外交部";

/* ———— 归一化（逻辑稿 §7.1 字段名；精简书写在 load 时展开为统一结构） ————
 * 缺省字段一律给空值，不编造内容：逻辑稿 §6.3「缺少可靠材料的内容不应为了填满版面而扩写」。
 * 注意：本段必须在 window.DATA 之后执行，页面与门禁读到的都是归一化后的结构。 */
(function normalizeSchema() {
  const data = window.DATA || [];
  const PENDING_MEDIA = "外交部 / 新华社（通稿待核验）";
  for (const e of data) {
    if (!e.place.region) e.place.region = "多边";
    if (!e.type) e.type = "外交";
    if (typeof e.weight !== "number") e.weight = 0.7;
    // 缺省一律按未核验处理：漏写 verified 不得被读成"已核验"
    if (typeof e.verified !== "boolean") e.verified = false;
    if (!e.digest) e.digest = e.title;       // 摘要待补：卡片暂以标题代摘要（不写成假摘要）
    // 来源：status 只跟随核验状态；链接有无单独判断，无具体报道链接时 url 留空，不用媒体首页顶替
    const s0 = e.source || {};
    e.source = {
      media: s0.media || PENDING_MEDIA,
      date: s0.date || e.date,
      url: s0.url || "",
      status: e.verified ? "verified" : "pending"
    };
    e.eventDate = e.date;
    e.dateEnd = e.dateEnd || "";             // 多日活动的结束日期；单日活动留空
    e.dateLabel = e.dateLabel || "";         // 日期的编辑展示写法（照录 A稿）；缺省按 date 格式化
    e.publishDate = "";                      // 报道发布时间待补，不用事件日期顶替（§7.3）
    e.location = e.loc || e.place.name;
    e.verifyNote = e.verifyNote || "";       // 核验依据：无链接的已核实条目必须写明
    e.imageSlots = (window.IMAGE_SLOTS || {})[e.id] || [];   // 预留配图位（图片后续处理）
    e.summary = e.summary || "";
    e.content = e.content || "";
    e.background = e.background || "";
    e.actions = e.actions || "";
    e.impact = e.impact || "";
    e.mainCategory = e.policy;               // 主分类唯一（§5.2）
    e.categories = [e.policy].concat(e.cats || []).filter((v, i, a) => a.indexOf(v) === i);
    e.subCategories = e.sub ? [e.sub] : [];
    e.tags = e.tags || [];
    e.isAnnualHighlight = !!e.hl;
    e.importance = e.imp || 3;
    // 配图：只认 IMAGE_SETS 里登记过的文件；封面 = 第一张
    const set = (window.IMAGE_SETS || {})[e.id] || [];
    e.images = set.map((url, i) => ({
      url, caption: "", credit: window.IMAGE_CREDIT || "来源待补充", kind: "photo", order: i + 1
    }));
    e.coverImage = e.images.length
      ? { url: e.images[0].url, caption: "", credit: e.images[0].credit }
      : (e.coverImage || { url: "", caption: "", credit: "" });
    e.sources = e.sources || [{
      name: e.source.media,
      title: e.title,
      url: e.source.url || "",
      publishDate: ""
    }];
    e.status = e.verified ? "published" : "draft";
    e.relatedIds = e.rel || [];
  }
})();

/* ———— 参考资料（v15.7） ————
 * 全部引用资料集中在此，终章末尾的"参考资料"栏默认折叠，读者主动展开。
 * 每条含发布机构、标题、发布日期、原文链接；按正文事件顺序分组，正文详情页不再重复列来源。
 * event 为所属事件的 id（与 DATA 对应），title 为读者看到的事件名。 */
window.REFS = [
  {
    section: "年度热点",
    groups: [
      { event: "d20260513-17", title: "特朗普时隔9年再次访华", items: [
        { org: "中华人民共和国外交部", title: "习近平同美国总统特朗普会谈", date: "2026-05-14", url: "https://www.fmprc.gov.cn/wjdt_674879/gjldrhd_674881/202605/t20260514_11910264.shtml" },
        { org: "中华人民共和国外交部", title: "外交部发言人就美国总统特朗普访华情况答记者问", date: "2026-05-15", url: "https://www.fmprc.gov.cn/fyrbt_673021/dhdw_673027/202605/t20260515_11910969.shtml" }
      ]},
      { event: "d20260520-19", title: "普京访华，中俄元首举行会谈", items: [
        { org: "中华人民共和国外交部", title: "习近平同俄罗斯总统普京会谈", date: "2026-05-20", url: "https://www.fmprc.gov.cn/wjdt_674879/gjldrhd_674881/202605/t20260520_11914167.shtml" },
        { org: "中华人民共和国外交部", title: "中华人民共和国和俄罗斯联邦关于进一步加强全面战略协作、深化睦邻友好合作的联合声明", date: "2026-05-21", url: "https://www.fmprc.gov.cn/ziliao_674904/1179_674909/202605/t20260521_11914932.shtml" }
      ]},
      { event: "d20260923-41", title: "习近平主席对美国进行国事访问", items: [
        { org: "中华人民共和国外交部", title: "习近平抵达华盛顿对美国进行国事访问", date: "2026-09-24", url: "https://www.fmprc.gov.cn/zyxw/202609/t20260924_12030114.shtml" },
        { org: "中华人民共和国外交部", title: "中美达成八点成果共识", date: "2026-09-26", url: "https://www.fmprc.gov.cn/zyxw/202609/t20260926_12031616.shtml" }
      ]},
      { event: "d20261118-51", title: "亚太经合组织第三十三次领导人非正式会议在深圳举行", items: [
        { org: "中华人民共和国外交部", title: "习近平主持亚太经合组织第三十三次领导人非正式会议并发表重要讲话", date: "2026-11-19", url: "https://www.fmprc.gov.cn/gjhdq_676201/gjhdqzz_681964/lhg_682278/xgxw_682284/202611/t20261119_12062707.shtml" },
        { org: "中华人民共和国外交部", title: "中国担任2026年亚太经合组织东道主成果清单", date: "2026-11-19", url: "https://www.fmprc.gov.cn/web/gjhdq_676201/gjhdqzz_681964/zgzyjz_148206/zywj_688970/202611/t20261119_12063130.shtml" }
      ]},
      { event: "d20261119-52", title: "中俄美元首在深圳举行历史性会晤", items: [
        { org: "中华人民共和国外交部", title: "习近平主持中俄美元首会晤", date: "2026-11-19", url: "https://www.fmprc.gov.cn/web/wjb_673085/zzjg_673183/xws_674681/xgxw_674683/202611/t20261119_12063234.shtml" },
        { org: "中华人民共和国外交部", title: "中俄美元首和平宣言", date: "2026-11-19", url: "https://www.fmprc.gov.cn/web/wjb_673085/zzjg_673183/xws_674681/xgxw_674683/202611/t20261119_12063191.shtml" }
      ]},
      { event: "d20261201-55", title: "金正恩对中国进行国事访问", items: [
        { org: "中华人民共和国外交部", title: "习近平同朝鲜劳动党总书记、国务委员长金正恩会谈", date: "2026-12-01", url: "https://www.fmprc.gov.cn/web/zyxw/202612/t20261201_12070971.shtml" }
      ]}
    ]
  },
  {
    section: "主题 01 · 推进周边友好合作",
    groups: [
      { event: "d20260414-11", title: "越共中央总书记、国家主席苏林访华", items: [
        { org: "中华人民共和国外交部", title: "中华人民共和国和越南社会主义共和国关于在新时期持续深化全面战略合作伙伴关系、推动构建更高水平具有战略意义的中越命运共同体的联合声明", date: "2026-04-17", url: "https://www.fmprc.gov.cn/web/gjhdq_676201/gjhdqzz_681964/zgzyjz_148206/zywj_688970/202604/t20260417_11893770.shtml" },
        { org: "中华人民共和国外交部", title: "中越签署一系列合作文件", date: "2026-04-17", url: "https://www.fmprc.gov.cn/ziliao_674904/1179_674909/202604/t20260417_11893964.shtml" }
      ]},
      { event: "a20260615-1", title: "缅甸总统敏昂莱访华", items: [
        { org: "中华人民共和国外交部", title: "中华人民共和国和缅甸联邦共和国关于加快构建中缅命运共同体的联合声明", date: "2026-06-17", url: "https://www.fmprc.gov.cn/web/gjhdq_676201/gj_676203/yz_676205/1206_676788/1207_676800/202606/t20260617_11947835.shtml" }
      ]},
      { event: "a20260622-1", title: "孟加拉国总理塔里克·拉赫曼访华", items: [
        { org: "中华人民共和国外交部", title: "中华人民共和国和孟加拉人民共和国联合公报", date: "2026-06-26", url: "https://www.fmprc.gov.cn/zyxw/202606/t20260626_11953123.shtml" }
      ]},
      { event: "a20260722-1", title: "中国—东盟外长会在马尼拉举行", items: [
        { org: "中华人民共和国外交部", title: "中国—东盟外长会在马尼拉举行", date: "2026-07-23", url: "https://www.fmprc.gov.cn/wjbzhd/202607/t20260723_11990058.shtml" },
        { org: "中华人民共和国外交部", title: "中国—东盟外长关于应对中东局势演变对本地区影响及加强区域能源合作的联合声明", date: "2026-07-24", url: "https://www.fmprc.gov.cn/wjb_673085/zzjg_673183/yzs_673193/xwlb_673195/202607/t20260724_11991217.shtml" }
      ]},
      { event: "a20260825-1", title: "中印边界问题特别代表举行第25次会晤", items: [
        { org: "中华人民共和国外交部", title: "中印边界问题特别代表第25次会晤达成8点成果共识", date: "2026-08-26", url: "https://www.fmprc.gov.cn/zyxw/202608/t20260826_12011000.shtml" }
      ]},
      { event: "d20260830-35", title: "习近平主席对吉尔吉斯斯坦进行国事访问", items: [
        { org: "中华人民共和国外交部", title: "习近平同吉尔吉斯斯坦总统扎帕罗夫会谈", date: "2026-08-31", url: "https://www.fmprc.gov.cn/wjb_673085/zzjg_673183/xws_674681/xgxw_674683/202608/t20260831_12013109.shtml" },
        { org: "中华人民共和国外交部", title: "中华人民共和国和吉尔吉斯共和国永久睦邻友好合作条约", date: "2026-08-31", url: "https://www.fmprc.gov.cn/gjhdq_676201/gj_676203/yz_676205/1206_676548/1207_676560/202608/t20260831_12013426.shtml" },
        { org: "中华人民共和国外交部", title: "中华人民共和国和吉尔吉斯共和国关于高质量发展新时代全面战略伙伴关系的联合宣言", date: "2026-09-01", url: "https://www.fmprc.gov.cn/gjhdq_676201/gj_676203/yz_676205/1206_676548/1207_676560/202609/t20260901_12013542.shtml" }
      ]},
      { event: "d20260901-36", title: "上海合作组织成员国元首理事会第二十六次会议在比什凯克举行", items: [
        { org: "中华人民共和国外交部", title: "习近平出席上海合作组织成员国元首理事会第二十六次会议并发表重要讲话", date: "2026-09-01", url: "https://www.fmprc.gov.cn/wjdt_674879/gjldrhd_674881/202609/t20260901_12013896.shtml" },
        { org: "中华人民共和国外交部", title: "上海合作组织二十五周年比什凯克宣言", date: "2026-09-02", url: "https://www.fmprc.gov.cn/zyxw/202609/t20260902_12014335.shtml" }
      ]},
      { event: "a20261130-1", title: "第十三届中国—中亚合作论坛在南京举行", items: [
        { org: "南京市人民政府", title: "第十三届中国—中亚合作论坛在南京开幕", date: "2026-12-03", url: "https://www.nanjing.gov.cn/njxx/202612/t20261203_6054478.html" },
        { org: "南京市商务局", title: "以城为媒，续写丝路友好合作新篇", date: "2026-12-03", url: "https://swj.nanjing.gov.cn/bmdt/202612/t20261203_6055059.html" }
      ]}
    ]
  }
];
