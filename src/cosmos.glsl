/*noel-colors*/
  /*nova*/
  uniform float uAge;
  uniform vec2 uLook;
  // Volumetric light behind the particles: three twisting dust lanes and an
  // incandescent core. Work in projected disc space, not screen aspect ratio.
  vec3 spiralLight(vec2 q){
    vec2 disc=novaCoords(q,aspect,time);
    float r=length(disc);
    float a=atan(disc.y,disc.x+.00001)-novaWind(r,time);
    float fog=clouds(disc*9.+time*.094);
    float dust=noise(disc*85.+19.*fog);
    float lane=abs(sin(1.5*a+.31*(fog-.46)));
    float edge=1.-smoothstep(.82,1.15,r);
    float band=exp(-lane*4.)*(.38+.76*fog+.24*dust);
    float thread=exp(-lane*21.)*(.25+.75*dust);
    float swell=novaSurge(r);
    vec3 color=mix(vec3(.37,.108,.93),vec3(.05,.52,.95),.5+.5*sin(a+r*8.));
    color=mix(vec3(.96,.4,.18),color,smoothstep(.07,.42,r));
    vec3 gas=color*edge*(.125+band*.69+thread*.31+.26*swell);
    float core=length(q)/novaRadius(aspect);
    float pulse=.9+.1*cos(time*3.);
    float flare=exp(-abs(q.y)*430.)*exp(-core*3.);
    float axis=exp(-abs(q.x)*660.)*exp(-core*10.);
    vec3 sun=vec3(1.,.58,.29)*exp(-core*11.)*1.16+
      vec3(.98,.87,.72)*(.62*flare+.49*axis+1.64*exp(-core*38.));
    float rim=abs(r-.134-.008*sin(time*2.+3.*a));
    gas+=vec3(1.,.66,.29)*exp(-rim*118.)*.54;
    return gas+pulse*sun;
  }
  void main(){
    vec2 uv=vUv;
    vec2 p=(uv-.5)*vec2(aspect,1.);
    float flash=shiftEnergy();
    float reach=length(p);
    // The expanding front bends the sky as it passes, rather than fading to white.
    float front=reach-uChange*(.62+.55*aspect);
    float wake=exp(-abs(front)*25.)*flash;
    vec2 sky=p*(1.-.09*wake-.14*uBurst)+uLook*.018;
    float dr=time*.018;
    vec3 low=palette(vec3(.002,.035,.027),vec3(.042,.003,.024),vec3(.001,.025,.062),vec3(.009,.01,.047));
    vec3 glow=palette(vec3(.028,.25,.17),vec3(.315,.027,.114),vec3(.009,.19,.32),vec3(.113,.083,.23));
    vec3 west=palette(vec3(.01,.48,.315),vec3(.41,.04,.255),vec3(.014,.29,.54),vec3(.24,.11,.46));
    vec3 east=palette(vec3(.61,.38,.07),vec3(.56,.138,.16),vec3(.026,.52,.58),vec3(.068,.25,.54));
    vec3 star=mix(iceTone(),flameTone(),.59);
    vec3 c=low+glow*exp(-reach*3.1)*.8;
    // Four skies: folded emerald aurora, rose nebula, glacial curtains and the Milky Way.
    vec2 g=mat2(.87,-.49,.49,.87)*sky;
    float polar=dot(uPrism.xz,vec2(1.));
    vec2 coords=mix(g,vec2(sky.x,sky.y-.09*sin(6.*sky.x+dr*5.)),polar);
    coords.y+=uPrism.y*(.7*sky.x+.124*cos(6.*sky.x+dr*4.));
    coords.y-=.13+.058*sin(coords.x*4.+dr*3.);
    float field=clouds(coords*vec2(4.,8.)+dr);
    float ridge=abs(coords.y+.26*(field-.5));
    float dust=pow(clouds(coords*vec2(12.,24.)-dr)+.12,3.);
    float w=smoothstep(-.47,.53,coords.x+.22*sin(time*.18+sky.y*6.));
    vec3 band=mix(west,east,w);
    c+=band*(.32+field+dust*1.75)*exp(-ridge*7.)*(1.-.62*polar);
    if(polar>.001){
      float fold=sky.x+.046*sin(9.*sky.x+time*.33+sky.y*3.)+.1*sky.y;
      float arc=.13+.095*sin(fold*5.5+time*.24)+.078*cos(fold*9.-time*.19);
      float h=sky.y-arc;
      float curtain=noise(vec2(fold*82.,dr*7.))*.55+noise(vec2(fold*192.,dr*2.))*.24;
      float veil=exp(-abs(h)*33.)*.34+smoothstep(-.015,.03,h)*exp(-abs(h)*7.)*curtain;
      float silk=abs(h+.085+.032*cos(fold*14.+dr*12.));
      c+=polar*(mix(west,east,.5+.47*sin(7.*fold+time*.35))*veil+
          west*(.18*exp(-silk*92.)+.13*exp(-silk*19.)));
    }
    // Drift in depth, with a pinwheel in the centre while held.
    vec2 st=sky+vec2(.006,-.001)*time;
    float specks=starfield(st,224.,.39)*(.18+1.25*exp(-ridge*10.));
    float stars=starfield(st*.96+uLook*.012,76.,.78)+starfield(st*.88+uLook*.03,33.,.957);
    c+=mix(star,vec3(1.),.44)*(specks+stars*1.18);
    c+=glow*1.24*exp(-abs(uv.y-.205)*22.);
    c+=star*(wake*.21+.09*flash*exp(-abs(front)*6.));
    float nova=exp(-abs(uAge-7.68)*3.2);
    float ring=reach-.09-.66*uPulse;
    c+=star*(.15*exp(-abs(ring)*48.)*sin(uPulse*3.14159)+
             .15*nova*exp(-abs(p.y-mix(.34,.28,mobile))*63.));
    if(uBurst>.001){
      vec2 q=p-vec2(0.,uPivot);
      float radius=min(.35,.445*aspect);
      c*=1.-.66*uBurst*(1.-smoothstep(.19,.5,reach));
      float rip=abs(length(q)/radius-uNovaClock*1.43);
      float expansion=exp(-rip*50.)+.25*exp(-rip*9.);
      c+=star*.32*expansion*uBurst;
      c+=uBurst*(1.-uPrism.w)*star*.095*exp(-abs(reach-radius)*34.);
      float galaxy=uPrism.w*smoothstep(.48,.97,uBurst);
      if(galaxy>.001)c+=galaxy*spiralLight(q);
    }
    // Shooting stars pass in staggered pairs and flare during a theme change.
    for(int i=0;i<4;i++){
      float tick=time+float(i)*1.66;
      float age=mod(tick,6.7);
      if(age>1.55) continue;
      float x=hash(vec2(float(i)+1.,floor(tick/6.7)));
      vec2 start=vec2(.21+.82*x,.99-.21*x);
      vec2 d=(uv-start)*vec2(aspect,1.);
      vec2 v=normalize(vec2(-1.,-.46-.28*x));
      float along=dot(d,v)-age*.35;
      float height=abs(dot(d,vec2(-v.y,v.x)));
      c+=star*sin(age*2.)*(exp(-height*840.-abs(along)*13.)*step(along,0.)+exp(-length(vec2(along,height))*160.));
    }
    gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(2.2)),1.);
    #include <colorspace_fragment>
  }
