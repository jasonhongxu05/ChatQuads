/* Extension integration suite for a clean Chromium profile. The HTTPS origins
   below are fulfilled locally. No account, cookies or live AI service is used. */
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
const root=resolve(__dirname,'..');
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const waitFor=async(fn,label)=>{
  for(let n=0;n<60;n++){
    if(await fn())return;
    await new Promise(r=>setTimeout(r,90));
  }
  throw Error('Timed out: '+label);
};

(async()=>{
  const ctx=await chromium.launchPersistentContext('',{
    headless:true,channel:'chromium',locale:'en-US',viewport:{width:1280,height:900},
    args:['--disable-extensions-except='+root,'--load-extension='+root]
  });
  ctx.setDefaultTimeout(7500);
  const errors=[];
  try{
    const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker');
    const ext=new URL(worker.url()).host;
    const getData=()=>worker.evaluate(async()=> (await chrome.storage.local.get('cqBoard')).cqBoard);
    console.log('OK: Manifest V3 service worker started');
    const pages=[];
    await ctx.route(/^https?:/,async route=>{
      if(!route.request().isNavigationRequest())return route.abort();
      const url=new URL(route.request().url());
      const name=url.hostname.split('.')[0];
      const second=url.pathname+'-other';
      await route.fulfill({contentType:'text/html',body:'<!doctype html><html><head><title>'+name+' title</title></head><body><nav><a href="'+url.pathname+'">'+name+' project</a><a href="'+second+'">Second chat</a></nav><main><article>BODY_MUST_STAY_PRIVATE</article></main></body></html>'});
    });
    for(const url of ['https://chatgpt.com/c/abc-001?foo=omit','https://claude.ai/chat/abc-002','https://gemini.google.com/u/1/app/abc-003']){
      const page=await ctx.newPage();pages.push(page);
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(url);
      await page.locator('#chatquads-root').waitFor({state:'attached'});
      assert.equal(await page.locator('#chatquads-root').evaluate(n=>n.shadowRoot),null);
      // Closed shadow DOM: exercise the actual edge button and current chat row.
      await page.mouse.click(1250,408);
      await page.waitForFunction(()=>document.activeElement?.id==='chatquads-root');
      await page.mouse.click(155,220);
      await page.keyboard.press('Enter');
      await waitFor(async()=> (await getData())?.chats.length===pages.length,'file current chat at '+url);
      const data=await getData();
      assert.ok(!JSON.stringify(data).includes('BODY_MUST_STAY_PRIVATE'));
      assert.ok(!JSON.stringify(data).includes('foo=omit'));
      assert.equal(data.chats[0].title,new URL(url).hostname.split('.')[0]+' project');
      console.log('OK: real content script and local storage on fixture',new URL(url).hostname);
    }
    const board=await ctx.newPage();
    await board.goto('chrome-extension://'+ext+'/board.html');
    await board.locator('.chat').first().waitFor();
    assert.equal(await board.locator('.chat').count(),3);
    await board.reload();
    await board.locator('.chat').first().waitFor();
    assert.equal(await board.locator('.chat').count(),3);
    const newPage=ctx.waitForEvent('page');
    await button(board,'chatgpt project').click();
    const opened=await newPage;await opened.waitForLoadState();
    assert.equal(opened.url(),'https://chatgpt.com/c/abc-001');
    console.log('OK: persistent shared board and sanitized reopen');
    await board.locator('.q1 .chat-link').first().dragTo(board.locator('.q1 .chat-link').last());
    await board.getByPlaceholder('Folder name').fill('Read next');
    await button(board,'Save').click();
    await button(board,'Read next').waitFor();
    assert.equal(await board.locator('.folder .chat').count(),2);
    await board.locator('.q1 .folder-name').dragTo(board.locator('.q2 .quad-head'));
    await board.locator('.q2 .folder-name').waitFor();
    assert.equal(await board.locator('.q2 .chat').count(),2);
    await board.locator('.q2 .finish').first().click();
    await button(board,'Done').click();
    await button(board,'Restore').click();
    await button(board,'Matrix').click();
    await waitFor(async()=>await board.locator('.q2 .chat').count()===2,'done/restore');
    console.log('OK: group, move, complete, restore');
    const playground=await ctx.newPage();
    await playground.goto('chrome-extension://'+ext+'/demo.html?lang=en');
    await playground.locator('.current .in-title').dragTo(playground.locator('.q3 .quad-head'));
    await playground.locator('.q3').getByText('Draft a client proposal').waitFor();
    await button(playground,'Undo').click();
    await playground.locator('.current').waitFor();
    for(const q of [1,2,3,4]){
      await playground.locator('.current .in-title').dragTo(playground.locator('.q'+q+' .quad-head'));
      await playground.locator('.q'+q).getByText('Draft a client proposal').waitFor();
      await button(playground,'Undo').click();
      await playground.locator('.current').waitFor();
    }
    await button(playground,'Select all').click();
    await playground.locator('.q4 .assign').click();
    await waitFor(async()=>await playground.locator('.q4 .chat').count()===9,'bulk filing');
    await button(playground,'Undo').click();
    await playground.locator('.current').waitFor();
    console.log('OK: repeated drops into all four quadrants, bulk assignment and undo');
    await playground.locator('.q2 .q-tools button').last().click();
    assert.equal(await playground.locator('.quad').count(),1);
    await button(playground,'All quadrants').click();
    await button(playground,'切换为简体中文').click();
    await playground.getByText('立即处理',{exact:true}).waitFor();
    assert.equal((await getData()).chats.length,3);
    console.log('OK: inbox drag, undo, focus, bilingual labels and demo isolation');
    assert.deepEqual(errors,[]);
  }finally{await ctx.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
