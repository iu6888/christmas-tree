// Use matte, unlit edges so neither the camera angle nor the star field
// can create white reflections. The mat also fills the sides of portrait prints.
function makeNoelFrames(){
  const matte=color=>new mo({color,toneMapped:false,fog:false})
  const shell=wE(1.236,1.236,1.169,.086,.005,-.044)
  const rim=wE(1.18,1.18,1.157,.012,.002,.045)
  const card=new wa(1.192,1.192,.078)
  const print=new Fs(1.159,1.159)
  const edge=matte('#343949'), foil=matte('#938a7e')
  const soft=matte('#252d40'), fine=matte('#837c73'), mat=matte('#151a25')
  return {
    make(){
      const pivot=new jn, outer=new He(shell,edge),inner=new He(rim,foil)
      const art=new He(print,matte('#242c3a'))
      art.position.z=.049
      pivot.add(new He(card,mat),outer,inner,art)
      const hitbox=new He(card,mat),previewHitbox=new He(card,mat)
      hitbox.visible=previewHitbox.visible=false
      return {pivot,outer,inner,art,hitbox,previewHitbox,
        fit(ratio){
          const sx=Math.min(1,ratio),sy=Math.min(1,1/ratio)
          pivot.scale.set(sx,sy,1)
          hitbox.scale.set(sx,sy,1)
          previewHitbox.scale.copy(hitbox.scale)
        }
      }
    },
    setCloseup(frame,focus){
      frame.outer.material=focus?soft:edge
      frame.inner.material=focus?fine:foil
    },
    dispose(){
      for(const item of [shell,rim,card,print,edge,foil,soft,fine,mat]) item.dispose()
    }
  }
}
