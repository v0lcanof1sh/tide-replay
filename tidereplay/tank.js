'use strict'
function aquarium(canvas) {
  const c=canvas.getContext('2d')
  const colors=['#ffac70','#bda1ff','#66dbff','#ffd569','#f78ca6','#82efc0','#99b5ff','#ff9775','#80ebe9','#fce08c','#ebafff','#e58598']
  const fish=[
    '       oo       ',
    '      o22o      ',
    'o   oo1122ooo   ',
    '2ooo331331133o  ',
    '122333133113333o',
    '1222221221123.2o',
    '122222122112222o',
    '2ooo2112221222o ',
    'o   oo111111oo  ',
    '      o22ooo    ',
    '       oo       ']
  let names=[],actor='',prior='',w,h,background,positions=new Map(),last=0
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
  function scenery() {
    w=canvas.clientWidth;h=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio||1,2)
    canvas.width=w*ratio;canvas.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0)
    background=document.createElement('canvas')
    background.width=canvas.width;background.height=canvas.height
    const p=background.getContext('2d');p.scale(ratio,ratio)
    let seed=137
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    const g=p.createLinearGradient(0,0,0,h)
    ;['#177d8f','#0b516d','#093452','#081d33','#051427'].forEach((color,i)=>g.addColorStop(i/4,color))
    p.fillStyle=g;p.fillRect(0,0,w,h)
    for(let i=0;i<15;i++){
      const x=rand()*w*1.2
      p.fillStyle='rgba(113,246,229,0.045)';p.beginPath();p.moveTo(x,0);p.lineTo(x+rand()*60,0);p.lineTo(x-w*.17,h*.8);p.lineTo(x-w*.34,h*.8);p.fill()
    }
    for(let i=0;i<125;i++){
      p.fillStyle='rgba(172,255,246,'+rand()*.3+')';p.fillRect(rand()*w,rand()*12,rand()*45+2,2)
    }
    for(let layer=0;layer<3;layer++){
      p.fillStyle=['#0c4055','#092b43','#081e34'][layer]
      for(let x=0;x<w;x+=9){
        const y=h*(.78+layer*.075)+22*Math.sin(x/67+layer*4)+rand()*12
        p.fillRect(x,y,10,h-y)
      }
    }
    function plant(x,y,len,col,leaf){
      const phase=rand()*6
      for(let i=0;i<len;i++){
        const dx=x+Math.round(Math.sin(i*.32+phase)*2)*4
        p.fillStyle=col;p.fillRect(dx,y-4*i,6,5)
        if(i%4===1){p.fillStyle=leaf;p.fillRect(dx+(i%8===1?-7:3),y-i*4-3,10,6)}
      }
    }
    for(let i=0;i<54;i++){
      const x=rand()*w
      const side=Math.pow(Math.abs(x/w-.5)*2,5)
      plant(x,h*(.88+rand()*.12),8+rand()*20+side*rand()*43,'#126064','#1a8881')
    }
    for(let i=0;i<85;i++){
      const x=rand()*w,y=h-rand()*56
      p.fillStyle=i%3?'#0b3044':'#123b4e';p.fillRect(x,y,24,12);p.fillRect(x+6,y-6,12,6)
    }
    for(let x of [w*.06,w*.91,w*.82])for(let i=0;i<5;i++)
      plant(x+rand()*64-32,h-26,10+rand()*17,'#b15069','#f2827a')
    draw(performance.now())
  }
  function draw(now){
    const t=calm?0:now/1000
    c.drawImage(background,0,0,w,h)
    for(let i=0;i<52;i++){
      const x=(i*113.31%w)+Math.sin(i+t*.45)*6,y=h-((i*57+t*(5+i%11))%h)
      c.strokeStyle='rgba(172,246,250,.25)';c.beginPath();c.arc(x,y,1+i%4,0,7);c.stroke()
    }
    const cols=w<540?(names.length>8?3:2):names.length<=6?3:4
    const rows=Math.ceil(names.length/cols), space=(h-146)/rows
    const points=names.map((name,i)=>{
      const row=Math.floor(i/cols),n=Math.min(cols,names.length-row*cols)
      const x=(i%cols+.5)*w/n+Math.sin(i*.77+t*.55)*w/n*.09
      const y=42+(row+.5)*space+Math.cos(t*1.1+i)*6
      const xy=positions.get(name)||{x,y}
      xy.x+=(x-xy.x)*(calm?1:.15);xy.y+=(y-xy.y)*(calm?1:.15)
      positions.set(name,xy)
      return {name,x:xy.x,y:xy.y,col:colors[i]}
    })
    const curr=points.find(p=>p.name===actor),prev=points.find(p=>p.name===prior)
    if(curr&&prev){
      c.save();c.beginPath();c.moveTo(prev.x,prev.y)
      c.quadraticCurveTo((prev.x+curr.x)/2,Math.min(prev.y,curr.y)-32,curr.x,curr.y)
      c.setLineDash([5,6]);c.lineDashOffset=-t*19;c.lineWidth=2;c.strokeStyle='#ffdf8c';c.stroke();c.restore()
    }
    for(const {name,x,y,col} of points){
      const on=actor===name||prior===name
      const s=Math.min(w/cols/23,space/19,on?4:3)
      c.save();c.translate(Math.round(x),Math.round(y))
      if(on){
        const aura=c.createRadialGradient(0,0,0,0,0,15*s)
        aura.addColorStop(0,actor===name?'#48ffd76b':'#ffbf514d');aura.addColorStop(1,'#00ffff00')
        c.fillStyle=aura;c.fillRect(-15*s,-15*s,30*s,30*s)
      }else c.globalAlpha=.65
      c.save();c.scale((on&&prev&&curr?(actor===name?prev.x:curr.x)<x:x>w/2)?-1:1,1)
      const paint={o:'#092136',1:'#fff2c9',2:col,3:col,'.':'#041526'}
      fish.forEach((row,j)=>[...row].forEach((px,k)=>{
        if(px===' ')return
        c.fillStyle=paint[px]
        const shift=k<4?Math.round(Math.sin(t*5+x)*s*.45):0
        c.fillRect(Math.floor((k-8)*s),Math.floor((j-5)*s)+shift,Math.ceil(s),Math.ceil(s))
        if(px==='3'){c.fillStyle='#ffffff50';c.fillRect(Math.floor((k-8)*s),Math.floor((j-5)*s),Math.ceil(s),Math.ceil(s))}
      }));c.restore()
      c.textAlign='center';c.font=(on?'bold ':'')+'12px system-ui';c.fillStyle=on?'#fffbda':'#d4ecfa'
      const label=Array.from(name)
      c.fillText(label.length>16?label.slice(0,14).join('')+'…':name,0,6*s+14,w/cols*.87)
      if(name===actor){c.fillStyle='#74ffda';c.beginPath();c.moveTo(-5,-6*s-8);c.lineTo(5,-6*s-8);c.lineTo(0,-6*s-2);c.fill()}
      c.restore()
    }
  }
  function frame(now){
    if(now-last>32){draw(now);last=now}
    requestAnimationFrame(frame)
  }
  new ResizeObserver(scenery).observe(canvas)
  scenery()
  if(!calm)requestAnimationFrame(frame)
  return (list,current,previous)=>{
    if(list!==names)positions.clear()
    names=list;actor=current;prior=previous;draw(performance.now())
  }
}
