const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');require('../app/js/oneiric.js');require('../app/js/consultation.js');const M=global.DreamOneiric;
const corpus=require('../app/data/mystic_corpus.json'),kb=require('../app/data/knowledge_base.json');
const fake='mock-owner-session-not-a-real-credential';
const input={story:'Caminaba junto a una puerta.'};
const a=M.analyze(input,corpus,DreamConsultation.analyze(input,kb));
test('personal setup uses only an authenticated catalog probe, never anonymous nor story',async()=>{
 const calls=[];const mock=async(u,o)=>{calls.push([u,o]);return {ok:true,json:async()=>({data:[{id:M.PERSONAL_MODEL}]})}};
 assert.equal(M.personalToken({getItem:k=>{assert.equal(k,'msb.personal.ai.session.v1');return fake}}),fake);
 assert.equal(M.personalToken({getItem:()=>{throw Error()}}),null);
 assert.equal(await M.personalAvailable(null,mock),false);assert.equal(calls.length,0);
 assert.equal(await M.personalAvailable(fake,mock),true);assert.equal(calls.length,1);
 assert.equal(calls[0][0],'https://personal-ai-gateway.manuelalvarezdianez.workers.dev/v1/models');assert.equal(calls[0][1].headers.Authorization,'Bearer '+fake);assert.equal(calls[0][1].body,undefined);
 assert.equal(await M.personalAvailable(fake,async()=>({ok:false})),false);
 assert.equal(await M.personalAvailable(fake,async()=>({ok:true,json:async()=>({data:[{id:'other'}]})})),false);
});
test('personal route pins the provider and model, reuses holistic prompt, and does not fall back',async()=>{
 let calls=0;const reply=await M.ai(input,a,[],{...M.personalConfig(fake),endpoint:'https://example.test/other',model:'other'},[],async(u,o)=>{calls++;assert.equal(u,'https://personal-ai-gateway.manuelalvarezdianez.workers.dev/v1/chat/completions');assert.equal(o.headers.Authorization,'Bearer '+fake);assert.equal(o.credentials,'omit');assert.equal(o.redirect,'error');const body=JSON.parse(o.body);assert.equal(body.model,M.PERSONAL_MODEL);assert.equal(body.stream,false);assert.equal(body.messages[0].role,'system');assert.match(body.messages[1].content,/Caminaba/);return {ok:true,json:async()=>({choices:[{finish_reason:'stop',message:{content:'Una lectura.'}}]})}});assert.equal(reply.text,'Una lectura.');assert.equal(reply.partial,false);assert.equal(calls,1);
 await assert.rejects(M.ai(input,a,[],M.personalConfig(fake),[],async()=>{calls++;return {ok:false,status:429}}),/429/);assert.equal(calls,2);
 await assert.rejects(M.ai(input,a,[],{personal:true,key:''},[],async()=>{throw Error('must not fetch')}),/Sesión personal/);
});
test('public provider unchanged and no automatic private selection in UI',async()=>{
 const config={endpoint:'https://dream-os-reading.manuelalvarezdianez.workers.dev/v1/chat/completions',model:'@cf/zai-org/glm-4.7-flash',key:''};
 await M.ai(input,a,[],config,[],async(u,o)=>{assert.equal(u,config.endpoint);assert.equal(o.headers.Authorization,undefined);assert.equal(JSON.parse(o.body).model,config.model);return {ok:true,json:async()=>({choices:[{message:{content:'Lectura pública.'}}]})}});
 const h=fs.readFileSync(require('node:path').join(__dirname,'../app/index.html'),'utf8'),js=fs.readFileSync(require('node:path').join(__dirname,'../app/js/oneiric-ui.js'),'utf8');
 assert.match(h,/id="personal-provider"[^>]*hidden/);assert.match(h,/<option value="public">/);assert.match(h,/<option value="personal" disabled>/);assert.doesNotMatch(h,/<input[^>]*id="ai-consent"[^>]*\bchecked\b/);assert.match(js,/ai-provider'\)\.addEventListener\('change',\(\)=>\{\$\('ai-consent'\)\.checked=false/);
});
