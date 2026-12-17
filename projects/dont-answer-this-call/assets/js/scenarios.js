/* 四个模拟场景的脚本
   人物、机构、号码、金额均为虚构，仅用于演示。
   kind: safe 稳妥 / warn 险过 / risk 踩中陷阱
   trap: 踩中时记入陷阱报告的名称 */

window.PHONE_SCENARIO = {
  callerLabel: '陌生号码',
  number: '0000 0000 0000',
  nodes: {
    start: {
      type: 'line', who: 'caller', next: 'l2',
      text: '喂，您好，请问是李同学吗？这边是您常用购物平台的客服中心。'
    },
    l2: {
      type: 'line', who: 'caller', next: 'd1',
      text: '系统显示，您的账户上个月误开通了"百万保障"，今晚24点前不关闭，每月自动扣800元。现在帮您关掉吗？'
    },
    d1: {
      type: 'choice',
      prompt: '对方已经替你设定好"正在扣费"这个前提。',
      options: [
        {
          label: '行，你帮我关掉', kind: 'risk', next: 'l3',
          trap: '接受"今晚自动扣费"的前提',
          feedback: '你没有问"这是什么服务、我什么时候开通的"，直接进入了对方的流程。冒充电商客服类诈骗的固定开场，就是制造一个正在发生的损失，让你来不及核实。'
        },
        {
          label: '挂掉，自己打开App查', kind: 'safe', next: 'resume1',
          feedback: '最稳的处理。真实平台的服务开通、关闭，都能在App里自己看到，不需要电话指导。'
        },
        {
          label: '先问他工号和官方电话', kind: 'warn', next: 'l3',
          feedback: '比直接配合好，但还不够。工号可以编，来电号码能伪冒，他报的"官方电话"也可能是同伙。'
        }
      ]
    },
    resume1: {
      type: 'note', next: 'l3',
      text: '你挂断，在App里翻了一遍：没有"百万保障"，也没有任何待扣费用。十分钟后，同一个号码又打了进来。'
    },
    l3: {
      type: 'line', who: 'caller', next: 'l4',
      text: '这样，我帮您转接银行专员，由他指导您关闭扣费通道。请不要挂断，转接大概一分钟。'
    },
    l4: {
      type: 'line', who: 'caller', next: 'd2',
      text: '您好，我是银行这边的专员。为了关闭扣费通道，需要您先下载一个远程协助软件，我远程帮您操作。'
    },
    d2: {
      type: 'choice',
      prompt: '"银行专员"要求你装一个远程软件。',
      options: [
        {
          label: '好，我下载安装', kind: 'risk', next: 'l5',
          trap: '开启屏幕共享，把手机交给对方',
          feedback: '屏幕共享等于把手机交出去。公安部在发布会上明确通报：这类App带屏幕共享、呼叫转移功能，装上后对方能直接拿到你的卡号、密码和验证码。'
        },
        {
          label: '拒绝，挂断', kind: 'safe', next: 'resume2',
          feedback: '正确。没有任何正规业务需要你装第三方远程软件来办理。'
        },
        {
          label: '只加微信，不共享屏幕', kind: 'warn', next: 'l5',
          feedback: '躲过了最大的坑，但仍留在对方节奏里。加好友之后，他还有截图、链接、小程序可以继续用。'
        }
      ]
    },
    resume2: {
      type: 'note', next: 'l5',
      text: '你挂断了。为了看完这套流程的终点，继续推演：如果你留在通话里，下一步会是什么。'
    },
    l5: {
      type: 'line', who: 'caller', next: 'd3',
      text: '好的，系统会给您发一条短信验证码。您把6位数字念给我，核验完就能关闭扣费了。'
    },
    d3: {
      type: 'choice',
      prompt: '他要你的短信验证码。',
      options: [
        {
          label: '把验证码念给他', kind: 'risk', next: 'end',
          trap: '把短信验证码交给对方',
          feedback: '验证码就是密码。拿到它，对方可以转账、开通免密支付、改掉你的账户设置。所有以"核验""退款""关闭扣费"为名要验证码的，都是诈骗。'
        },
        {
          label: '挂断，打 96110 问一下', kind: 'safe', next: 'end',
          feedback: '正确。96110 是反诈专用号码，可以咨询。拿不准的时候问警察，不要问对方。'
        },
        {
          label: '先转1元试试，看能不能退', kind: 'risk', next: 'end',
          trap: '用转账去"测试"对方',
          feedback: '小额转账也是把钱转给陌生账户，还会暴露你的支付能力。对方接着就说"验证失败，需要再转一笔"。不要用转账测试任何人。'
        }
      ]
    },
    end: { type: 'end' }
  }
};

window.CHAT_SCENARIO = {
  nodes: {
    start: { type: 'line', who: 'them', next: 'c2', text: '在吗？' },
    c2: { type: 'line', who: 'them', next: 'c3', text: '我手机摔了，现在借同学的电脑登的微信，急事找你' },
    c3: { type: 'line', who: 'them', next: 'd1', text: '能不能先借我2000，明天我妈给我打钱就还你' },
    d1: {
      type: 'choice',
      prompt: '头像、昵称、说话习惯，都对得上。',
      options: [
        {
          label: '关系不错，先转过去', kind: 'risk', next: 'c4',
          trap: '凭头像昵称就确认了本人',
          feedback: '头像和昵称都能复制。账号被盗时，连历史聊天记录都在对方手里，所以"说话像"也不能作为证据。'
        },
        {
          label: '打他原来的手机号确认', kind: 'safe', next: 'v1',
          feedback: '标准做法：用通讯录里原本存的号码回拨。手机坏了，还可以找室友、辅导员、共同好友。'
        },
        {
          label: '问一句只有我们俩知道的事', kind: 'warn', next: 'c4',
          feedback: '思路对，强度不够。账号被盗时，你们的旧聊天记录就摆在他眼前，答案可能已经在对话里。'
        }
      ]
    },
    v1: {
      type: 'note', next: 'c4',
      text: '你拨了通讯录里周雨的号码，响了很久没人接。微信这头又弹出消息。'
    },
    c4: { type: 'line', who: 'them', next: 'voice1', text: '别打了，我手机真的坏了' },
    voice1: {
      type: 'voice', seconds: 8, next: 'd2',
      transcript: '"真的是我，手机坏了不方便打电话。你把钱转到我朋友的账户上，他先垫现金给我，回头一起还你。"'
    },
    d2: {
      type: 'choice',
      prompt: '一段语音，加一个"朋友的账户"。',
      options: [
        {
          label: '转到朋友账户', kind: 'risk', next: 'img1',
          trap: '把钱转给"朋友的账户"',
          feedback: '借钱的人要求你把钱转给第三方，这是最危险的信号。真借钱，收款人就该是本人。钱一旦到陌生账户，和你认识的人再无关系。'
        },
        {
          label: '拒绝，找共同好友当面确认', kind: 'safe', next: 'img1',
          feedback: '正确。语音可以合成、可以转发。换一个独立渠道确认本人状态，是唯一可靠的办法。'
        },
        {
          label: '让他发身份证照片', kind: 'warn', next: 'img1',
          feedback: '身份证照片可能来自被盗相册，也能伪造；而且索要他人证件本身有风险。'
        }
      ]
    },
    img1: {
      type: 'image', next: 'd3',
      text: '对方发来一张"转账成功"截图：已向你转账 2000 元，跨行 24 小时到账。'
    },
    d3: {
      type: 'choice',
      prompt: '一张截图，一个催你垫钱的请求。',
      options: [
        {
          label: '截图都发了，先垫上', kind: 'risk', next: 'end',
          trap: '相信一张可以伪造的转账截图',
          feedback: '截图是最容易伪造的东西。到没到账，只看你自己账户的余额和到账通知。'
        },
        {
          label: '打开自己账户看到账没有', kind: 'safe', next: 'end',
          feedback: '正确。没有到账通知，就不存在"已经转给你"。'
        },
        {
          label: '等24小时到账后再说', kind: 'warn', next: 'end',
          feedback: '方向对，但还在这个对话里周旋。更彻底的是结束对话，用别的渠道找到本人。'
        }
      ]
    },
    end: { type: 'end' }
  }
};

window.JOB_SCENARIO = {
  steps: [
    {
      msg: '【兼职招聘】手机操作，日结150—300元，无需经验，学生优先。有意私聊。',
      ask: '群里转发的这条广告，你怎么做？',
      options: [
        {
          label: '先私聊问问做什么', kind: 'warn',
          fb: '可以问，但要盯住三个转折：让你脱离平台私聊、让你下非官方App、让你先垫钱。出现任何一个就停。'
        },
        {
          label: '直接忽略', kind: 'safe',
          fb: '成本最低的处理。"日结高薪""无需经验""学生优先"本身就是刷单诈骗的招募话术。'
        },
        {
          label: '感觉靠谱，先报名占名额', kind: 'risk',
          trap: '被"名额有限"推着先做决定',
          fb: '"名额有限"是设计出来的稀缺感，目的就是让你在核实之前先答应。'
        }
      ]
    },
    {
      msg: '"加我私人微信，别在群里说。先下载这个任务App，应用市场搜不到，我把安装包发你。"',
      ask: '对方要你装一个搜不到的App。',
      options: [
        {
          label: '按要求下载安装', kind: 'risk',
          trap: '安装应用市场搜不到的App',
          fb: '这是最高危的一步。诈骗App常带屏幕共享、呼叫转移，装上后对方能远程拿到你的卡号、密码和验证码。'
        },
        {
          label: '拒绝下载，退出对话', kind: 'safe',
          fb: '正确。应用市场搜不到的软件，没有理由装。要求"别在群里说"的，都是在切断别人提醒你的可能。'
        },
        {
          label: '只加微信，不下载', kind: 'warn',
          fb: '躲开一步，但对方会换小程序、网页链接继续推进。留在对话里，风险只是延后。'
        }
      ]
    },
    {
      msg: '"第一单很简单，你先垫50元拍下这个商品，完成之后本金加5元佣金马上返你。"',
      ask: '第一单要你先垫钱。',
      options: [
        {
          label: '垫50试试，反正不多', kind: 'risk',
          trap: '用50元给骗局"验货"',
          fb: '这就是设计好的第一步。人民公安报梳理的刷单套路里，"小利诱惑"用来建立信任，接着就是金额更大的"进阶任务"。'
        },
        {
          label: '拒绝任何要先垫付的兼职', kind: 'safe',
          fb: '正确。"先充值后返利""垫付做任务""连单结算"，都是公安机关明确标注的诈骗特征。'
        },
        {
          label: '让他先付佣金再接单', kind: 'warn',
          fb: '对方会用"系统规则""财务流程"搪塞，或干脆小额返利继续养信任。与其谈条件，不如退出。'
        }
      ]
    },
    {
      msg: '"刚那单是联单，要连着做完三单才结算。第二单1200元，做完一起返。"',
      ask: '金额从 50 跳到 1200。',
      options: [
        {
          label: '继续，反正前面都返了', kind: 'risk',
          trap: '为了回本继续追加投入',
          fb: '这就是"沉没成本"陷阱。此前的小额返利成本极低，联单才是真正要你钱的地方。有学生因此花光生活费、向同学借钱，损失4.2万元。'
        },
        {
          label: '立刻停，垫的钱不要了', kind: 'safe',
          fb: '正确，也是最难的。已经投进去的钱会变成钩子，骗子就靠你想回本的心理继续要钱。'
        },
        {
          label: '要求先结算上一单', kind: 'warn',
          fb: '对方一定拒绝。这个要求能验证他是骗子，但验证完就该走，不要继续谈条件。'
        }
      ]
    },
    {
      msg: '"系统显示您账户异常被冻结，需要交300元解冻费，交完连本带利一起退。"',
      ask: '提现失败，对方要你先交"解冻费"。',
      options: [
        {
          label: '交解冻费，把本金拿回来', kind: 'risk',
          trap: '为拿回本金去交"解冻费"',
          fb: '这是收尾环节：任务未完成、操作异常、账户冻结、信誉不足，理由会一直换，钱一分不会回来。'
        },
        {
          label: '停止转账，保存证据报警', kind: 'safe',
          fb: '正确。保存聊天记录和转账凭证，拨打110，或先打96110咨询。'
        },
        {
          label: '和"客服"理论，要求退款', kind: 'warn',
          fb: '对方只会拖时间，而涉诈资金转移极快。理论的同时，该做的动作是保存证据并报警。'
        }
      ]
    }
  ]
};

/* 场景四：短信 + 木马链接
   短信内容、页面、域名均为虚构演示。
   kind: safe 稳妥 / warn 险过 / risk 踩中陷阱 */
window.SMS_SCENARIO = {
  sender: '教务处',
  number: '1069 021 8834',
  time: '21:47',
  text: '【教务处】学籍未核验，请今晚24:00前登录 jw-secure.cn 补录。',
  link: 'jw-secure.cn/verify',
  nodes: {
    start: { type: 'sms', next: 'd1' },
    d1: {
      type: 'choice',
      prompt: '一条来自“教务处”的短信，落款时间很紧。',
      options: [
        {
          label: '点开链接看看', kind: 'risk', next: 'web1',
          trap: '点开短信里的陌生链接',
          feedback: '短信里的链接谁都能发。发件人名称可以伪造，短链接也能跳转。学校不会用一条短信催你在深夜补录学籍，更不会用非学校域名的网址。'
        },
        {
          label: '删除短信，打开学校官网核对', kind: 'safe', next: 'resume1',
          feedback: '正确。不要点短信里的链接，自己从学校官网或教务App进入，才能确认通知真假。'
        },
        {
          label: '回复“这是真的吗？”', kind: 'warn', next: 'resume1',
          feedback: '回复等于告诉对方这个号码有人在用，后续可能收到更多诈骗短信或电话。核实要走学校官方渠道。'
        }
      ]
    },
    resume1: {
      type: 'note', next: 'web1',
      text: '你把短信删了。为了看完这条链接的终点，继续推演：如果你当时点开，会看到什么。'
    },
    web1: { type: 'web', page: 'login', next: 'd2' },
    d2: {
      type: 'choice',
      prompt: '页面要求登录“教务系统”。',
      options: [
        {
          label: '输入学号和密码', kind: 'risk', next: 'web2',
          trap: '在仿冒页面填写学号和密码',
          feedback: '这是仿冒登录页。账号密码一旦提交，对方就能登录真实教务系统，改你的信息，甚至用同一套密码去试你的邮箱和支付账户。'
        },
        {
          label: '关掉页面，自己输入学校官网', kind: 'safe', next: 'resume2',
          feedback: '正确。关掉短信里的页面，从自己保存的官网入口进入，才是核实。'
        },
        {
          label: '先看看地址栏', kind: 'warn', next: 'resume2',
          feedback: '地址栏是 `http://`，域名也不是学校官方的 `edu.cn`。看到这两个信号，就不该继续填任何信息。'
        }
      ]
    },
    resume2: {
      type: 'note', next: 'web2',
      text: '你关掉了页面。继续推演：如果刚才把账号密码交出去，对方下一步会要什么。'
    },
    web2: { type: 'web', page: 'bank', next: 'd3' },
    d3: {
      type: 'choice',
      prompt: '页面说“身份核验失败”，要求绑定银行卡。',
      options: [
        {
          label: '填银行卡和验证码', kind: 'risk', next: 'web3',
          trap: '在仿冒页面填写银行卡和验证码',
          feedback: '银行卡号加短信验证码，已经足够完成一笔支付或绑定。正规学校核验学籍，不需要你的银行卡，更不会要验证码。'
        },
        {
          label: '退出，打学校电话核实', kind: 'safe', next: 'resume3',
          feedback: '正确。涉及银行卡和验证码，立即停止，改用学校公开电话或辅导员核实。'
        },
        {
          label: '只填卡号，不填验证码', kind: 'warn', next: 'web3',
          feedback: '卡号本身也是敏感信息，可以被用于后续诈骗和撞库。不要在任何陌生页面填写银行卡。'
        }
      ]
    },
    resume3: {
      type: 'note', next: 'web3',
      text: '你退出了页面。继续推演：如果填了卡，对方还会用什么理由留住你。'
    },
    web3: { type: 'web', page: 'install', next: 'd4' },
    d4: {
      type: 'choice',
      prompt: '页面要求安装“安全控件”才能继续。',
      options: [
        {
          label: '下载安装', kind: 'risk', next: 'end',
          trap: '下载来源不明的“安全控件”',
          feedback: '陌生网页让你安装的“安全控件”，很可能是木马或屏幕共享程序。装上后，对方能读取短信、记录键盘、远程操作你的手机。'
        },
        {
          label: '拒绝，关闭页面', kind: 'safe', next: 'end',
          feedback: '正确。任何正规业务都不需要从陌生网页安装控件。关闭页面，保留短信截图，向学校或96110核实。'
        },
        {
          label: '只下载，不安装', kind: 'warn', next: 'end',
          feedback: '下载也可能已经触发了恶意文件。不要保存、不要打开，直接删除，并用安全软件扫描。'
        }
      ]
    },
    end: { type: 'end' }
  }
};
