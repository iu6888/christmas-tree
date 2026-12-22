// All glints, trailing fireworks, orbiting comets and warp streaks share one draw call.
// The four firework slots are recycled; input never creates new GPU resources.
function noelCelebration(root, uniforms, lite, rng) {
  const slots = new Float32Array(16)
  const types = [], seeds = []
  let cursor = 0
  function put(type,x,y,z,w) {
    types.push(type,0,0)
    seeds.push(x,y,z,w)
  }
  const rays=lite?68:134, steps=lite?9:15
  for(let slot=0;slot<4;slot++){
    for(let i=0;i<rays;i++){
      const a=(i+rng()*.73)*Math.PI*2/rays, energy=rng()
      for(let j=0;j<steps;j++) put(0,slot,a,energy,j/steps)
    }
    put(0,slot,0,-1,0)
  }
  const dust=lite?420:1100
  for(let i=0;i<2;i++) {
    for(let j=0;j<dust;j++) put(1,i,j/dust,rng()-.5,rng())
  }
  const speedLines=lite?85:210
  for(let i=0;i<speedLines;i++){
    const a=rng()*Math.PI*2, offset=rng(), power=rng()
    for(let j=0;j<12;j++) put(2,a,offset,power,j/12)
  }
  // Curved, tapering trails race around the disc while the silver tree is held.
  const samples=lite?82:200
  for(let i=0;i<9;i++)for(let j=0;j<samples;j++)put(3,i,j/samples,rng()-.5,rng())
  const geometry=new cn()
  geometry.setAttribute('position',new Se(types,3))
  geometry.setAttribute('params',new Se(seeds,4))
  const material=new xn({
    uniforms:{...uniforms,fire:{value:slots}},
    transparent:true,blending:Eu,depthWrite:false,depthTest:false,toneMapped:false,
    vertexShader:`
      /*noel-colors*/
      /*nova*/
      uniform vec4 fire[4];
      uniform float uTime,uAspect,uAge,uLite,uPx,uAudio,uQuiet;
      attribute vec4 params;
      varying vec3 vHue;
      varying vec2 vGlow;
      mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main(){
        gl_PointSize=1.;
        gl_Position=vec4(3.,3.,3.,1.);
        vGlow=vec2(0.);
        vHue=vec3(0.);
        if(uQuiet>.5)return;
        float scale=min(1.,uAspect*1.53);
        float t=uTime;
        float size=1.,light=1.,star=0.;
        if(position.x<.5){
          vec4 f=fire[int(params.x)];
          float clock=t-f.z;
          if(f.w<=0. || clock<0. || clock>2.18)return;
          float head=clock/2.18;
          float tail=params.w;
          float age=head-tail*(.053+.102*head);
          if(age<0.)return;
          vec2 uv=f.xy;
          if(params.z<0.){
            size=(62.+105.*smoothstep(0.,.35,head))*scale;
            light=1.4*exp(-head*13.);
            star=1.;
            vHue=flameTone();
          }else{
            float a=params.y+f.z*.39;
            float ring=step(.61,params.z);
            float len=.4+.62*params.z;
            float r=len*(1.-exp(-age*5.))*f.w*scale;
            vec2 ray=vec2(cos(a),sin(a));
            if(uPrism.y>.01){
              vec2 heart=vec2(pow(abs(sin(a)),3.)*sign(sin(a)),
                .81*cos(a)-.31*cos(2.*a)-.125*cos(3.*a)-.062*cos(4.*a)+.12);
              ray=mix(ray,heart,uPrism.y*ring);
            }
            ray*=1.+uPrism.z*.19*cos(a*6.);
            uv+=vec2(ray.x/uAspect,ray.y)*r;
            uv.y-=.92*age*age*f.w*scale;
            float twinkle=.72+.28*sin(t*17.+a*26.);
            light=(1.-smoothstep(.31,1.,head))*twinkle*pow(1.-tail,1.6)*smoothstep(0.,.06,head);
            size=(tail<.01?10.:5.)*(.67+params.z*.61)*(1.-tail*.7);
            vHue=mix(iceTone(),flameTone(),ring)*1.6;
            star=step(tail,.015);
          }
          gl_Position=vec4(uv*2.-1.,0.,1.);
        }else if(position.x<1.5){
          // Two tapered streams skim the outer boughs on tilted, intersecting orbits.
          float side=params.x;
          float tail=params.y;
          float phase=t*.68+side*3.14159;
          float a=phase-tail*2.8;
          float r=6.24+.68*sin(t*.41+side*2.)+tail*params.z*.53;
          float y=.91+sin(a*.53+side*1.4)*3.82+cos(a)*1.22;
          vec3 p=vec3(cos(a)*r,y,sin(a)*r);
          p+=vec3(params.z,params.w-.5,params.z)*tail*(.28+params.w*.93);
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*mv;
          float head=1.-smoothstep(0.,.047,tail);
          float visibility=smoothstep(1.2,4.2,uAge)*(1.-smoothstep(0.,.47,uBurst));
          float facing=smoothstep(-3.,4.,(modelViewMatrix*vec4(p,0.)).z);
          light=visibility*(.05+.69*facing)*pow(1.-tail,1.7)*(.42+.59*params.w)*(1.+uAudio*.43);
          size=(2.5+params.w*4.+head*7.)*clamp(32./max(3.,-mv.z),.52,1.55);
          if(tail==0.){size=54.;star=1.;light=visibility*(.3+facing)*1.8;}
          vHue=mix(iceTone(),flameTone(),.36+.58*side);
        }else if(position.x<2.5){
          // Star streaks stream out from the centre at the transition and reveal peaks.
          float energy=max(shiftEnergy(),max(exp(-abs(uAge-7.72)*2.6),4.*uBurst*(1.-uBurst)));
          if(energy<.014)return;
          float tail=params.w;
          float u=fract(t*(.76+params.z*.46)+params.y);
          float r=(.04+.88*u*u-.145*tail*u);
          vec2 uv=turn(.08*t+params.x)*vec2(r,0.);
          gl_Position=vec4(uv*2./vec2(uAspect,1.),0.,1.);
          size=2.+3.1*params.z;
          light=energy*(1.-tail)*sin(u*3.14159)*(.4+.52*params.z);
          vHue=mix(iceTone(),flameTone(),params.z);
        }else{
          float show=uPrism.w*smoothstep(.49,.96,uBurst);
          if(show<.002)return;
          float id=params.x,tail=params.y;
          float r=.222+.088*id+.023*sin(id+1.47*t);
          float a=t*(1.76-r)+id*2.4-tail*(1.14+.036*id);
          vec2 point=novaPlane(r+params.z*tail*.036,a,params.z*tail*.013,uAspect,t);
          point.y+=uPivot;
          gl_Position=vec4(2.*point/vec2(uAspect,1.),0.,1.);
          vHue=mix(vec3(.26,.68,1.7),vec3(1.64,.78,.37),step(.5,fract(id*.45)));
          float energy=.35+.65*pow(.5+.5*sin(t*2.+id),3.);
          light=show*(1.-tail)*energy*(.35+params.w);
          size=1.7+params.w*3.2;
          if(tail==0.){star=1.;size=29.+energy*16.;light=show*(.84+energy);}
        }
        gl_PointSize=clamp(size*uPx*(1.+uLite*.26),1.,210.);
        vGlow=vec2(light,star);
      }
    `,
    fragmentShader:`
      varying vec3 vHue;
      varying vec2 vGlow;
      void main(){
        vec2 p=abs(gl_PointCoord*2.-1.);
        float r=length(p);
        float spike=exp(-min(p.x,p.y)*46.-r*3.8)*vGlow.y;
        float alpha=(exp(-24.*r*r)+.21*exp(-5.*r*r)+spike)*vGlow.x;
        if(alpha<.006)discard;
        gl_FragColor=vec4(vHue+exp(-40.*r*r)*.36,min(1.,alpha));
        #include <colorspace_fragment>
      }
    `
  })
  const cloud=new nC(geometry,material)
  cloud.frustumCulled=false
  cloud.renderOrder=1
  root.add(cloud)
  return {
    launch(x,y,t,radius){
      slots.set([x,y,t,radius],cursor*4)
      cursor=(cursor+1)%4
    },
    clear(){ slots.fill(0) },
    visible(show){cloud.visible=show}
  }
}
