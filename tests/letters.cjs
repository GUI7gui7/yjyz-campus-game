// Drive the actual dialogue choices and reload the postcard save between scenes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../game-source/src/life/bonds.js'), 'utf8');
let saved, scene, html, destination;
function load() {
  return vm.runInNewContext(source + '\nclassPostcards', {
    day:0, daynames:['周一'], time:700, fmt:String, esc:String, schoolPortrait:()=>'',
    getItem:()=>saved && JSON.parse(saved),
    putItem:(key,value)=>{ saved=JSON.stringify(value); return true },
    walkGuide:{to(id,f,n,title,label,act){destination=id;act()}}, btn:text=>text,
    modal:(_key,_title,_sub,body)=>{ html=body; scene=null },
    novel:{ read:(actor,text)=>[[actor,text]], show:card=>{ scene=card } }
  });
}
function pick(i=0) {
  scene.choices[i][1]();
  scene?.next?.();
}

// A note received after class credits that lesson. One meal prompts one confession.
let story=load();
assert.equal(story.summary().alert,false);
story.eventDone('lesson');
assert.equal(story.summary().alert,true);
assert.match(story.summary().title,/林溪/);
story.choose(0);
pick(); pick();
assert.match(html,/主动表白/);
story.eventDone('meal');
assert.equal(story.eventDone('meal'),'');
story.show(); pick();
assert.equal(scene.title,'林溪的告白');
pick(2);
story=load();
assert.equal(story.summary().alert,false);
assert.equal(story.snapshot().waiting[0],true);
story.show();
assert.match(html,/回复那封信/);
story.letter(false); pick();
assert.equal(story.snapshot().states[0],'dating');
assert.equal(story.agree(2),false,'Only one partner at a time');

// Visits must be in order, with a genuine campus activity between them.
for (const [i,place] of ['swan','lib','zhuangyuan'].entries()) {
  story=load();
  if (i) {
    story.date(i);
    assert.notEqual(destination,place);
    story.eventDone('lesson');
  }
  story.date(i);
  assert.equal(destination,place);
  pick(1);
}
assert.deepEqual(JSON.parse(saved).stories[0].dates,[1,1,1]);
story.friends(true);
assert.equal(load().snapshot().states[0],'friends');

// Start a different story and speak first. Declining stays final after reload.
story.choose(2); pick();
story.eventDone('lesson'); story.show(); pick();
story.letter(true);
assert.equal(scene.actor,'许棠');
pick();
assert.equal(load().snapshot().states[2],'dating');
story.friends(true);
story.choose(1); pick();
story.eventDone('lesson'); story.show(); pick();
story.eventDone('meal'); story.show(); pick(); pick(1);
story=load();
assert.equal(story.snapshot().states[1],'friends');
assert.equal(story.agree(1),false);
assert.equal(story.summary().alert,false);
story.eventDone('sport'); story.show(); pick();
story.eventDone('lesson'); story.show();
assert.ok(scene.choices.every(([label])=>!label.includes('喜欢你')));
assert.deepEqual(JSON.parse(saved).stories[0].dates,[1,1,1],'Changing classmates keeps memories');
console.log('PASS letters, both confession routes, delayed reply, dates, friendship and reload');
