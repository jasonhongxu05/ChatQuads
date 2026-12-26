(() => {
  'use strict';
  const embedded=location.protocol==='https:';
  const controller=CQMount({
    mode:embedded?'page':'standalone',
    scan:()=>embedded?CQCore.scan(document,location.href):{current:'',items:[]},
    async read(){return (await chrome.storage.local.get('cqBoard')).cqBoard || CQCore.initial();},
    async write(rev,action){
      const result=await chrome.runtime.sendMessage({type:'cq:apply',rev,action});
      if(result?.error||!result?.board)throw Error(result?.error||'failed');
      return result.board;
    },
    watch(next){
      chrome.storage.onChanged.addListener((changes,area)=>{
        if(area==='local' && changes.cqBoard?.newValue) next(changes.cqBoard.newValue.rev);
      });
    }
  });
  if(embedded)chrome.runtime.onMessage.addListener((message,sender,reply)=>{
    if(sender.id===chrome.runtime.id && message?.type==='cq:toggle'){
      controller.toggle();reply({ok:true});
    }
  });
})();
