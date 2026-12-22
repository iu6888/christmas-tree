// One disc coordinate system for the star field, dust lanes and moving beacons.
// Tilting the disc changes its apparent depth without stretching its core.
uniform float uNovaClock,uPivot;
mat2 novaSpin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float novaRadius(float ar){return min(.72,.407*ar);}
float novaAxis(float ar,float t){
  return mix(.86,.45,smoothstep(.6,1.68,ar))+.054*sin(t*.53);
}
float novaRoll(float t){return .215+.115*sin(t*.36);}
float novaWind(float r,float t){
  return t*.34-3.32*log(1.+r*4.3)+.085*sin(13.*r-t*.67);
}
float novaSurge(float r){
  float front=mod(uNovaClock+3.36,3.65)*.91;
  return exp(-abs(r-front)*26.)*(1.-smoothstep(.82,1.42,front));
}
vec2 novaPlane(float r,float a,float height,float ar,float t){
  vec2 disc=vec2(cos(a)*r,sin(a)*r*novaAxis(ar,t)+height);
  return novaSpin(novaRoll(t))*disc*novaRadius(ar);
}
vec2 novaCoords(vec2 uv,float ar,float t){
  vec2 disc=novaSpin(-novaRoll(t))*uv/novaRadius(ar);
  disc.y/=novaAxis(ar,t);
  return disc;
}
