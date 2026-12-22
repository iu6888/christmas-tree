// Three.js aliases in the pinned Aurora Noël single-file bundle.
const xa = -5.5
function UR(lite) {
  const Group=jn, Geometry=cn, Attribute=Se, Shader=xn, Points=nC
  const root = new Group(), rng = Ea(25122026), tau = 2*Math.PI
  // Each group is interleaved across the full volume. Switching quality never cuts off the top.
  const counts = lite ? [8192,2048,1280,512,180,2] : [24576,6144,3584,1536,360,2]
  const sea=lite?11000:38000, trail=lite?450:1700, veil=lite?2400:12000
  const total = counts.reduce((a,b)=>a+b)+sea+trail+veil
  const points = new Float32Array(total*3), style = new Float32Array(total*4)
  const target = new Float32Array(total*3)
  let index = 0
  function dot(x,y,z,layer,size,tint,phase=rng()) {
    points.set([x,y,z],index*3)
    style.set([layer,size,tint,phase],index*4)
    // Store polar seeds. Fine streams, clusters and loose dust use the same spiral.
    const r=.038+.98*rng()**.68, arm=tau*(index%3)/3
    const offset=rng()-.5, depth=rng()+rng()-1, scatter=rng()
    const stream=scatter<.19?1.72:scatter<.58?.38:.092
    target.set([r,arm+offset*stream+(index%2?.057:-.057),depth*(.021+stream*.029)],index*3)
    index++
  }
  // Whorled boughs. Each group of 32 needles shares a branch and scatters at its tip.
  for(let branch=0;branch<counts[0]/32;branch++) {
    const tier = Math.floor(Math.sqrt(rng())*10)
    const h = (tier+.18+rng()*.72)/10
    const a = branch*2.399963 + rng()*.22
    const radius = (tier+1)*.474*(.78+.24*rng())
    const slope = .36+rng()*.21
    for(let j=0;j<32;j++) {
      const v = Math.sqrt(rng()), spread = (.02+.16*(1-v)+.05*rng())*(.38+h)
      const r = radius*v
      const angle = a+(rng()-.5)*spread*2+.16*v
      const y = 7.73-12.42*h + radius*((1-v)*slope-.105*Math.sin(v*Math.PI))
        + (rng()-.5)*(.19+.36*h) + .18*Math.pow(v,5)
      const tone = rng()
      dot(Math.cos(angle)*r,y,Math.sin(angle)*r,0,2.4+4.7*rng()**2,
        tone>.91 ? .98 : tone*.61 + .17*v)
    }
  }
  // Shader advances the strands and interpolates a travelling comet without CPU trail buffers.
  for(let j=0;j<counts[1];j++) {
    const fuzz = .035+.72*rng()**4
    dot(j/counts[1],(rng()-.5)*fuzz,(rng()-.5)*fuzz,1,2.7+5*rng()**3,.81+.19*rng())
  }
  for(let j=0;j<counts[2];j++) {
    const a = rng()*tau, r = j%3===0 ? 6.08+.076*rng() : 3.1+5.1*rng()
    dot(Math.cos(a)*r,xa+.32*rng()**5,Math.sin(a)*r,2,2.4+rng()**3*5.6,j%3===0?.93:rng())
  }
  for(let j=0;j<counts[3];j++) {
    const a = rng()*tau,r = 2+7.4*rng()**1.7
    dot(Math.cos(a)*r,rng(),Math.sin(a)*r,3,2.4+9*rng()**4,rng())
  }
  for(let j=0;j<counts[4];j++) {
    const h = Math.sqrt(rng()),a=rng()*tau,r=(.18+4.34*h)*(.78+.29*rng())
    dot(Math.cos(a)*r,7.6-12.52*h,Math.sin(a)*r,4,11+25*rng()**3,j%5===0?.58:.99)
  }
  dot(0,7.84,0,5,226,1)
  dot(0,7.84,0,6,82,1)
  for(let j=0;j<sea;j++)
    dot(rng()*2-1,rng(),rng(),7,1.55+4.3*rng()**4,rng()*.74)
  for(let j=0;j<trail;j++)
    dot(j/trail,rng()-.5,rng()-.5,8,j===0?100:3+rng()**3*13,.97)
  for(let j=0;j<veil;j++){
    const a=rng()*tau, v=Math.sqrt(rng()),r=(.15+4.9*v)*(.84+rng()**3*.56)
    dot(r*Math.cos(a),7.73-12.88*v,r*Math.sin(a),9,2.3+rng()**5*8,.47+.52*rng())
  }
  const geometry = new Geometry()
  // Independent random axes avoid moiré stripes when branches fold into a crystal.
  const scatter = Ea(9071)
  geometry.setAttribute('aScatter',new Attribute(Float32Array.from({length:total*4},scatter),4))
  geometry.setAttribute('position',new Attribute(points,3))
  geometry.setAttribute('aStyle',new Attribute(style,4))
  geometry.setAttribute('aTarget',new Attribute(target,3))
  const readTheme=()=>Number(document.documentElement.dataset.lights ?? 3)
  let theme=readTheme()
  const weights=new Float32Array(4), from=new Float32Array(4)
  weights[theme]=1
  const shared={
    uPrism:{value:weights}, uChange:{value:1}, uLook:{value:new Float32Array(2)},
    uAge:{value:0}, uBurst:{value:0},uPulse:{value:0},
    uNovaClock:{value:0},uPivot:{value:0}
  }
  const uniforms = {
    ...shared, uTime:{value:0}, uPx:{value:1}, uAudio:{value:0},
    uLite:{value:Number(lite)},uAspect:{value:1},uQuiet:{value:0}
  }
  const material = new Shader({
    uniforms, transparent:true, blending:Eu, depthWrite:false, toneMapped:false,
    vertexShader:`
      /*noel-colors*/
      /*nova*/
      uniform float uTime,uPx,uAudio,uLite;
      uniform float uAge,uAspect;
      attribute vec4 aStyle;
      attribute vec3 aTarget;
      attribute vec4 aScatter;
      varying vec3 vTint;
      varying vec3 vShape;
      mat2 rotate2(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      // Generate the four held sculptures in camera space, independent of orbit and zoom.
      vec3 sculpture(float t,float phase){
        float k=aScatter.x, n=aScatter.y, h=aScatter.z;
        vec3 result=vec3(0.);
        if(uPrism.x>.001){
          // Tilted planet with two narrow champagne rings.
          float a=phase+t*.23;
          float lat=2.*k-1.;
          float rr=sqrt(max(0.,1.-lat*lat));
          vec3 ball=.49*vec3(rr*cos(a),lat,rr*sin(a))*(.96+.04*n);
          float r=(h>.84?.947:.68)+n*(h>.84?.052:.18);
          vec3 rings=vec3(cos(a)*r,sin(a)*r*.205+(k-.5)*.018,sin(a)*r*.34);
          if(h>.57)ball=rings;
          ball.xy=rotate2(.34+.055*sin(t*.84))*ball.xy;
          result+=uPrism.x*ball;
        }
        if(uPrism.y>.001){
          float a=phase+.35*sin(2.*phase);
          float s=sin(a);
          vec2 outline=vec2(s*s*s,.8125*cos(a)-.3125*cos(2.*a)
             -.125*cos(3.*a)-.0625*cos(4.*a)+.14);
          float fill=sqrt(1.-k*k)*(.95+.052*n);
          vec3 heart=vec3(outline*fill,.37*k*sign(h-.5));
          heart.x+=(h-.5)*.042;
          heart.xz=rotate2(.235*sin(t*.91))*heart.xz;
          result+=uPrism.y*heart*(.92+.053*pow(.5+.5*sin(4.6*t),4.));
        }
        if(uPrism.z>.001){
          float arm=floor(phase*.95492966);
          float stem=floor((h-.4)/.105)*.163+.23;
          float side=sign(n-.5);
          vec2 crystal=h<.4?vec2(k,0.):vec2(stem+.163*k,.159*k*side);
          if(h>.82) crystal=mix(vec2(.32,0.),vec2(.16,.277),k);
          if(h>.94) crystal=vec2(.9+.071*sin(phase*6.),.054*cos(phase*6.));
          crystal+=vec2(n-.5,fract(h*37.)-.5)*.035;
          crystal=rotate2(arm*1.04719755+t*.185)*crystal;
          result+=uPrism.z*vec3(crystal,(n-.5)*.14);
        }
        if(uPrism.w>.001){
          float r=aTarget.x;
          float a=aTarget.y+novaWind(r,t);
          float height=aTarget.z+.01*sin(phase*3.+t*1.5);
          vec2 orbit=novaPlane(r,a,height,uAspect,t);
          // Compensate perspective to keep projected stars on the gaseous arms.
          float depth=.23*r*sin(a)+aTarget.z;
          result+=uPrism.w*vec3(orbit*(1.-depth*2./projectionMatrix[1][1]),depth)/min(.37,.418*uAspect);
        }
        float span=2./projectionMatrix[1][1];
        float distanceToEye=-(modelViewMatrix*vec4(0.,.74,0.,1.)).z;
        result*=span*distanceToEye*min(.37,.418*uAspect);
        return result*mat3(modelViewMatrix)+vec3(0.,.74,0.);
      }
      void main(){
        float layer=aStyle.x, size=aStyle.y, tone=aStyle.z, seed=aStyle.w;
        float t=uTime, phase=6.283185*seed;
        float wave=.5+.5*sin(phase*5. + (1.8+2.3*seed)*t);
        float sparkle=pow(wave,6.);
        float amount=1., rays=0.;
        vec3 p=position;
        if(layer<.5){
          float breath=sin(p.y*2.-t*1.55);
          p.xz*=1.+.014*breath+.035*uAudio;
          p.y+=.048*sin(phase+1.6*t);
          amount=(.29+.24*wave+.47*sparkle)*(.85+breath*.15);
          size+=sparkle*1.7;
        } else if(layer<1.5){
          float u=position.x;
          float a=u*29.3+.38*t+1.1;
          float filament=.078*sin(69.*u+t*.6+step(.52,seed)*3.14159);
          float r=.11+u*5.09+position.z+filament;
          p=vec3(r*cos(a),7.77-12.75*u+position.y+filament+.17*sin(2.*a),r*sin(a));
          float chase=pow(.5+.5*cos(18.85*u+2.35*t),8.);
          amount=(.48+.37*wave+.61*chase)*(.5+.5*smoothstep(0.,.25,u));
          size*=1.04+chase*.34;
        } else if(layer<2.5){
          float r=length(p.xz);
          float ring=pow(.5+.5*cos(r*5.-1.7*t),6.);
          p.xz=rotate2(.066*t)*p.xz;
          p.y+=.05*sin(4.*r-t)+.14*ring;
          amount=(.2+.72*ring+.44*sparkle)*(1.-smoothstep(6.4,8.3,r));
          size*=.88+ring*.5;
        } else if(layer<3.5){
          float u=fract(position.y+t*(.025+.039*seed));
          p.xz=rotate2(t*.11+u*1.55)*p.xz*(1.1-.61*u);
          p.y=-5.4+14.6*u;
          amount=(.1+.57*sparkle)*sin(3.14159*u);
        } else if(layer<4.5){
          size*=.52+.81*sparkle;
          rays=.42+sparkle;
          amount=.44+.72*sparkle;
        } else if(layer>8.5){
          p.xz=rotate2(.09*t+.09*sin(phase+t))*p.xz;
          p.y+=.17*sin(phase+t*.8);
          amount=.13+.58*sparkle;
        } else if(layer>7.5){
          if(uAge>8.2){gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;return;}
          float tail=position.x;
          float u=clamp(1.-(uAge-1.1)/6.5+.13*tail,0.,1.);
          float a=u*29.3+.38*t+1.1;
          float r=.11+u*5.09;
          p=vec3(r*cos(a),7.77-12.75*u,r*sin(a))+
            vec3(position.y,position.z,sin(phase))*(.06+tail*1.35);
          amount=smoothstep(.2,1.,uAge)*(1.-smoothstep(7.55,8.2,uAge))*(1.-tail)*(.4+wave);
          rays=1.;
        } else if(layer>6.5){
          float x=position.x, z=position.y;
          float angle=atan(x,z-.46);
          float rad=length(vec2(x,z-.46));
          float open=smoothstep(-.3,1.8,uAge);
          vec2 spiral=rotate2(3.2*(1.-open)*rad)*vec2(x,z-.46)*open;
          x=spiral.x;z=.46+spiral.y;
          float swell=sin(11.*x+z*10.-t*.85)+.55*cos(17.*x-9.*z+t*.63);
          float ripple=exp(-abs(rad-1.48*uChange)*12.)*shiftEnergy();
          float y=.275-.29*z*z+(.018+.024*z+.02*uAudio)*swell+.014*sin(50.*z+t+angle);
          y+=.068*ripple+.046*uBurst*sin(rad*22.-t*4.);
          y=mix(.21,y,open);
          gl_Position=vec4(x,2.*y-1.,.99,1.);
          gl_PointSize=uPx*size*(.64+z*z)*(1.+uLite*.55);
          vTint=mix(shadowTone()*1.4,mix(iceTone(),flameTone(),.53),seed);
          vShape=vec3((.16+.49*sparkle+.24*wave+ripple)*open*open*(.45+z),0.,1.);
          return;
        } else {
          amount=1.-smoothstep(.05,.64,uBurst);
          size*=1.+.048*sin(t*2.5)+.12*uAudio;
        }
        if(layer<4.5 || layer==9.){
          if(layer==2.) amount*=smoothstep(0.,1.4,uAge);
          else {
            float distanceToFront=(uAge-1.1)*1.97-(p.y+5.);
            amount*=smoothstep(-.35,.58,distanceToFront);
            p.xz*=1.+1.45*(1.-smoothstep(-.5,1.55,distanceToFront));
          }
        } else if(layer<6.5) {
          amount*=smoothstep(7.14,7.7,uAge);
          size*=1.+.65*exp(-abs(uAge-7.7)*3.);
        }
        float b=clamp(uBurst*(1.32-.32*seed),0.,1.);
        if(layer<4.5 || layer==9.){
          if(b>.0001){
            p=mix(p,sculpture(t,aScatter.w*6.283185),b);
            p.xz=rotate2(sin(3.14159*b)*(.35+.81*seed))*p.xz;
            float density=dot(uPrism,vec4(.92,.94,.8,1.));
            size=mix(size,(2.15+wave*3.2+pow(seed,16.)*8.)*density,b);
            amount=mix(amount,(.21+.65*sparkle)*density,b);
          }
          float rise=shiftEnergy()*exp(-abs(p.y+5.8-uChange*19.)*.58);
          p.xz=rotate2(shiftEnergy()*.72*(1.-b))*p.xz*(1.+rise*.36);
          amount+=.5*rise;
          float pulse=exp(-abs(p.y+5.6-15.*uPulse)*1.55)*step(.001,uPulse);
          amount+=pulse*.48;
          size+=pulse*2.;
        }
        vTint=mix(shadowTone(),iceTone(),pow(min(1.,tone*1.29),2.));
        vTint=mix(vTint,flameTone(),smoothstep(.74,.83,tone));
        if(b>.001){
          float bands=.5+.5*sin(aScatter.x*49.+.65*sin(phase+t*.44));
          float rings=step(.57,aScatter.z);
          vTint=mix(vTint,mix(shadowTone(),iceTone(),bands),uPrism.x*b*(1.-rings)*.63);
          vTint=mix(vTint,flameTone(),uPrism.x*b*rings*.86);
          if(layer<4.5 || layer==9.) vTint+=b*sparkle*.14;
          if(uPrism.w>.001 && (layer<4.5 || layer==9.)){
            float blend=b*uPrism.w, radius=aTarget.x;
            float surge=novaSurge(radius);
            float beacon=pow(aScatter.y,38.)*sparkle;
            vec3 lane=mix(vec3(.36,.15,1.24),vec3(.12,1.06,1.68),.5+.5*sin(aTarget.y+radius*8.));
            vec3 hue=mix(vec3(1.72,.76,.32),lane,smoothstep(.085,.45,radius));
            hue=mix(hue,vec3(1.4,1.54,1.87),.19+.54*aScatter.w);
            vTint=mix(vTint,hue,blend);
            amount*=1.+blend*(surge*1.1+.32*sin(t*2.5-radius*23.)-.29*smoothstep(.84,1.03,radius));
            float compact=(1.-smoothstep(.55,1.12,uAspect))*blend;
            size*=1.-compact*(.19+.09*uLite);
            amount*=1.-compact*.22;
            size+=blend*(beacon*17.+1.6*surge);
            rays+=blend*beacon;
          }
        }
        if(layer>3.5) vTint*=1.26;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float depth=clamp(32./max(4.,-mv.z),.37,2.75);
        float fade=smoothstep(.8,4.,-mv.z);
        if(layer<1.5) amount*=mix(.41,1.,smoothstep(-3.5,1.4,(modelViewMatrix*vec4(p,0.)).z));
        gl_Position=projectionMatrix*mv;
        float boost=layer<3.5?mix(1.,1.91,uLite):mix(.93,1.39,uLite);
        gl_PointSize=clamp(size*uPx*depth*boost*(1.+.073*uAudio),1.35,440.);
        float shape=layer==8.?4.:layer==9.?1.:layer;
        if(rays>.13 && b*uPrism.w>.65)shape=4.;
        vShape=vec3(amount*fade*(1.+.27*uAudio)*mix(1.,1.47,uLite),rays,shape);
      }
    `,
    fragmentShader:`
      varying vec3 vTint;
      varying vec3 vShape;
      uniform float uLite;
      void main(){
        vec2 q=abs(2.*gl_PointCoord-1.);
        float r2=dot(q,q);
        if(r2>1.) discard;
        float r=sqrt(r2);
        float intensity=vShape.x;
        float sharp=exp(-32.*r2);
        float light=sharp+.24*exp(-6.8*r2);
        vec3 tint=vTint;
        if(vShape.z>3.5){
          float crossRay=exp(-64.*min(q.x,q.y)-4.5*r);
          if(vShape.z>5.5){
            float a=atan(q.y,q.x+.00001);
            float star=.135/(.26+abs(sin(2.*a)));
            light=1.-smoothstep(star-.025,star+.025,r);
            light+=exp(-abs(q.x-q.y)*56.-3.5*r)*1.55+crossRay*3.;
            tint=mix(tint,vec3(3.,2.75,1.98),.84*exp(-r2*9.));
          }else if(vShape.z>4.5){
            light=.43*exp(-r*5.5)+.32*crossRay;
          }else{
            light=exp(-68.*r2)+.24*exp(-7.*r2)+vShape.y*crossRay;
            tint+=sharp*.98;
          }
        }
        float alpha=light*intensity*(1.-smoothstep(.58,1.,r));
        if(alpha<.0002) discard;
        gl_FragColor=vec4(tint*max(1.,alpha),min(1.,alpha)*mix(1.,.88,uLite));
        #include <colorspace_fragment>
      }
    `
  })
  const cloud = new Points(geometry,material)
  cloud.frustumCulled=false
  root.add(cloud)
  const effects=noelCelebration(root,uniforms,lite,rng)
  let previous=0, pulseAge=2,age=0,replay=window.noelReplay, nextSkyShow=23
  let changeAge=2
  function changePrism(dt,reduce){
    const next=readTheme()
    if(next!==theme){
      from.set(weights)
      theme=next
      changeAge=0
    }
    if(changeAge>=1.18)return
    changeAge=reduce?1.18:changeAge+dt
    const step=Math.min(1,changeAge/.84)
    const mix=1-(1-step)**3
    for(let n=0;n<4;n++)weights[n]=from[n]*(1-mix)+Number(n===theme)*mix
    shared.uChange.value=Math.min(1,changeAge/1.18)
  }
  return {
    root,shared,update(){},
    pulse(x,y){
      pulseAge=0
      age=Math.max(14,age)
      effects.launch(x,y,uniforms.uTime.value,.235)
    },
    frame({time,dt,spread,floating,audio,pixels,reduce,showingPhoto,pointer,offset}){
      if(replay!==window.noelReplay){
        replay=window.noelReplay
        age=0;nextSkyShow=23;pulseAge=2
        effects.clear()
      }
      const before=age
      shared.uPivot.value=-offset*.5
      shared.uNovaClock.value=spread>.01&&!reduce?shared.uNovaClock.value+dt:0
      age=reduce||spread>.01?Math.max(age,14):age+dt
      changePrism(dt,reduce)
      const quiet=reduce||showingPhoto
      effects.visible(!quiet)
      uniforms.uQuiet.value=Number(quiet)
      if(!quiet && spread<.01){
        if(before<7.6 && age>=7.6){
          effects.launch(.22,.72,time,.185)
          effects.launch(.78,.63,time+.52,.215)
          effects.launch(.60,.81,time+1.04,.111)
        }
        if(age>nextSkyShow){
          const x=rng()>.5?.19:.81
          effects.launch(x,.58+rng()*.19,time,.18)
          effects.launch(1-x,.68+rng()*.1,time+.56,.135)
          nextSkyShow=age+13+rng()*7
        }
      }
      const look=shared.uLook.value
      const move=pointer.active&&!quiet
      look[0]+=((move?pointer.x:0)-look[0])*(1-Math.exp(-dt*4))
      look[1]+=((move?pointer.y:0)-look[1])*(1-Math.exp(-dt*4))
      uniforms.uAge.value=age
      uniforms.uAspect.value=innerWidth/innerHeight
      if(!reduce && !showingPhoto && spread<.08) root.rotation.y+=dt*.094
      if(previous>.25 && spread<=.25) pulseAge=0
      previous=spread
      pulseAge+=dt
      uniforms.uTime.value=time
      uniforms.uBurst.value=Math.max(spread,floating*.78)
      uniforms.uAudio.value=reduce?0:audio
      uniforms.uPx.value=pixels*Math.min(1.38,Math.max(.69,innerHeight/840))
      uniforms.uPulse.value=reduce||pulseAge>1.28?0:pulseAge/1.28
    }
  }
}
