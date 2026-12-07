import {test,expect} from '@playwright/test';
test('実際のピアノ曲を読み込み、再生・速度変更・シーク・停止できる',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const connect=AudioNode.prototype.connect;AudioNode.prototype.connect=function(destination:any,...args:any[]){if(destination instanceof AudioDestinationNode){const analyser=this.context.createAnalyser();analyser.fftSize=512;(window as any).pianoAnalyser=analyser;connect.call(this,analyser);}return (connect as any).call(this,destination,...args);};});
 await page.goto('./');
 await expect(page.getByRole('heading',{name:'ローリンガール'})).toBeVisible();
 await expect(page.getByRole('slider',{name:'再生位置'})).toHaveAttribute('max',/188\./);
 await expect(page.getByText('104 BPM',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'再生',exact:true}).click();
 await expect(page.getByRole('button',{name:'一時停止',exact:true})).toBeVisible();
 await expect.poll(()=>page.getByRole('slider',{name:'再生位置'}).inputValue(),{timeout:10000}).not.toBe('0');
 await expect.poll(()=>page.evaluate(()=>{const a=(window as any).pianoAnalyser;if(!a)return 0;const data=new Float32Array(a.fftSize);a.getFloatTimeDomainData(data);return Math.max(...data.map(Math.abs));})).toBeGreaterThan(.001);
 await page.getByRole('button',{name:'一時停止',exact:true}).click();const at=await page.getByRole('slider',{name:'再生位置'}).inputValue();await page.waitForTimeout(250);expect(await page.getByRole('slider',{name:'再生位置'}).inputValue()).toBe(at);
 await page.getByRole('slider',{name:'練習速度'}).fill('0.75');await expect(page.getByText('156 BPM',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'左手',exact:true}).click();await expect(page.getByRole('button',{name:'左手',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('slider',{name:'再生位置'}).fill('25');await expect(page.getByRole('slider',{name:'再生位置'})).toHaveValue('25');
 await page.getByRole('button',{name:'最初に戻る'}).click();await expect(page.getByRole('slider',{name:'再生位置'})).toHaveValue('0');
 expect(errors).toEqual([]);await page.screenshot({path:'artifacts/desktop.png',fullPage:true});
});
test('短い区間を実際に繰り返して曲末へ進まない',async({page})=>{
 await page.goto('./');await expect(page.getByRole('heading',{name:'ローリンガール'})).toBeVisible();
 await page.getByRole('button',{name:'練習設定',exact:true}).click();await page.getByRole('switch',{name:'はじめに4拍カウント'}).click();await page.getByRole('button',{name:'閉じる',exact:true}).click();
 await page.getByRole('spinbutton',{name:'終了小節'}).fill('1');await page.getByRole('switch',{name:'くり返し練習'}).click();
 await page.getByRole('slider',{name:'練習速度'}).fill('1.25');await page.getByRole('button',{name:'再生',exact:true}).click();await expect(page.getByRole('button',{name:'一時停止',exact:true})).toBeVisible();
 await page.waitForTimeout(2600);expect(Number(await page.getByRole('slider',{name:'再生位置'}).inputValue())).toBeLessThan(1.16);await expect(page.getByRole('button',{name:'一時停止',exact:true})).toBeVisible();
});
test('公開サイトの曲カタログから実際のピアノMIDIを開ける',async({page,request})=>{
 const search=await request.get('catalog.json');expect(search.ok()).toBeTruthy();const data=await search.json();const rolling=data.results.find((s:any)=>s.id==='2562');expect(rolling.hasMidi).toBe(true);
 const midi=await request.get(rolling.file);expect((await midi.body()).subarray(0,4).toString()).toBe('MThd');
 await page.goto('./');await page.getByRole('button',{name:'曲を変更'}).click();await page.getByPlaceholder('例：ローリンガールを弾きたい').fill('ローリンガールを弾きたい');await page.getByRole('button',{name:'探す',exact:true}).click();await expect(page.getByText('Rolling Girl (marasy8 ver.)',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'この曲を練習'}).click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByRole('heading',{name:'ローリンガール'})).toBeVisible();await expect(page.getByRole('slider',{name:'再生位置'})).toHaveAttribute('max',/188\./);
 await page.getByRole('button',{name:'曲を変更'}).click();await page.getByPlaceholder('例：ローリンガールを弾きたい').fill('よろこびの歌');await page.getByRole('button',{name:'探す',exact:true}).click();await page.getByRole('button',{name:'この曲を練習'}).click();await expect(page.getByRole('heading',{name:'よろこびの歌'})).toBeVisible();
});
test('MIDIとMusicXMLの持ち込み・無効なファイルのエラー表示',async({page})=>{
 await page.goto('./');await page.locator('input[type=file]').setInputFiles('public/midi/ode-to-joy.mid');await expect(page.getByRole('heading',{name:'ode-to-joy'})).toBeVisible();
 const xml='<?xml version="1.0"?><score-partwise version="4.0"><work><work-title>Test</work-title></work><part-list><score-part id="P1"><part-name>Piano</part-name><midi-instrument id="I1"><midi-program>1</midi-program></midi-instrument></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes><direction><sound tempo="60"/></direction><note><pitch><step>C</step><octave>4</octave></pitch><duration>2</duration><tie type="start"/><staff>1</staff></note><note><pitch><step>C</step><octave>4</octave></pitch><duration>2</duration><tie type="stop"/><staff>1</staff></note><backup><duration>4</duration></backup><note><pitch><step>C</step><octave>3</octave></pitch><duration>4</duration><staff>2</staff></note></measure></part></score-partwise>';
 await page.locator('input[type=file]').setInputFiles({name:'ピアノのテスト.musicxml',mimeType:'application/xml',buffer:Buffer.from(xml)});await expect(page.getByRole('heading',{name:'ピアノのテスト'})).toBeVisible();await expect(page.getByRole('slider',{name:'再生位置'})).toHaveAttribute('max','4');
 const dl=page.waitForEvent('download');await page.getByRole('button',{name:'MIDIを保存'}).click();expect((await dl).suggestedFilename()).toBe('ピアノのテスト.mid');
 await page.locator('input[type=file]').setInputFiles({name:'repeated.musicxml',mimeType:'application/xml',buffer:Buffer.from(xml.replace('</measure>','<barline><repeat direction="backward"/></barline></measure>'))});await expect(page.getByRole('alert')).toContainText('繰り返し記号');
 await page.locator('input[type=file]').setInputFiles({name:'invalid.mid',mimeType:'audio/midi',buffer:Buffer.from('invalid')});await expect(page.getByRole('alert')).toBeVisible();await expect(page.getByRole('heading',{name:'ピアノのテスト'})).toBeVisible();
});
test('弾くまで待つモードはPC鍵盤で先へ進む',async({page})=>{
 await page.goto('./');await page.getByRole('button',{name:'よろこびの歌 L. v. Beethoven'}).click();await expect(page.getByRole('heading',{name:'よろこびの歌'})).toBeVisible();
 await page.getByRole('button',{name:'練習設定',exact:true}).click();await page.getByRole('switch',{name:'はじめに4拍カウント'}).click();await page.getByRole('switch',{name:'弾くまで待つ'}).click();await page.getByRole('button',{name:'閉じる',exact:true}).click();
 await page.getByRole('button',{name:'再生',exact:true}).click();await expect(page.getByText('次の音を弾くと進みます')).toBeVisible();await page.keyboard.press('d');await expect(page.getByText('次の音を弾くと進みます')).toHaveCount(0);await expect.poll(async()=>Number(await page.getByRole('slider',{name:'再生位置'}).inputValue())).toBeGreaterThan(.05);
});
test('スマートフォンでも横にはみ出さず操作できる',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('./');await expect(page.getByRole('heading',{name:'ローリンガール'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);await page.getByRole('button',{name:'曲を変更'}).click();await expect(page.getByRole('dialog')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);await page.getByRole('button',{name:'閉じる',exact:true}).click();await page.screenshot({path:'artifacts/mobile.png',fullPage:true});
});
