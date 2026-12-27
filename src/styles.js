/* Adopted into the shadow root. No external style sheets, fonts or images. */
globalThis.CQStyle=`
:host{all:initial!important;display:block!important;position:static!important;width:0!important;height:0!important;z-index:auto!important}
*{box-sizing:border-box}
[hidden]{display:none!important}
.surface,.launcher{
  --bg:#f5f6f8;--card:#fff;--ink:#1d292d;--muted:#637079;--soft:#78828d;--line:#e3e7eb;--hover:#edf1f4;
  --act:#1e3133;--on:#fff;--hint:#f4f6f7;--accent:#12735e;--warn:#bd473a;--shadow:0 18px 64px #15202c20;
  font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",Arial,sans-serif;
  color-scheme:light;color:var(--ink);text-align:left;letter-spacing:normal;text-transform:none;direction:ltr;
  font-synthesis:none;-webkit-font-smoothing:antialiased;
}
.dark{
  --bg:#161b20;--card:#20272d;--ink:#eef0f3;--muted:#b4bdc7;--soft:#a0adb9;--line:#35414b;--hover:#313d47;
  --act:#b3ebdb;--on:#102e26;--hint:#273139;--accent:#83ded0;--warn:#ffa99c;--shadow:0 18px 64px #0005;
  color-scheme:dark
}
button,input,select{font:inherit;color:inherit;line-height:1.4;min-width:0;margin:0;padding:0;border:0;background:none}
button{display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;white-space:nowrap;transition:background .14s,color .14s,border-color .14s}
button:disabled{cursor:default}button svg,svg{flex:none;display:block}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
h2,p{margin:0}h2{font-size:16px;line-height:1.4;font-weight:650}
input::placeholder{color:var(--soft);opacity:1}
.grow{flex:1}.truncate{display:block;min-width:0;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;text-align:left}
.mark{width:32px;height:32px;background:#1e2c2e;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;padding:6px;gap:3px;border-radius:9px;flex:none}
.mark i:first-child{background:#ff826f;border-radius:4px 0 0}
.mark i:nth-child(2){background:#71d9bc;border-radius:0 4px 0 0}
.mark i:nth-child(3){background:#ffd084;border-radius:0 0 0 4px}
.mark i:nth-child(4){background:#b7a5ff;border-radius:0 0 4px;position:relative}
.mark i:nth-child(4):after{content:"";position:absolute;left:0;bottom:-2px;border-width:3px 4px 0 0;border-color:#b7a5ff transparent;border-style:solid}
.launcher{position:fixed;right:10px;top:43vh;z-index:2147483646;border:1px solid var(--line);box-shadow:0 4px 14px #15232925;background:var(--card);border-radius:14px;padding:4px;gap:0}
.launch-name{max-width:0;overflow:hidden;font-weight:650;transition:max-width .18s,padding .18s}
.launcher:is(:hover,:focus-visible) .launch-name{max-width:105px;padding:0 8px}
.surface{border:0;padding:0;background:var(--bg);overflow:hidden;isolation:isolate}
.overlay{position:fixed;inset:0;width:min(1220px,96vw);max-width:none;height:min(840px,93dvh);max-height:none;margin:auto;border-radius:20px;box-shadow:0 24px 100px #050d1f38;outline:none}
.overlay::backdrop{background:#121e2a60;backdrop-filter:blur(4px)}
.standalone{position:fixed;inset:0;width:100%;height:100dvh;display:flex;align-items:center;justify-content:center;padding:clamp(0px,2vw,32px);background:var(--bg)}
.standalone .shell{max-width:1260px;max-height:880px;border:1px solid var(--line);border-radius:20px;box-shadow:0 12px 42px #1e354410}
.shell{width:100%;height:100%;display:grid;grid-template-rows:72px minmax(0,1fr) 36px;background:var(--card);overflow:hidden}
.header,.brand,.head-tools,.finder,.side-head,.in-label,.bulk,.hint,.toolbar,.tabs,.filters,.status,.quad-head,.quad-heading,.q-line,.q-tools,.folder-head,.chat,.candidate,.pop-head,.foot,.backups,.summary-row,.toast{display:flex;align-items:center}
.header{position:relative;z-index:2;padding:0 22px;gap:20px;border-bottom:1px solid var(--line);justify-content:space-between}
.brand{gap:10px;flex:none;width:230px}
.brand strong{font:700 21px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;letter-spacing:-.9px}
.demo{font-size:12px;color:var(--muted);padding:2px 7px;border:1px solid var(--line);border-radius:6px}
.head-tools{gap:6px}
.finder{height:38px;background:var(--hint);gap:9px;flex:1;max-width:390px;border:1px solid var(--line);border-radius:10px;color:var(--muted);padding:0 10px}
.finder:focus-within{border-color:var(--accent);background:var(--card)}
.finder input{color:var(--ink);flex:1;background:transparent;border:0;padding:0;width:100%;outline:0}
.finder kbd{font:12px/18px monospace;color:var(--soft);padding:0 5px;border:1px solid var(--line);background:var(--card);border-radius:5px}
.btn{background:var(--card);border:1px solid var(--line);border-radius:9px;padding:0 14px;min-height:36px;font-weight:550}
.btn:hover,.icon:hover,.tab:hover,.filter:hover,.text:hover,.danger:hover{background:var(--hover)}
.primary,.primary:hover{background:var(--act);border-color:var(--act);color:var(--on)}
.primary:hover{filter:brightness(1.16)}.primary.paste{margin-left:8px}
.icon{height:30px;width:30px;color:var(--muted);border-radius:7px;flex:none}
.icon:hover{color:var(--ink)}.language{font-size:13px;font-weight:650}
.close{margin-left:5px}.close svg{width:20px;height:20px}
.text,.danger{padding:4px 6px;color:var(--accent);font-weight:550;border-radius:6px}
.danger{color:var(--warn)}
.panel{display:grid;grid-template-columns:clamp(210px,22%,280px) minmax(0,1fr);overflow:hidden;min-height:0}
.panel.wide{grid-template-columns:minmax(0,1fr)}
.side{min-height:0;min-width:0;display:flex;flex-direction:column;border-right:1px solid var(--line);background:var(--card);padding:0 13px 16px}
.side-head{height:66px;flex:none;gap:8px;padding:0 3px 0 9px}
.count,.number{font-size:12px;line-height:19px;font-weight:600;padding:0 6px;background:var(--hover);border-radius:6px;color:var(--muted);font-variant-numeric:tabular-nums}
.inbox-body,.list,.summary,.form{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
.inbox-body{flex:1;min-height:0}.in-label{color:var(--muted);font-size:13px;font-weight:500;padding:0 8px 8px;min-height:30px}
.in-label .text{font-size:12px;padding:2px 4px}
.current+.in-label,.filed+.in-label{margin-top:21px;border-top:1px solid var(--line);padding-top:17px}
.candidate{position:relative;gap:8px;min-height:44px;padding:5px 4px 5px 8px;border-radius:9px;cursor:grab}
.current,.filed{background:var(--hint);border:1px solid var(--line);min-height:48px}
.filed{display:flex;gap:8px;width:100%;justify-content:start;border-radius:9px;padding:8px 10px;color:var(--accent)}
.candidate.picked{background:color-mix(in srgb,var(--accent) 10%,var(--card))}
.candidate:hover,.filed:hover,.chat:hover,.folder-head:hover{background:var(--hint)}
.choose{width:15px;height:15px;flex:none;border-radius:4px;border:1px solid color-mix(in srgb,var(--muted) 46%,var(--card));color:var(--on)}
.choose.selected{background:var(--act);border-color:var(--act)}.choose:hover{border-color:var(--accent)}
.in-title,.chat-link,.folder-name{flex:1;justify-content:flex-start;overflow:hidden;text-align:left;padding:4px 0;cursor:grab}
.in-title:hover,.chat-link:hover .copy>.truncate:first-child{color:var(--accent)}
.in-title{gap:7px;font-size:14px;min-height:29px}.file{width:24px}
.candidate:not(:hover,:focus-within,.current) .file{opacity:.55}
.provider{display:inline-flex;flex:none;width:20px;height:20px;align-items:center;justify-content:center}
.provider.ChatGPT{color:#139879}.provider.Claude{color:#dc6944}.provider.Gemini{color:#527ded}
.dark .provider.ChatGPT{color:#6ed0b0}.dark .provider.Claude{color:#f39774}.dark .provider.Gemini{color:#84a5fc}
.hint,.bulk{margin-top:16px;padding:13px 12px;border-radius:11px;background:var(--hint);gap:9px}
.hint{font-size:13px;color:var(--muted);line-height:1.7;align-items:flex-start}.hint svg{margin-top:3px}
.bulk .btn{flex:1}.side-help{padding:12px}
.work{display:grid;min-width:0;grid-template-rows:66px minmax(0,1fr);background:var(--bg);padding:0 20px 19px}
.toolbar{justify-content:space-between;gap:8px;min-width:0}
.tabs{gap:10px}.tab{gap:7px;border-radius:8px;font-weight:500;color:var(--muted);height:34px;padding:0 8px}
.tab.active{font-weight:650;color:var(--ink)}
.tab.active .number{color:var(--card);background:var(--ink)}
.filters{gap:3px;padding:3px;background:var(--card);border-radius:10px;border:1px solid var(--line)}
.filter{font-size:13px;gap:3px;border-radius:7px;padding:5px 9px;color:var(--muted);height:28px}
.filter .provider{width:17px;height:17px}.filter svg{width:15px;height:15px}
.filter.active{background:var(--hover);color:var(--ink);font-weight:600}
.matrix{display:grid;min-height:0;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:15px}
.matrix.focusing{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
.quad,.completed{background:var(--card);border:1px solid var(--line);border-radius:15px;box-shadow:0 2px 4px #25374604;overflow:hidden;min-height:0}
.quad{display:flex;flex-direction:column;--wash:color-mix(in srgb,var(--tone) 14%,var(--card));--tint:color-mix(in srgb,var(--tone) 6%,var(--card))}
.q1{--tone:#d34637}.q2{--tone:#10816a}.q3{--tone:#bb7914}.q4{--tone:#7958be}
.dark .q1{--tone:#ff9186}.dark .q2{--tone:#6ed9bc}.dark .q3{--tone:#f6be6b}.dark .q4{--tone:#b59bf3}
.quad-head{min-height:72px;padding:12px 14px 12px 17px;gap:6px;flex:none;border-bottom:1px solid color-mix(in srgb,var(--tone) 14%,var(--card));background:var(--tint)}
.quad-heading{flex:1;gap:12px;min-width:0}.q-head{min-width:0}
.q-icon{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:var(--wash);color:var(--tone)}
.q-line{gap:9px}.q-line h2{letter-spacing:.1px}.q-line .count{background:var(--wash);color:var(--tone);line-height:18px}
.subtitle{display:block;margin-top:3px;color:var(--muted);font-size:13px}
.q-tools{gap:2px}.q-tools .icon:hover,.assign{color:var(--tone);background:var(--wash)}
.assign{font-size:13px;padding:6px 9px;border-radius:7px;font-weight:600}.quad-head:has(.assign) .q-tools{display:none}
.list{flex:1;min-height:0;display:flex;flex-direction:column;gap:4px;padding:10px 11px}
.list>*{flex:none;min-width:0}
.folder{border-radius:10px}.folder-head{padding:1px 5px 1px 7px;border-radius:8px}
.folder-name{gap:8px;font-weight:600;min-height:35px}
.folder-name svg:first-child{color:var(--soft)}.collapsed .folder-name svg:first-child{transform:rotate(-90deg)}
.folder-name svg:nth-child(2){color:var(--tone);fill:var(--wash)}.folder-name .count{background:transparent;font-size:12px;color:var(--muted);padding:0}
.folder-children{margin:0 0 2px 15px;border-left:1px solid var(--line);padding-left:9px}
.chat{gap:1px;min-height:42px;padding:2px 4px 2px 8px;border-radius:9px;background:var(--card)}
.chat-link{gap:9px;min-height:34px}
.copy{flex:1;min-width:0;line-height:1.55}.note{font-size:13px;color:var(--muted);margin-top:1px}
.chat .icon,.folder-head .icon{width:27px;height:27px}.more{color:var(--soft)}
.finish:hover{color:var(--accent);background:color-mix(in srgb,var(--accent) 11%,var(--card))}
.chat:not(:hover,:focus-within) .finish{opacity:0}
.chat:not(:hover,:focus-within) .more,.folder-head:not(:hover,:focus-within) .icon{opacity:.66}
.smallhint{font-size:13px;padding:9px 12px;color:var(--muted)}
.empty,.drop-empty{flex:1;min-height:56px;color:var(--soft);display:flex;justify-content:center;align-items:center;padding:12px;font-size:14px}
.drop-empty{border:1px dashed var(--line);border-radius:11px;white-space:normal}
.drop-empty:hover,.dragging .drop-empty{background:var(--tint);border-color:var(--tone);color:var(--tone)}
.over{outline:2px solid var(--tone);outline-offset:-2px;background:var(--wash)!important}
.in-title>*,.chat-link>*,.folder-name>*{pointer-events:none}.candidate,.chat,.folder-head{user-select:none;-webkit-user-select:none}.faded{opacity:.4}
.status{justify-content:space-between;gap:6px;border-top:1px solid var(--line);color:var(--muted);font-size:12px;padding:0 21px}
.status svg{color:var(--accent)}
.modal{position:fixed;inset:0;margin:auto;border:1px solid var(--line);border-radius:18px;padding:0;background:var(--card);color:var(--ink);width:min(454px,94vw);max-width:none;max-height:none;box-shadow:var(--shadow);overflow:hidden}
.modal::backdrop{background:#12232e50;backdrop-filter:blur(3px)}
.form{display:flex;flex-direction:column;gap:15px;max-height:90dvh;padding:23px;background:var(--card)}
.form>*{flex:none}.pop-head{justify-content:space-between;gap:10px;margin-bottom:4px}.pop-head h2{font-size:19px;overflow-wrap:anywhere}
.fields{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:10px}.field,.fieldname{display:block;min-width:0}
.fieldname{font-size:14px;font-weight:550;margin-bottom:6px}
.input{height:40px;display:block;width:100%;font-size:14px;background:var(--card);border:1px solid var(--line);border-radius:9px;padding:0 11px}
select.input{padding-right:27px;text-overflow:ellipsis;cursor:pointer}
.help{color:var(--muted);font-size:14px;line-height:1.7}
.backups{gap:10px}.summary{max-height:125px;padding:10px;background:var(--hint);border-radius:10px}.summary-row{gap:8px;padding:4px 0}
.error{font-size:13px;color:var(--warn)}.error:empty{display:none}
.foot{gap:9px;margin-top:6px}.foot .danger{font-size:13px}
.toast{position:absolute;z-index:5;left:50%;bottom:48px;transform:translateX(-50%);background:var(--ink);color:var(--card);box-shadow:var(--shadow);border-radius:12px;padding:10px 16px;gap:15px;width:max-content;max-width:88%;overflow-wrap:anywhere}
.undo{color:inherit;text-decoration:underline;text-underline-offset:4px;font-weight:600}
@media (max-width:1060px){
 .standalone{padding:0}.standalone .shell{max-height:none;border:0;border-radius:0}
 .brand{width:auto}.work{padding:0 13px 13px}.matrix{gap:11px}
 .quad-head{padding:10px 9px 10px 12px;min-height:65px}.quad-heading{gap:9px}
 .q-tools,.tabs{gap:0}.list{padding:7px}.side{padding:0 9px 12px}.header{padding:0 15px;gap:15px}
 .filter{padding:4px 6px}.q-icon{width:32px;height:32px}
 .folder-children{margin-left:11px;padding-left:5px}.chat-link{gap:6px}
 .quad-head:has(.assign) .q-icon{display:none}.shell{grid-template-rows:62px minmax(0,1fr) 34px}
 .side-head{height:56px}.work{grid-template-rows:56px minmax(0,1fr)}
}
@media(max-height:750px) and (min-width:761px){
 .standalone{padding:0}.standalone .shell{border:0;border-radius:0}
 .shell{grid-template-rows:56px minmax(0,1fr) 29px}.work{grid-template-rows:50px minmax(0,1fr);padding-bottom:12px}
 .matrix{gap:11px}.quad-head{min-height:56px;padding:7px 12px}.list{padding:6px 9px;gap:2px}
 .chat{min-height:35px;padding-block:0}.folder-name{min-height:31px}.side-head{height:52px}
}
@media(max-width:920px){
 .filter:not(:first-child)>span:last-child,.finder kbd,.q-icon{display:none}
 .filter{padding:5px 9px}.head-tools{gap:3px}.brand{gap:6px}.brand strong{font-size:19px}
 .quad-head{gap:2px}.q-line{gap:5px}.q-tools .icon{width:25px}
 .q-line h2{font-size:15px}.subtitle{font-size:12px}.tab{gap:5px}
 .chat:not(:hover,:focus-within) .finish{display:none}
}
@media(max-width:760px){
 .surface.overlay{width:100vw;height:100dvh;border-radius:0}
 .shell{grid-template-rows:auto minmax(0,1fr) 32px}.panel{display:flex;flex-direction:column;overflow:auto;overscroll-behavior:contain}
 .header{flex-wrap:wrap;gap:9px;padding:11px 13px}.head-tools{margin-left:auto}.brand .mark{width:28px;height:28px;padding:5px}
 .finder{order:3;max-width:none;flex:1 0 100%;height:35px}
 .brand strong{font-size:18px}.demo{font-size:11px}.primary.paste{margin-left:2px;min-height:32px;padding:0 9px}
 .side{padding:0 12px 10px;flex:none;max-height:240px;border:0;border-bottom:1px solid var(--line)}
 .inbox-body{flex:0 1 auto}.side-head{height:44px}.in-label{display:none}.hint{display:none}.bulk{padding:6px;margin-top:5px}
 .candidate{min-height:38px}.work{display:block;padding:0 11px 12px;flex:1;min-height:auto}.toolbar{min-height:54px;flex-wrap:wrap}
 .matrix{grid-template-columns:minmax(0,1fr);grid-template-rows:auto;gap:12px}.quad{min-height:162px}
 .q-icon{display:grid}.quad-head{padding:9px 12px}.q-tools .icon{width:32px}.tab{font-size:14px;padding:0 5px}
 .list{padding:6px 10px}.chat:not(:hover,:focus-within) .finish{display:inline-flex;opacity:.7}
 .filters{gap:0}.filter{padding:4px 6px}.status{padding:0 13px}.status>span:last-child{display:none}
}
@media(max-width:480px){
 .tab .number,.paste span,.brand .demo{display:none}.q-line h2{font-size:16px}.filters{padding:2px}
 .form{padding:17px}.fields{grid-template-columns:minmax(0,1fr)}.foot{gap:5px}.btn{padding:0 10px}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}

.side{--tone:var(--accent);--wash:color-mix(in srgb,var(--accent) 7%,var(--card))}
.side.over .hint{background:var(--accent);color:var(--card)}
.side.over .candidate{pointer-events:none}
.inbox-body{overflow-anchor:none}
.older-box{display:grid;justify-items:center;gap:4px;margin:9px 3px 10px;color:var(--muted);font-size:12px;text-align:center}
.older{border-radius:9px;padding:9px;color:var(--accent);font-size:13px;font-weight:550;width:100%}
.older:hover{background:var(--hint)}.older:disabled{color:var(--muted)}
.older-box p{line-height:1.5;padding:0 5px}
.sync-option{display:flex;align-items:flex-start;gap:9px;cursor:pointer;margin-top:-4px;font-size:14px}
.sync-title{width:16px;height:16px;margin-top:2px;accent-color:var(--accent);cursor:pointer}
.sync-option small{display:block;color:var(--muted);font-size:12px;margin-top:2px}
.native-status{font:14px/1.5 system-ui,sans-serif;position:fixed;top:22px;left:50%;transform:translateX(-50%);z-index:2147483647;pointer-events:none;max-width:min(480px,84vw);background:#1d3132;color:#effefa;box-shadow:0 5px 24px #0002;padding:11px 16px;border-radius:12px}
.burst{position:absolute;width:1px;height:1px;pointer-events:none;z-index:8}
.burst i{position:absolute;left:-2px;top:-3px;width:5px;height:7px;opacity:0;border-radius:2px}
.version{font-variant-numeric:tabular-nums;margin-left:6px}
.return:hover{color:var(--accent);background:var(--hint)}
@media(hover:hover){
 .chat:not(:hover,:focus-within) .return{width:0;opacity:0}
}
@media(max-width:620px){.status .grow+span:not(.version){display:none}}
`;
