(() => {
  'use strict';
  const quadrants = [
    null,
    ['flash','立即处理','重要且紧急','Do first','Important & urgent'],
    ['calendar','安排时间','重要不紧急','Schedule','Important, not urgent'],
    ['clock','快速处理','紧急不重要','Handle quickly','Urgent, less important'],
    ['coffee','有空再看','不重要不紧急','Someday','Neither urgent nor important']
  ];
  // Compact original line icons. SVG nodes are created without parsing HTML.
  const paths={
    flash:'M13 2 4 14h7l-1 8 10-13h-8Z',
    calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5',
    clock:'M21 12a9 9 0 1 1-9-9m0 4v5l3 2M17 3h4v4m-5 1 5-5',
    coffee:'M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2',
    folder:'M3 7q0-2 2-2h5l2 2h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM3 10h18',
    addFolder:'M9 20H4q-2 0-2-2V6q0-2 2-2h5l2 3h9q2 0 2 2v3M17 13v9m-4.5-4.5h9',
    focus:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8',
    grid:'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
    inbox:'M3 13 6 4h12l3 9v7H3Zm0 0h6l1 3h4l1-3h6',
    checked:'M21 11v1a9 9 0 1 1-5-8M8 11l4 4 9-10',
    search:'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14Zm5 12 6 6',
    plus:'M5 12h14M12 5v14',x:'M6 6l12 12M18 6 6 18',down:'m6 9 6 6 6-6',
    more:'M5 12h.2M12 12h.2M19 12h.2',check:'m5 12 5 5L20 7',
    reload:'M20 9a8 8 0 1 0-1 8M20 4v5h-5',undo:'M4 9h10a6 6 0 0 1 0 12h-2M8 4 3 9l5 5',
    sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19m0-14-1.5 1.5M6.5 17.5 5 19',
    moon:'M21 14A9.5 9.5 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z',
    settings:'M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11M10 4a2 2 0 1 0 0 4 2 2 0 1 0 0-4M15 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4M8 16a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
    link:'M10 14 14 10m-5 1 5-6a4.25 4.25 0 0 1 6 6l-3 3m-2-1-5 6a4.25 4.25 0 0 1-6-6l3-3',
    upload:'M12 16V3M7 8l5-5 5 5M3 15v5h18v-5',download:'M12 3v13m-5-5 5 5 5-5M3 16v4h18v-4',
    shield:'M12 3 4 6v5q0 7 8 11 8-4 8-11V6ZM9 12l2 2 4-5',
    trash:'M3 6h18M9 3h6M6 6l1 15h10l1-15m-8 4v7m4-7v7',
    info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 8v5m0-9v.25',
    target:'M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6M12 1v3m0 16v3M1 12h3m16 0h3',
    sort:'M4 5h16M4 12h11M4 19h6',
    pen:'m4 16 12-12a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1Zm10-10 4 4'
  };
  const errors={
    invalid:['这份数据格式不对，请选择 ChatQuads 备份。','Choose a valid ChatQuads backup.'],
    invalidURL:['请粘贴三大平台的具体对话网址，分享链接和首页不适用。','Paste a ChatGPT, Claude or Gemini conversation URL, not a share link or home page.'],
    limit:['数据量过大，请先整理或缩小备份。','Too much data. Use a smaller backup.'],
    duplicateFolder:['这个象限里已有同名文件夹。','This quadrant already has a folder with that name.'],
    needName:['请填写文件夹名称。','Enter a folder name.'],
    needTitle:['请填写对话标题。','Enter a chat title.'],
    stale:['另一个标签页更新了看板，请重新操作。','Another tab updated the board. Try again.'],
    failed:['保存失败，请刷新页面再试。','Could not save. Refresh the page and retry.']
  };
  globalThis.CQAssets={quadrants,paths,errors};
})();
