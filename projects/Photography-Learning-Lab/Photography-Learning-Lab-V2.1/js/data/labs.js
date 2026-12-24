/* 视觉实验定义：与知识数据同源，解释文本引用 PH 章节 */
window.PLL = window.PLL || {};
PLL.LABS_DATA = [
{
 id:"exposure", no:"01", title:"曝光实验", en:"EXPOSURE", chapter:"PH-04", parts:["aperture","shutter","iso","dial","metering"],
 question:"只改变一个参数，画面亮度会怎么变？三个参数又如何互相补偿？",
 simulation:{nature:"教学模拟（参数驱动的示意画面）",scope:"仅演示光圈/快门/ISO 与画面亮度的定性关系及等效曝光折算",limits:"不含真实光线追迹、传感器响应曲线、噪点模型与镜头像差；亮度以简化的相对曝光量计算，档位按标准整档近似"},
 params:[
  {id:"aperture",label:"光圈 f/N",min:0,max:8,step:1,value:4,stops:[1.4,2,2.8,4,5.6,8,11,16,22],unit:"f/",scale:["f/1.4 大光圈","f/22 小光圈"]},
  {id:"shutter",label:"快门速度",min:0,max:8,step:1,value:4,stops:["1/1000","1/500","1/250","1/125","1/60","1/30","1/15","1/8","1/4"],unit:"s",scale:["高速","慢门"]},
  {id:"iso",label:"感光度 ISO",min:0,max:6,step:1,value:1,stops:[50,100,200,400,800,1600,3200],unit:"ISO",scale:["低 ISO","高 ISO"]}
 ],
 explain:"以基准组合 f/5.6、1/60s、ISO100 为 EV 零点（滑块默认位置）。三个参数各自的影响是：光圈每收小 1 档（f 值变大）→ 相对曝光 −1 档；快门每加快 1 档（时间变短）→ 相对曝光 −1 档；ISO 每降低 1 档 → 相对曝光 −1 档。反向操作各 +1 档。三者之和即相对曝光偏移。改一个参数造成的偏移，可用另外两个参数反向补偿相同档数得到等效曝光——但等效只保证亮度相同：光圈改变景深、快门改变运动表现、ISO 改变噪点。",
 summary:"曝光三角以「档」为统一单位；会折算，也要能说出折算之后画面哪里不一样。",
 knowledge:["PH-04","PH-05","PH-09"]
},
{
 id:"depth", no:"02", title:"景深实验", en:"DEPTH OF FIELD", chapter:"PH-05", parts:["aperture","lens","focus"],
 question:"为什么同一场景换个光圈或退后几步，背景清晰度就完全不同？",
 simulation:{nature:"教学模拟（前景/主体/背景分层示意）",scope:"仅演示光圈、焦距、拍摄距离与可接受清晰范围的定性关系",limits:"不含真实弥散圆计算、镜头像差与焦外成像模型；模糊层用 Canvas 分层模糊示意，不代表具体镜头的焦外品质"},
 params:[
  {id:"aperture",label:"光圈 f/N",min:0,max:6,step:1,value:1,stops:[1.4,2.8,4,5.6,8,11,16],unit:"f/",scale:["大光圈","小光圈"]},
  {id:"focal",label:"焦距",min:0,max:4,step:1,value:2,stops:[24,35,50,85,200],unit:"mm",scale:["广角","长焦"]},
  {id:"distance",label:"拍摄距离",min:0,max:4,step:1,value:1,stops:[0.5,1,2,5,12],unit:"m",scale:["近","远"]}
 ],
 explain:"光圈越小（f 值越大）、焦距越短、拍摄距离越远，景深越大；三者反向则景深变浅，前景与背景更容易虚化。注意：景深是清晰范围，透视是空间比例关系，镜头畸变是直线弯曲，三者成因不同，不能用「透视压缩」解释背景虚化。",
 summary:"景深由光圈、焦距、拍摄距离共同决定；虚化不是「长焦压缩空间」的结果。",
 knowledge:["PH-05","PH-03"]
},
{
 id:"focal", no:"03", title:"焦距实验", en:"FOCAL LENGTH", chapter:"PH-03", parts:["lens","viewfinder"],
 question:"站在同一个位置换镜头，取景范围变了，物体的前后大小关系会跟着变吗？",
 simulation:{nature:"教学模拟（视角锥与取景框示意）",scope:"仅演示焦距、视角与取景范围的关系，以及透视由拍摄距离决定的结论",limits:"不含真实镜头投影模型与畸变渲染；画面为示意景物，不用于测量视角数值"},
 params:[
  {id:"focal",label:"焦距",min:0,max:5,step:1,value:2,stops:[16,24,35,50,85,200],unit:"mm",scale:["超广角","长焦"]},
  {id:"distance",label:"拍摄距离",min:0,max:3,step:1,value:1,stops:[1,2,4,8],unit:"m",scale:["贴近","远离"]}
 ],
 explain:"焦距越短视角越广、取景范围越大；焦距越长视角越窄、把远处主体「拉近」。决定近大远小比例关系的是拍摄距离而非焦距：同一位置换焦距只改变取景范围。之所以广角常显夸张、长焦常显压缩，是因为拍摄者为了构图会贴近或退远；透视与镜头畸变是不同概念。",
 summary:"焦距改变视角与取景范围；改变空间比例的是距离。",
 knowledge:["PH-03","PH-11"]
},
{
 id:"whitebalance", no:"04", title:"白平衡实验", en:"WHITE BALANCE", chapter:"PH-07", parts:["whitebalance"],
 question:"同一个白色物体，为什么在钨丝灯下偏黄、在阴天下偏蓝？升高 K 值为何反而偏暖？",
 simulation:{nature:"教学模拟（色温叠层示意）",scope:"仅演示光源色温与相机白平衡反向补偿造成的画面冷暖变化",limits:"不含真实光谱与相机色彩矩阵；用色相叠层示意冷暖偏移，不代表具体相机的白平衡算法"},
 params:[
  {id:"temp",label:"光源色温",min:0,max:5,step:1,value:2,stops:[2800,3200,4500,5500,6500,8000],unit:"K",scale:["暖 2800K","冷 8000K"]},
  {id:"wb",label:"白平衡设定 K",min:0,max:5,step:1,value:2,stops:[2800,3200,4500,5500,6500,8000],unit:"K",scale:["低 K","高 K"]}
 ],
 explain:"色温低偏红黄（暖）、高偏蓝（冷）。白平衡是相机为抵消光源色偏做的反向补偿：把白平衡 K 值设得高于光源色温，相机会判定环境偏冷而补暖色，画面偏暖；反之偏冷。二者相等时接近中性还原。自动白平衡是估计值，在混合光源等场景可能失准。",
 summary:"色温是光源属性，白平衡是反向补偿；「升高 K 值画面偏暖」由此而来。",
 knowledge:["PH-07","PH-04"]
},
{
 id:"light", no:"05", title:"光线实验", en:"LIGHT DIRECTION", chapter:"PH-08", parts:["flash"],
 question:"光源绕着主体转一圈，画面的立体感与轮廓会怎么变？",
 simulation:{nature:"教学模拟（主体受光与投影示意）",scope:"仅演示光位（顺/侧/侧逆/逆）及硬光/柔光对明暗与阴影边缘的定性影响",limits:"不含真实光照能量计算与材质反射模型；投影为示意几何，不代表真实布光效果"},
 params:[
  {id:"angle",label:"光位",min:0,max:5,step:1,value:1,stops:["顺光","前侧光","侧光","侧逆光","逆光","顶光"],unit:"",scale:["顺光","逆光 / 顶光"]},
  {id:"quality",label:"光质",min:0,max:1,step:1,value:0,stops:["硬光（直射）","柔光（散射）"],unit:"",scale:["硬光","柔光"]}
 ],
 explain:"顺光受光均匀但立体感弱；侧光与侧逆光通过明暗起伏强调纹理与质感；逆光勾勒轮廓、制造神圣或神秘感；顶光易在眼窝与鼻下形成浓重阴影。硬光投影边缘清晰、明暗对比强烈；柔光投影边缘模糊、过渡柔和。主光塑造形体、辅助光控制阴影、轮廓光分离主体与背景。",
 summary:"光位决定造型，光质决定阴影软硬，光比决定反差。",
 knowledge:["PH-08","PH-12"]
},
{
 id:"composition", no:"06", title:"构图实验", en:"COMPOSITION", chapter:"PH-10", parts:["viewfinder"],
 question:"把主体放在画面不同位置，视线会被引向哪里？",
 simulation:{nature:"教学模拟（构图辅助线叠加）",scope:"仅演示常见辅助线与主体位置的对应关系",limits:"不含真实视觉显著性计算；辅助线是观察工具而非必须遵守的规则"},
 params:[
  {id:"guide",label:"辅助线",min:0,max:3,step:1,value:0,stops:["三分线","中心对称","对角引导","黄金分割"],unit:"",scale:["三分线","黄金分割"]},
  {id:"position",label:"主体位置",min:0,max:4,step:1,value:1,stops:["左三分","右上交点","正中","左下","右缘"],unit:"",scale:["左","右"]}
 ],
 explain:"辅助线帮助检验主体位置与画面关系：三分线把重点放在分割线/交点附近；中心对称带来稳定庄重；对角线引导视线流动；黄金分割提供另一种比例参考。主体与陪体、平衡与对比、视觉引导共同组织画面；辅助线是训练观察的工具，不是硬性法则。",
 summary:"构图是有意识地安排平衡、重点与观看路径；辅助线服务于判断。",
 knowledge:["PH-10","PH-02"]
},
{
 id:"framing", no:"07", title:"景别实验", en:"FRAMING", chapter:"PH-11", parts:["viewfinder"],
 question:"从远景推到大特写，画面里被拿掉的是什么、被强调的又是什么？",
 simulation:{nature:"教学模拟（取景框缩放示意）",scope:"仅演示六种景别的取景范围与表达作用",limits:"不含真实镜头成像；同一示意场景按取景框缩放，用于比较范围差异而非还原透视"},
 params:[
  {id:"shot",label:"景别",min:0,max:5,step:1,value:2,stops:["远景","全景","中景","近景","特写","大特写"],unit:"",scale:["远景","大特写"]},
  {id:"angle",label:"拍摄角度",min:0,max:2,step:1,value:0,stops:["平拍","仰拍","俯拍"],unit:"",scale:["平拍","俯拍"]}
 ],
 explain:"由远到近，环境信息逐步被裁掉，人物神态、质感与情绪逐步被放大：远景/全景建立空间联系，中景平衡人物与环境，近景突出神态，特写与大特写强化情绪与局部细节。角度同样参与表达：平拍客观稳定，仰拍强化高大或压迫，俯拍展现广阔或使人物显得渺小。景别、透视、镜头畸变是不同概念。",
 summary:"景别是取景范围的选择，也是表达重点的选择；角度补充了态度。",
 knowledge:["PH-11","PH-03"]
}
];
PLL.LABS_BY_ID = {};
PLL.LABS_DATA.forEach(function(l){PLL.LABS_BY_ID[l.id]=l});
