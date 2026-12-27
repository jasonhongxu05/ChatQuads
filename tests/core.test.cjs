'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const M=require('../src/core.js');
const first={title:'Plan',url:'https://chatgpt.com/c/demo-plan?utm=x#section',note:'Draft a brief'};
const second={title:'Detail',url:'https://claude.ai/chat/demo-glossary'};
const third={title:'Options',url:'https://gemini.google.com/u/2/app/aa0012'};
const edit=(s,cmd)=>M.apply(s,s.rev,cmd);
const add=(s,q,items,extra={})=>edit(s,{type:'put',q,items,...extra});
const init=()=>add(M.initial(),1,[first,second],{newFolder:'Work'});
test('three providers, project links, Gems and account paths',()=>{
  for(const [path,site] of [['chatgpt.com/c/demo-id','ChatGPT'],['chatgpt.com/g/g-p-x-research/c/ID','ChatGPT'],['claude.ai/chat/xyz','Claude'],['gemini.google.com/u/2/app/a5467','Gemini'],['gemini.google.com/gem/travel/xyz','Gemini']]){
    const info=M.identify('https://'+path+'/?x=secret#f');
    a.equal(info.site,site);
    a.equal(info.url,'https://'+path);
  }
});
test('reject non-chat links, credentials and deceptive origins',()=>{
  for(const u of ['http://chatgpt.com/c/abc','https://chatgpt.com.example.org/c/abc','https://chatgpt.com@elsewhere.example/c/abc','https://a:b@chatgpt.com/c/abc','https://claude.ai:3001/chat/abcd','https://claude.ai/new','https://gemini.google.com/app','https://gemini.google.com/app/settings','https://chatgpt.com/share/abc','javascript:alert(1)','file:///tmp/x','https://chatgpt.com/c/a%2Fb','https://constructor/c/a',null]) a.equal(M.identify(u),null);
});
test('only current chat and same-site sidebar labels, without reading turns',()=>{
  const link=(href,innerText,skip=false)=>({href,innerText,closest:()=>skip});
  const doc={title:'ChatGPT',querySelectorAll:()=>[link('/c/demo-plan','Brief'),link('/c/other','Ideas'),link('/c/other','Ideas'),link(second.url,'skip'),link('/c/inside','message',true),link('/','home')]};
  const result=M.scan(doc,first.url);
  a.deepEqual(result.items.map(i=>i.title),['Brief','Ideas']);
  a.equal(result.current,result.items[0].key);
});
test('deduplicate across ChatGPT project and ordinary routes',()=>{
  const b=add(init(),2,[{url:'https://chatgpt.com/g/g-plans/c/demo-plan'}]);
  a.equal(b.chats.length,2);a.equal(b.chats[0].q,2);a.equal(b.chats[0].note,first.note);a.equal(b.chats[0].folder,'');
});
test('two chats become a folder in one operation',()=>{
  const b=init();
  a.equal(b.folders.length,1);a.ok(b.chats.every(c=>c.folder===b.folders[0].id));
});
test('same folder name is local to a quadrant',()=>{
  const b=add(init(),4,[third],{newFolder:'Work'});
  a.equal(b.folders.length,2);
  a.throws(()=>edit(b,{type:'folder',q:4,name:' wOrK '}),/duplicateFolder/);
});
test('changing folder quadrant carries active and completed chats',()=>{
  let b=init(); b=edit(b,{type:'done',key:b.chats[0].key,value:true});
  b=edit(b,{type:'folder',q:3,name:'Now',id:b.folders[0].id});
  a.ok(b.chats.every(c=>c.q===3));a.equal(b.chats[0].done,true);
  b=edit(b,{type:'unfolder',id:b.folders[0].id});
  a.ok(b.chats.every(c=>c.folder===''));a.equal(b.chats.length,2);
});
test('cannot place an item under a folder from another quadrant',()=>{
  const b=init();a.throws(()=>add(b,3,[third],{folder:b.folders[0].id}),/stale/);
});
test('restore, remove, undo and stale version checks',()=>{
  let b=init();const key=b.chats[0].key;
  const done=edit(b,{type:'done',key,value:true});
  const restored=edit(done,{type:'done',key,value:false});a.equal(restored.chats[0].done,false);
  const removed=edit(restored,{type:'remove',key});a.equal(removed.chats.length,1);
  const undo=edit(removed,{type:'undo',board:restored});a.equal(undo.chats.length,2);
  a.throws(()=>M.apply(undo,removed.rev,{type:'remove',key}),/stale/);
});
test('backup merge is additive and idempotent, retaining local edits',()=>{
  const source=add(init(),4,[third],{newFolder:'Later'});
  let target=add(M.initial(),1,[{...first,title:'Keep me'}],{newFolder:'Work'});
  const merge={type:'merge',board:JSON.parse(JSON.stringify(source))};
  target=edit(edit(target,merge),merge);
  a.equal(target.chats.length,3);a.equal(target.folders.length,2);a.equal(target.chats[0].title,'Keep me');
  a.equal(target.chats[0].folder,target.chats.find(c=>c.site==='Claude').folder);
});
test('invalid import is atomic and removes no existing chat',()=>{
  const original=init(),bad=init();bad.chats[0].url='javascript:alert(1)';
  a.throws(()=>edit(original,{type:'merge',board:bad}),/invalid/);
  a.equal(original.chats.length,2);
  for(const x of [null,{}, {v:1,folders:[],chats:[null]}, {v:1,folders:[],chats:[{...first,q:1,folder:'dangling'}]}])a.throws(()=>M.sanitize(x));
});
test('bounded labels and allowlisted properties only',()=>{
  const s=add(M.initial(),2,[{...first,title:'abc\u202edef'+'x'.repeat(350),secret:'x'}]);
  a.equal(s.chats[0].title.length,180);a.ok(!('secret' in s.chats[0]));a.ok(!JSON.stringify(s).includes('utm='));
});
test('repeatable mix of 300 moves and restores keeps ownership intact',()=>{
  let b=init();const chats=[first,second,third];
  for(let i=0;i<300;i++){
    const q=i%4+1;
    b=add(b,q,[chats[i%3]],{folder:q===1?b.folders[0].id:''});
    if(i%5===0)b=edit(b,{type:'done',key:b.chats[0].key,value:true});
    for(const c of b.chats) a.ok(!c.folder||b.folders.some(f=>f.q===c.q&&c.folder===f.id));
    a.ok(b.chats.length<=3);
  }
});

test('migrate a version 1 board without changing notes, IDs, done state or preferences',()=>{
  const b=init(),done=edit(b,{type:'done',key:b.chats[0].key,value:true});
  const legacy={...done,v:1,lang:'zh',theme:'dark'};delete legacy.inbox;
  const upgraded=M.sanitize(JSON.parse(JSON.stringify(legacy)));
  a.deepEqual(upgraded,{...legacy,v:2,inbox:[]});
  a.deepEqual(edit(legacy,{type:'inbox',key:done.chats[0].key}).inbox[0].note,first.note);
  a.equal(M.sanitize(legacy).rev,legacy.rev);
  a.throws(()=>M.sanitize({...legacy,v:3}),/invalid/);
});
test('return to inbox once across sites, keep edits, support undo and re-file without copies',()=>{
  const b=init(),id=b.chats[0].key;
  const done=edit(b,{type:'done',key:id,value:true});
  const back=edit(done,{type:'inbox',key:id});
  const live=[M.candidate('https://chatgpt.com/g/g-1/c/demo-plan','Old site name'),M.candidate(second.url,'Already filed')];
  a.deepEqual(M.available(done,live),[]);
  a.deepEqual(M.available(back,[]),back.inbox);
  a.deepEqual(M.available(back,[...live,...live]),back.inbox);
  a.equal(back.inbox[0].title,first.title);
  a.equal(back.inbox[0].note,first.note);
  a.throws(()=>edit(back,{type:'inbox',key:id}),/stale/);
  a.deepEqual(edit(back,{type:'undo',board:done}).chats,done.chats);
  const filed=add(back,3,[back.inbox[0],back.inbox[0]]);
  a.equal(filed.chats.length,2);a.equal(filed.chats[0].q,3);a.equal(filed.chats[0].done,false);
  a.equal(filed.chats[0].note,first.note);a.deepEqual(M.available(filed,live),[]);
  a.equal(edit(back,{type:'remove',key:id}).inbox.length,0);
});
test('backup import gives each ID exactly one location, preferring local data',()=>{
  const b=init(), back=edit(b,{type:'inbox',key:b.chats[0].key});
  a.deepEqual(edit(b,{type:'merge',board:back}).inbox,[]);
  a.deepEqual(edit(back,{type:'merge',board:b}).chats,back.chats);
  a.deepEqual(edit(M.initial(),{type:'merge',board:back}).inbox,back.inbox);
  a.throws(()=>M.sanitize({...b,inbox:back.inbox}),/invalid/);
});
test('Claude history captures titles alone and accepts only own-site chat destinations',()=>{
  const doc={title:'History',querySelectorAll:()=>[second.url,first.url].map(href=>({
    href,innerText:'Meeting plan\nPRIVATE PREVIEW\nYesterday',closest:q=>q==='main'
  }))};
  a.equal(M.historyPage('https://claude.ai/chats?sort=desc'),true);
  a.equal(M.historyPage('https://example.com/chats'),false);
  a.deepEqual(M.scan(doc,'https://claude.ai/chats').items,[M.candidate(second.url,'Meeting plan')]);
});
test('100 repeated drags across inbox, folder and quadrants always yield a single copy',()=>{
  let state=init();const id=state.chats[0].key,live=M.candidate(first.url,first.title);
  for(let i=0;i<100;i++){
    state=edit(state,{type:'inbox',key:id});
    a.equal(M.available(state,[live,live]).length,1);
    state=add(state,i%4+1,state.inbox,{folder:i%4?'':state.folders[0].id});
    a.equal(state.chats.filter(x=>x.key===id).length,1);
    a.equal(M.available(state,[live]).length,0);
    a.equal(state.chats[0].note,first.note);
  }
});

