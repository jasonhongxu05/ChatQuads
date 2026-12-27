/* Offline playground. All entries are invented and live only in memory. */
(() => {
  'use strict';
  const english=new URL(location.href).searchParams.get('lang')==='en';
  const text=(zh,en)=>english?en:zh;
  const source=['https://chatgpt.com/c/','https://claude.ai/chat/','https://gemini.google.com/app/'];
  const sample=(index,zh,en,note='',enNote='',site=index%3)=>({
    ...CQCore.candidate(source[site]+'cq-sample-'+index,text(zh,en)),note:text(note,enNote)
  });
  let board={...CQCore.initial(),lang:english?'en':'zh',theme:'light'};
  const file=(q,items,newFolder)=>{board=CQCore.change(board,{type:'put',items,q,newFolder});};
  file(1,[sample(0,'核对明天的演示流程','Rehearse tomorrow’s demo','把开场缩短到 30 秒','Trim the opening to 30 seconds')]);
  file(1,[sample(1,'整理产品内测反馈','Sort beta feedback'),sample(2,'确认上线前的检查清单','Review launch checklist')],text('产品发布','Product launch'));
  file(2,[sample(3,'设计每周复盘问题','Plan a weekly review')]);
  file(2,[sample(5,'统计学入门路线','Statistics roadmap'),sample(4,'用真实数据练习回归分析','Practice regression with real data','周六完成第一组练习','Finish exercise one on Saturday')],text('数据分析','Data analysis'));
  file(3,[sample(7,'回复活动场地的询价邮件','Reply to the venue quote'),sample(6,'整理例会通知','Draft the team reminder')],text('沟通跟进','Follow-ups'));
  file(4,[sample(9,'周末骑行路线灵感','Weekend cycling ideas'),sample(8,'城市建筑摄影参考','Urban photography references')],text('灵感收藏','Inspiration'));
  file(4,[sample(10,'播客推荐清单','Podcast shortlist')]);
  file(2,[sample(11,'制定读书计划','Create a reading plan')]);
  board=CQCore.change(board,{type:'done',key:board.chats[0].key,value:true});
  const items=[sample(12,'准备明天的客户提案','Draft a client proposal'),sample(13,'梳理面试问题','Prepare interview questions'),
    sample(14,'找适合初学者的食谱','Beginner-friendly recipes'),sample(15,'规划下一季内容','Plan next season’s content'),
    sample(16,'整理会议笔记','Organize meeting notes'),sample(17,'了解新相机的参数','Compare camera specs')];
  const earlier=[
    ['春季播种日历','Spring planting calendar'],['旧照片整理方案','Organize photo archives'],
    ['编写读书会邀请','Book club invitation'],['练习素描的顺序','Learning to sketch'],
    ['茶叶冲泡时间','Tea steeping times'],['观星地点清单','Stargazing locations'],
    ['木工入门课程','Woodworking for beginners'],['自行车保养清单','Bike maintenance']
  ].map(([zh,en],i)=>sample(i+18,zh,en));
  CQMount({mode:'demo',more:async known=>{
      const batch=earlier.filter(x=>!known.includes(x.key)).slice(0,4);
      return {items:batch,status:batch.length?'ready':'limit'};
    },read:async()=>board,scan:()=>({items,current:items[0].key}),
    write:async(rev,action)=>{board=CQCore.apply(board,rev,action);return board;}});
})();
