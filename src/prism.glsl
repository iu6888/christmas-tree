// The same four weights are shared by the sky, tree, wake, snow and spark trails.
// During fast changes we interpolate from the currently visible mix.
uniform vec4 uPrism;
uniform float uChange, uPulse, uBurst;
vec3 palette(vec3 pine, vec3 rose, vec3 frost, vec3 diamond){
  return pine*uPrism.x + rose*uPrism.y + frost*uPrism.z + diamond*uPrism.w;
}
vec3 shadowTone(){
  return palette(vec3(.004,.21,.086),vec3(.38,.006,.064),vec3(.009,.19,.54),vec3(.055,.092,.45));
}
vec3 iceTone(){
  return palette(vec3(.12,1.1,.64),vec3(1.5,.15,.48),vec3(.11,1.2,1.42),vec3(.48,.64,1.24));
}
vec3 flameTone(){
  return palette(vec3(1.85,.77,.105),vec3(1.9,.81,.58),vec3(.68,1.52,1.88),vec3(1.24,1.37,1.78));
}
float shiftEnergy(){
  return (1.-smoothstep(.38,1.,uChange))*smoothstep(0.,.19,uChange);
}
