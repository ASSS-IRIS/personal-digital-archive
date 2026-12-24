/* 生成逻辑离线校验：不依赖浏览器，直接加载数据层与 exam.js 的生成函数 */
const path=require("path"),fs=require("fs"),vm=require("vm");
const root=path.join(__dirname,"..");
const store={};
const sandbox={
  console,
  setTimeout,clearTimeout,setInterval,clearInterval,
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
  location:{hash:"#/home"},
  document:{addEventListener(){},querySelector(){return null},querySelectorAll(){return []},createElement(){return {classList:{add(){},remove(){}},setAttribute(){}}}},
  Date,Math,JSON,Object,Array,String,Number,Boolean,RegExp,Error
};
sandbox.window=sandbox;
sandbox.window.addEventListener=function(){};
sandbox.window.PLL={};
vm.createContext(sandbox);
["js/icons.js","js/data/knowledge.js","js/data/questions.js","js/data/questions-v12.js","js/data/questions-v12b.js",
 "js/data/kpoints.js","js/data/exams.js","js/core.js","js/practice.js","js/exam.js"].forEach(f=>{
  vm.runInContext(fs.readFileSync(path.join(root,f),"utf8"),sandbox,{filename:f});
});
const PLL=sandbox.PLL;
const out={};
const bps=[PLL.EXAM_COMPREHENSIVE.id].concat(PLL.EXAM_SPECIALS.map(s=>s.id))
  .concat(PLL.KNOWLEDGE.map(k=>"chapter:"+k.id));
let fail=0;
bps.forEach(id=>{
  const bp=PLL.Exam.resolve(id);
  const p=PLL.Exam.generate(bp,id);
  const cov=p.coverage;
  const ok=cov.missingKps.length===0&&p.items.length>0;
  if(!ok)fail++;
  out[id]={questions:p.items.length,scope:cov.scopeCount,covered:cov.coveredCount,
    missing:cov.missingKps,types:cov.typeActual,obj:p.stats.objectivePoints,subj:p.stats.subjectivePoints,
    warnings:p.warnings.length};
});
/* 确定性：同一蓝图两次生成题序一致 */
const a=PLL.Exam.generate(PLL.Exam.resolve(PLL.EXAM_COMPREHENSIVE.id),PLL.EXAM_COMPREHENSIVE.id);
const b=PLL.Exam.generate(PLL.Exam.resolve(PLL.EXAM_COMPREHENSIVE.id),PLL.EXAM_COMPREHENSIVE.id);
const same=a.items.map(i=>i.qid).join()===b.items.map(i=>i.qid).join();
console.log(JSON.stringify({fail,deterministic:same,detail:out},null,1));
