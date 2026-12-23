const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const errors=[]
 async function device(width,height){
  const p=await b.newPage({viewport:{width,height},acceptDownloads:true})
  p.setDefaultTimeout(5500);p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('url').pathToFileURL(process.cwd()+'/秘境弹珠.html').href)
  await p.waitForSelector('#start')
  return p
 }
 const a=await device(1200,800)
 await a.evaluate(()=>{
  for(let i=0;i<5;i++){selectMode(i);reset();begin();score=111+i;wave=i===1?6:1;elapsed=32;saveAndExit()}
  progress.coins=999;storeProgress();variations()
 })
 const rows=await a.locator('#modes small').allTextContents()
 assert.match(rows[0],/0%/);assert.match(rows[1],/第 6 波/);assert.match(rows[2],/58 秒/)
 await a.evaluate(()=>backupMenu())
 await a.check('#withRuns')
 const [file]=await Promise.all([a.waitForEvent('download'),a.getByText('导出存档',{exact:true}).click()])
 const buffer=fs.readFileSync(await file.path())
 assert.equal(JSON.parse(buffer).runs.filter(Boolean).length,5)
 const p=await device(390,844)
 const click=t=>p.getByText(t,{exact:true}).click()
 await p.evaluate(()=>{begin();score=555;saveAndExit();progress.coins=22;storeProgress();backupMenu()})
 const [picker]=await Promise.all([p.waitForEvent('filechooser'),click('导入存档')])
 await picker.setFiles({name:'transfer.json',mimeType:'application/json',buffer})
 assert.equal(await p.isChecked('#importProfile'),false)
 await click('恢复存档');await p.waitForSelector('#importNote:not(:empty)')
 await p.check('#import1');await click('恢复存档')
 await p.reload();await p.waitForSelector('#resume')
 assert.deepEqual(await p.evaluate(()=>[variant,progress.coins,...modes().map((_,i)=>readRun(i)?.score??null)]),[1,22,555,112,null,null,null])
 await p.click('#resume');await p.click('#pause');await click('重新开始')
 assert.deepEqual(await p.evaluate(()=>[mode,score]),['ready',0])
 await p.click('#start')
 await p.reload();await p.waitForSelector('#resume')
 await p.click('#resume');await p.click('#pause');await click('撤销重开');await click('恢复上一局')
 assert.deepEqual(await p.evaluate(()=>[mode,score,wave,priorRun(),readRun(0).score]),['play',112,6,null,555])
 await p.evaluate(()=>saveAndExit())
 await p.click('#start');await click('开始新局')
 await p.evaluate(()=>saveAndExit());await p.click('#gear');await click('存档管理')
 await click('撤销重开');await click('恢复上一局')
 assert.deepEqual(await p.evaluate(()=>[mode,score,priorRun()]),['play',112,null])
 assert.deepEqual(errors,[])
 console.log('Previews, 5-run export, isolated portrait import, selective restore, pause and menu undo, reload and single use OK')
 }finally{await b.close()}
})()
