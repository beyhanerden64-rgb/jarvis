'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'), test=require('node:test');
const source=fs.readFileSync(process.env.SATURN_GECKONUM_SOURCE || require('node:path').join(__dirname,'..','app.js'),'utf8');
const late=source.split('\n').find(l=>l.startsWith('window.jarvisGec = ('));
const bubble=source.slice(source.indexOf('function bubble(kind, text, opts = {})'),source.indexOf('\nfunction note(text, undo)'));
assert(late&&bubble);
function setup(){
 const row=(tag='div')=>({tag,className:'',dataset:{},children:[],textContent:'',append(...nodes){this.children.push(...nodes)},classList:null});
 function element(tag){const d=row(tag);d.classList={contains:s=>d.className.split(/\s+/).includes(s),add:s=>{if(!d.classList.contains(s))d.className+=' '+s}};return d}
 const feed=element('feed');feed.insertBefore=(el,anchor)=>{const i=feed.children.indexOf(anchor);assert(i>=0);feed.children.splice(i,0,el)};
 let spoken=0;
 const ctx=vm.createContext({window:{},document:{createElement:element,getElementById:id=>id==='feed'?feed:null},navigator:{onLine:true},$:id=>id==='feed'?feed:null,setting:()=> '0',bekleyen:()=>false,sonucuOku:()=>{spoken++},setTimeout:()=>{}});
 vm.runInContext(late+'\n'+bubble,ctx);
 const w=ctx.window.jarvisGec,add=(kind,text)=>ctx.bubble(kind,text).el;
 const start=text=>{w.yeni();const me=add('me',text);return me;};
 const delayed=(ticket,text)=>{w.bas(ticket);return add('ai',text);};
 return {feed,w,start,add,delayed,spoken:()=>spoken};
}
test('two earlier inserts cannot move a subsequent old reply before its own command',()=>{
 const h=setup(),a=h.start('A'); h.add('ai','A started');const t1=h.w.al();
 const b=h.start('B');h.add('ai','B started');const t2=h.w.al();
 const c=h.start('C');h.add('ai','C started');
 const oldOne=h.delayed(t1,'A1'),oldTwo=h.delayed(t1,'A2'),oldB=h.delayed(t2,'B1');
 const q=h.feed.children;
 assert(q.indexOf(a)<q.indexOf(oldOne)&&q.indexOf(oldOne)<q.indexOf(b));
 assert(q.indexOf(oldTwo)<q.indexOf(b));
 assert(q.indexOf(b)<q.indexOf(oldB)&&q.indexOf(oldB)<q.indexOf(c));
 assert(q.slice(t2.n).find(x=>x.classList.contains('me'))!==c,'the old count boundary would select the wrong command');
 assert(oldB.classList.contains('gec'));
 assert.equal(h.spoken(),0);
});
test('a repeated old ticket preserves insertion order and marking',()=>{
 const h=setup();h.start('A');const t=h.w.al();const b=h.start('B');
 const one=h.delayed(t,'one'),two=h.delayed(t,'two');
 assert(h.feed.children.indexOf(one)<h.feed.children.indexOf(two));
 assert(h.feed.children.indexOf(two)<h.feed.children.indexOf(b));
 assert.match(two.children.at(-1).textContent,/önceki komutun sonucu/);
});
test('without a subsequent user bubble a stale result stays explicitly old',()=>{
 const h=setup();h.start('A');const t=h.w.al();h.w.yeni();
 const old=h.delayed(t,'finished');assert(old.classList.contains('gec'));assert.equal(h.spoken(),0);
});
test('current result and one-use ticket remain normal',()=>{
 const h=setup();h.start('A');const t=h.w.al();const now=h.delayed(t,'current');
 assert(!now.classList.contains('gec'));assert.equal(h.w.aktif(),null);
});
test('after feed clear new command still uses a later monotonic identity',()=>{
 const h=setup();h.start('A');const t=h.w.al();h.feed.children.length=0;
 const b=h.start('B'),old=h.delayed(t,'old');
 assert(h.feed.children.indexOf(old)<h.feed.children.indexOf(b));assert(old.classList.contains('gec'));
});
test('a malformed ticket cannot be mistaken for a valid index',()=>{
 const h=setup();h.start('A');const b=h.start('B');const old=h.delayed({ep:1,n:0},'bad ticket');
 assert(h.feed.children.indexOf(old)>h.feed.children.indexOf(b));assert(old.classList.contains('gec'));
});
