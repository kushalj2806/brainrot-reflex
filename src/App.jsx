import React, { useEffect, useMemo, useState } from 'react';

const EMOJIS = ['🍕','🚀','🐸','🍩','👽','🐼','🍉','🦄','🔥','🎯','🍟','🛸'];
const COLORS = [
  {name:'RED', hex:'#f04452'}, {name:'BLUE',hex:'#3977f6'},
  {name:'GREEN',hex:'#18a879'}, {name:'YELLOW',hex:'#f4b52c'}
];
const pick = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => [...a].sort(()=>Math.random()-.5);

function makeRound(n) {
  const type = (n-1)%10;
  if(type===0) {
    const sizes=shuffle([38,58,78,98]); return {kind:'big',q:'Tap the BIGGEST object',items:EMOJIS.slice(0,4).map((e,i)=>({e,size:sizes[i]})),answer: sizes.indexOf(Math.max(...sizes))};
  }
  if(type===1) {
    const base=pick(EMOJIS.slice(0,7)), odd=pick(EMOJIS.slice(7)); const arr=shuffle([base,base,base,odd]); return {kind:'odd',q:'Find the odd emoji out',items:arr.map(e=>({e})),answer:arr.indexOf(odd)};
  }
  if(type===2) {
    const target=pick(COLORS); const labels=shuffle(COLORS); return {kind:'color',q:`Tap the ${target.name} button`,items:labels.map(c=>({label:c.name,color:c.hex})),answer:labels.findIndex(c=>c.name===target.name)};
  }
  if(type===3) {
    const count=3+Math.floor(Math.random()*5); return {kind:'count',q:`How many ⭐ stars do you see?`,items:Array.from({length:count},()=>({e:'⭐'})),answer:count};
  }
  if(type===4) {
    const seq=Array.from({length:3},()=>pick(['🟥','🟦','🟩','🟨'])); return {kind:'memory',q:'Remember this sequence, then repeat it',sequence:seq,answer:seq.join('')};
  }
  if(type===5) {
    const target=pick(['🐸','🍕','🚗','👑']); const arr=shuffle([target,...Array.from({length:3},()=>pick(EMOJIS))]); return {kind:'target',q:`Tap ${target}`,items:arr.map(e=>({e})),answer:arr.indexOf(target)};
  }
  if(type===6) {
    const shape=pick(['▲','●','■','◆']); const arr=shuffle(['▲','●','■','◆']); return {kind:'shape',q:`Find the ${shape} shape`,items:arr.map(e=>({e})),answer:arr.indexOf(shape)};
  }
  if(type===7) {
    const target=pick(EMOJIS); return {kind:'speed',q:`Quick! Tap ${target}`,items:shuffle([target,...Array.from({length:3},()=>pick(EMOJIS))]).map(e=>({e})),answer:null,target};
  }
  if(type===8) {
    const n1=2+Math.floor(Math.random()*5), n2=2+Math.floor(Math.random()*5); return {kind:'math',q:`What is ${n1} + ${n2}?`,answer:n1+n2};
  }
  return {kind:'boss',q:'FINAL BOSS: Tap the only food!',items:shuffle(['🍔','🚁','🍓','🧢']).map(e=>({e})),answer:null};
}

export default function App(){
  const [screen,setScreen]=useState('home'), [round,setRound]=useState(1), [score,setScore]=useState(0);
  const [streak,setStreak]=useState(0), [time,setTime]=useState(5), [current,setCurrent]=useState(()=>makeRound(1));
  const [feedback,setFeedback]=useState(''), [memoryShown,setMemoryShown]=useState(false), [best,setBest]=useState(()=>Number(localStorage.getItem('br-best')||0));
  const [answers,setAnswers]=useState(0);
  const [mathInput,setMathInput]=useState('');
  const [sequenceInput,setSequenceInput]=useState([]);
  const [sound,setSound]=useState(true);

  useEffect(()=>{
    if(screen!=='game'||feedback) return;
    if(time<=0){ resolve(false); return; }
    const t=setTimeout(()=>setTime(v=>v-1),1000); return ()=>clearTimeout(t);
  },[screen,time,feedback]);

  useEffect(()=>{
    if(screen==='game' && current.kind==='memory'){
      setMemoryShown(true); const t=setTimeout(()=>setMemoryShown(false),1600); return ()=>clearTimeout(t);
    }
  },[screen,round]);

  function start(){setRound(1);setScore(0);setStreak(0);setAnswers(0);setCurrent(makeRound(1));setTime(5);setFeedback('');setMathInput('');setSequenceInput([]);setScreen('game');}
  function resolve(correct){
    if(feedback) return;
    setAnswers(a=>a+1);
    if(correct){setScore(s=>s+100+time*20);setStreak(s=>s+1);setFeedback('NICE! + points');}
    else {setStreak(0);setFeedback('OOPS! Brain lag 😵');}
    setTimeout(()=>{
      if(round>=10){
        setScreen('result');
        setBest(old=>{const next=Math.max(old,score+(correct?100+time*20:0));localStorage.setItem('br-best',String(next));return next;});
      } else {
        setRound(r=>r+1);setCurrent(makeRound(round+1));setTime(5);setFeedback('');setMemoryShown(false);setMathInput('');setSequenceInput([]);
      }
    },850);
  }
  function choose(i){
    if(current.kind==='big'||current.kind==='odd'||current.kind==='color'||current.kind==='target'||current.kind==='shape'||current.kind==='speed') resolve(i===current.answer || (current.kind==='speed' && current.items[i].e===current.target) || (current.kind==='boss' && ['🍔','🍓'].includes(current.items[i].e)));
    else if(current.kind==='boss') resolve(['🍔','🍓'].includes(current.items[i].e));
    else if(current.kind==='count') resolve(false);
  }
  function submitSpecial(){
    if(current.kind==='count') resolve(Number(mathInput)===current.answer);
    if(current.kind==='math') resolve(Number(mathInput)===current.answer);
    if(current.kind==='memory') resolve(sequenceInput.join('')===current.answer);
  }
  function share(){
    const text=`I scored ${score} on Brainrot Reflex! Can you beat me?`;
    if(navigator.share) navigator.share({title:'Brainrot Reflex',text,url:location.href}).catch(()=>{});
    else {navigator.clipboard?.writeText(text+' '+location.href); alert('Challenge copied!');}
  }
  const progress=(round/10)*100;
  return <div className="app">
    <header><a className="brand" href="#" onClick={()=>setScreen('home')}><span className="bolt">ϟ</span> BRAINROT <b>REFLEX</b></a><nav><button className="navlink" onClick={()=>setScreen('home')}>Home</button><a href="#about">About</a><button className="sound" onClick={()=>setSound(!sound)}>{sound?'🔊':'🔇'}</button><button className="primary small" onClick={start}>Play</button></nav></header>
    {screen==='home'&&<main className="hero"><div className="eyebrow">⚡ THE 60-SECOND BRAIN TEST</div><h1>HOW FAST IS<br/><span>YOUR BRAIN?</span></h1><p>10 ridiculous challenges. 5 seconds each. Zero excuses.</p><div className="hero-art"><span>🧠</span><i>⚡</i><strong>???</strong></div><button className="primary" onClick={start}>PLAY NOW <span>→</span></button><div className="mini-stats"><span>🎮 10 ROUNDS</span><span>⏱️ 5 SEC EACH</span><span>🏆 BEST: {best}</span></div></main>}
    {screen==='game'&&<main className="game-wrap"><div className="game-top"><span>ROUND {round} / 10</span><span>⭐ {score}</span><span className={time<=2?'urgent':''}>⏱ {time}s</span></div><div className="progress"><i style={{width:progress+'%'}}/></div><section className="challenge"><div className="tag">CHALLENGE {String(round).padStart(2,'0')}</div><h2>{current.q}</h2>{current.kind==='memory'&&<div className="sequence">{memoryShown?current.sequence.map((x,i)=><span key={i}>{x}</span>):'❓ ❓ ❓'}</div>}
      {['big','odd','color','target','shape','speed','boss'].includes(current.kind)&&<div className="choices">{current.items.map((it,i)=><button key={i} className="choice" onClick={()=>choose(i)}>{it.color?<span className="color-dot" style={{background:it.color}}/>:<span style={{fontSize:it.size||42}}>{it.e}</span>}{it.label&&<small>{it.label}</small>}</button>)}</div>}
      {current.kind==='count'&&<><div className="count-items">{current.items.map((x,i)=><span key={i}>{x.e}</span>)}</div><input className="answer" type="number" min="0" value={mathInput} onChange={e=>setMathInput(e.target.value)} placeholder="Your answer"/><button className="primary" onClick={submitSpecial}>SUBMIT</button></>}
      {current.kind==='math'&&<><input className="answer" type="number" value={mathInput} onChange={e=>setMathInput(e.target.value)} placeholder="Your answer"/><button className="primary" onClick={submitSpecial}>SUBMIT</button></>}
      {current.kind==='memory'&&<><div className="sequence-options">{['🟥','🟦','🟩','🟨'].map(x=><button className="choice" key={x} onClick={()=>setSequenceInput(a=>[...a,x].slice(0,3))}>{x}</button>)}</div><p className="muted">Your sequence: {sequenceInput.join(' ')||'—'}</p><button className="primary" onClick={submitSpecial} disabled={sequenceInput.length!==3}>SUBMIT SEQUENCE</button></>}
      {feedback&&<div className="feedback">{feedback}</div>}
    </section><div className="game-foot"><span>🔥 STREAK {streak}</span><span>BEST {best}</span><button className="text-btn" onClick={()=>setScreen('home')}>QUIT</button></div></main>}
    {screen==='result'&&<main className="result"><div className="eyebrow">🏁 GAME OVER</div><h1>YOUR BRAIN<br/><span>SHOWED UP.</span></h1><div className="score-card"><small>FINAL SCORE</small><strong>{score}</strong><p>Personal best: {best}</p><p>{score>=best?'Legendary brain energy!':'Run it back and beat your score.'}</p></div><button className="primary" onClick={start}>PLAY AGAIN ↻</button><button className="secondary" onClick={share}>SHARE YOUR SCORE ↗</button></main>}
    <footer id="about"><div><b>⚡ BRAINROT REFLEX</b><p>Bite-sized brain challenges. Friendly rivalries.</p></div><div><a href="#about">About</a><a href="mailto:hello@example.com">Contact</a><span>Privacy · Terms</span></div><small>© {new Date().getFullYear()} Brainrot Reflex</small></footer>
  </div>;
}