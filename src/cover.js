// Draw pinpoints on the native pixel grid. A halo is a separate, much
// fainter layer, reserved for highlights, not the shape of a needle.
function animateIntro(canvas) {
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const rng=random(122518),tau=Math.PI*2
  const lite=window.__AURORA__.lite
  const theme=Number(document.documentElement.dataset.lights || 0)
  const [dark,mid,lit,wire]=[
    ['#118e78','#49dca6','#bffbe6','#ffcd77'],
    ['#b23468','#ff669e','#ffd4eb','#ffbea9'],
    ['#1679c3','#42cbfc','#bfffff','#89edff'],
    ['#506fb2','#8db9ff','#e4f2ff','#bdd4ff']
  ][theme]
  const white='#fffdfa'
  const dots=Array.from({length:lite?8100:17800},()=>[rng(),rng(),rng(),rng(),rng(),rng()])
  let width,height,pixel=1,frame,last=-100
  const start=performance.now()
  const halo=document.createElement('canvas')
  halo.width=halo.height=128
  const hctx=halo.getContext('2d'),g=hctx.createRadialGradient(64,64,0,64,64,64)
  for(const [r,a] of [[0,'ff'],[.11,'99'],[.33,'39'],[.65,'0f'],[1,'00']])g.addColorStop(r,wire+a)
  hctx.fillStyle=g;hctx.fillRect(0,0,128,128)
  function glow(x,y,r,a){
    ctx.globalAlpha=a
    ctx.drawImage(halo,x-r,y-r,2*r,2*r)
  }
  function dot(color,x,y,diameter,a){
    const w=Math.max(1,Math.round(diameter*pixel))
    ctx.globalAlpha=Math.min(1,a*Math.min(1,diameter*pixel))
    ctx.fillStyle=color
    ctx.fillRect(Math.round(x*pixel-w*.5)/pixel,Math.round(y*pixel-w*.5)/pixel,w/pixel,w/pixel)
  }
  function glint(x,y,r,alpha,major=false){
    glow(x,y,r*1.65,alpha*(major?.54:.26))
    ctx.save()
    ctx.translate(x,y)
    ctx.globalAlpha=alpha
    ctx.fillStyle=white
    ctx.beginPath()
    for(let n=0;n<4;n++){
      const d=n%2?r*.74:r
      ctx.moveTo(0,-d)
      ctx.quadraticCurveTo(.026*r,-.045*r,.19*r,0)
      ctx.lineTo(-.19*r,0)
      ctx.quadraticCurveTo(-.026*r,-.045*r,0,-d)
      ctx.rotate(Math.PI*.5)
    }
    ctx.fill()
    if(major){
      ctx.rotate(Math.PI/4)
      ctx.fillStyle=wire
      ctx.beginPath()
      for(let n=0;n<4;n++){
        ctx.moveTo(0,-r*.43);ctx.lineTo(r*.032,0);ctx.lineTo(-r*.032,0)
        ctx.rotate(Math.PI*.5)
      }
      ctx.fill()
    }
    ctx.restore()
  }
  function draw(t){
    ctx.clearRect(0,0,width,height)
    ctx.globalCompositeOperation='lighter'
    const tall=width/height<1.03
    const h=tall?Math.min(height*.48,width*.92):Math.min(height*.69,width*.56)
    const x=width*(tall?.5:.706),y=height*(tall?.562:.495)-h*.5
    const scale=Math.min(1.48,Math.max(.72,Math.sqrt(h/560)))
    const entry=cover.dataset.entered==='true'&&!reduced.matches
    const count=Math.min(dots.length,Math.max(lite?6100:7800,Math.floor(h*h*.037)))
    for(let i=0;i<Math.min(1900,width*height/730);i++){
      const [a,b,c,d,e,f]=dots[i]
      const py=((b+t*(.003+.023*e*e))%1)*height
      const px=a*width+Math.sin(c*tau+t*.41)*8
      const bright=.51+.34*Math.sin(t*1.2+tau*f)
      if(c>.985)glint(px,py,3+e*6,bright)
      else dot(d>.78?wire:lit,px,py,.65+d**6*1.44,bright)
    }
    const stride=lite?160:320
    for(let i=0;i<2;i++){
      for(let j=stride;j>=0;j--){
        const u=j/stride,a=.72+t*.81+i*Math.PI-u*2.26
        const [dx,dy,b]=dots[j+i*stride]
        const px=x+h*(.421*Math.cos(a)+(dx-.5)*u*.057)
        const py=y+h*(.545+.135*Math.sin(a)-.16*Math.cos(a)+(dy-.5)*u*.049)
        const energy=(.69+.3*Math.sin(a))*(1-u)**1.5
        dot(i?mid:wire,px,py,scale*(.8+1.3*b),energy)
        if(!j)glint(px,py,scale*18,energy)
      }
    }
    const shot=(t+.17)%3.8
    if(shot<1.45){
      const origin=x+h*(Math.floor((t+.17)/3.8)%2?.04:.52)
      for(let j=0;j<116;j++){
        const u=j/116,px=origin+h*(u*.26-shot*.5),py=y+h*(-.14+shot*.24-u*.125)
        if(j)dot(lit,px,py,1.3*scale,Math.sin(shot*2.16)*(1-u)**2)
        else glint(px,py,scale*14,Math.sin(shot*2.16))
      }
    }
    // Distinct boughs with tapered tips. Randomness is stable across all frames.
    const turn=t*(entry?.49:.123)
    for(let i=0;i<count;i++){
      const [a,b,c,d,e,f]=dots[i]
      const v=Math.sqrt(a)
      const tier=Math.floor(v*10),fall=v*10-tier
      const angle=b*tau+turn
      const rim=.72+.29*fall+.07*Math.sin(b*tau*13+tier*1.37)
      const r=h*(.006+.318*v)*Math.sqrt(c)*rim
      const front=Math.sin(angle)
      const px=x+Math.cos(angle)*r
      const py=y+v*h+r*(.16*front-.14*c**3)+h*.008*d
      const gleam=(.5+.5*Math.sin(t*(1.4+e*2.9)+tau*d))**5
      const bright=f>.876
      const size=scale*(bright?1.73+gleam*1.28:.87+.74*f)
      if(bright&&gleam>.64)glow(px,py,size*3.25,.3)
      dot(bright?(e>.36?white:wire):e>.35?mid:dark,px,py,size,
        (bright?.68+.31*gleam:.31+.42*gleam+.23*fall)*(.8+.2*front))
      if(f>.991&&gleam>.29)glint(px,py,scale*(4+gleam*8),gleam*.87)
    }
    // Fine wire, two beaded edges and a scattering of loose diamonds.
    const turns=30.8,spin=t*(entry?1.4:.35)
    const steps=Math.ceil(h*1.35)
    ctx.lineWidth=Math.max(.66,1/pixel)
    for(let side=-1;side<=1;side+=2){
      ctx.strokeStyle=side===1?lit:mid
      ctx.globalAlpha=side===1?.58:.4
      ctx.beginPath()
      for(let i=0;i<=steps;i++){
        const u=i/steps,angle=turns*u+spin
        const ripple=.0065*side*Math.sin(68*u+spin)
        const r=h*(.012+.336*u+ripple)
        ctx.lineTo(x+r*Math.cos(angle),y+h*(u+ripple)+Math.sin(angle)*r*.18)
      }
      ctx.stroke()
    }
    const beads=Math.floor(h*(lite?5:8))
    for(let i=0;i<beads;i++){
      const [a,b,c,d,e,f]=dots[i%dots.length]
      const u=i/beads,angle=turns*u+spin
      const ripple=.0065*(e>.5?1:-1)*Math.sin(68*u+spin)
      const haze=(a-.5)*(.006+.092*b**4)
      const r=(.012+.336*u+ripple+haze)*h
      const px=x+Math.cos(angle)*r,py=y+h*(u+ripple+haze*.88)+Math.sin(angle)*r*.18
      const front=.57+.43*Math.sin(angle)
      const shine=(.5+.5*Math.sin(u*43+t*2+e))**5
      if(c>.985&&shine>.36)glint(px,py,scale*(5+9*d),shine*.82)
      if(c>.89)glow(px,py,scale*(4+d*6),front*.23)
      dot(f>.57?white:wire,px,py,scale*(.64+1.15*d+shine*.48),(.2+.62*front)*(.58+.39*e))
    }
    for(let i=0;i<count*.28;i++){
      const [a,b,c,d,e,f]=dots[i]
      const angle=tau*b+t*.18
      const r=h*(.23+.28*a+.021*Math.sin(3*angle+t))
      const px=x+Math.cos(angle)*r,py=y+h*1.024+Math.sin(angle)*r*.155+h*(d-.5)*(.012+.13*c**4)
      dot(f>.6?wire:lit,px,py,scale*(.65+e*1.26),(.21+.68*e)*Math.sin(Math.PI*a))
      if(f>.993)glint(px,py,scale*7,.52)
    }
    const pulse=.94+.06*Math.sin(2.4*t)
    glow(x,y,84*scale,.32)
    glint(x,y,48*scale*pulse,.97,true)
    ctx.globalAlpha=1
  }
  function size(){
    width=canvas.clientWidth;height=canvas.clientHeight
    pixel=Math.min(lite?2:3,Math.max(1,devicePixelRatio||1))
    canvas.width=Math.max(1,Math.round(width*pixel))
    canvas.height=Math.max(1,Math.round(height*pixel))
    ctx.setTransform(pixel,0,0,pixel,0,0)
    draw(reduced.matches?0:(performance.now()-start)/1000)
  }
  function tick(now){
    if(now-last>=33){
      draw((now-start)/1000)
      last=now
    }
    frame=requestAnimationFrame(tick)
  }
  size()
  if(!reduced.matches) frame=requestAnimationFrame(tick)
  window.addEventListener('resize',size)
  return ()=>{
    cancelAnimationFrame(frame)
    window.removeEventListener('resize',size)
  }
}
