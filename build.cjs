// node Christmas/build.cjs [path to the pre-update /Christmas HTML]
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const input = process.argv[2]
const src = file => fs.readFileSync(path.join(__dirname,'src',file),'utf8')
  .replace('/*noel-colors*/',()=>fs.readFileSync(path.join(__dirname,'src/prism.glsl'),'utf8'))
  .replace('/*nova*/',()=>fs.readFileSync(path.join(__dirname,'src/nova.glsl'),'utf8'))
let html = input ? fs.readFileSync(input,'utf8') :
  require('node:zlib').gunzipSync(fs.readFileSync(path.join(__dirname,'src/aurora-base.html.gz'))).toString('utf8')
const base='179b1d895a14711e2c30a6182d9c9938503c8de47fef6015ad667b98aa89089c'
if(crypto.createHash('sha256').update(html).digest('hex')!==base) throw Error('Unexpected base HTML; check the build anchors.')
function replace(before,after) {
  if (html.split(before).length!==2) throw Error('Missing or ambiguous: '+before)
  html = html.replace(before,()=>after)
}
function region(start,end,newText) {
  const a=html.indexOf(start), b=html.indexOf(end,a+1)
  if(a<0||b<0) throw Error(start)
  html=html.slice(0,a)+newText+'\n'+html.slice(b)
}
replace('重新构建: python christmas-tree-src/build.py','星尘版 · 重新构建: node Christmas/build.cjs')
const license = html.slice(html.lastIndexOf('<!--\nMIT License'))
if(!license.startsWith('<!--')) throw Error('Missing upstream license')
html=html.slice(0,html.length-license.length).replace('</head>',license+'\n</head>')
replace('<title>Merry Christmas</title>','<title>Merry Christmas · 星光之夜</title>')
region('function animateIntro(canvas)', 'const stopAnimation =',src('cover.js'))
region('/* 加载期：纯代码绘制卡片','/* 分享面板：','')
replace('    <script id="aurora-custom-js">','    <style id="starlight">'+src('noel.css')+'</style>\n    <script id="aurora-custom-js">')
region('  function buildLoadingCard()', '  function buildSharePanel()', `
  function buildLoadingCard(){
    const intro=$('.intro')
    if(lite || !intro) return
    function wait(){
      if(intro.hidden || $('#aurora-lite-link')) return
      const next=new URL(location.href)
      next.searchParams.set('lite','1')
      const link=document.createElement('a')
      link.id='aurora-lite-link'
      link.href=next.href
      link.textContent='加载慢？切换精简模式'
      intro.append(link)
    }
    const start=()=>setTimeout(wait,4500)
    if(intro.dataset.entered==='true') start()
    else intro.addEventListener('aurora:enter',start,{once:true})
  }
`)
replace('#aurora-share-root, #aurora-code-card, #aurora-toast','#aurora-share-root, #aurora-lite-link, #aurora-toast')
replace("if (title && name && !title.querySelector", "if (title && name && msg && !title.querySelector")
replace('    buildSharePanel();',`
    buildSharePanel();
    const replay=document.createElement('button')
    replay.id='replay'
    replay.textContent='✧ 重播点亮'
    replay.title='重播点亮动画 (R)'
    replay.onclick=()=>{window.noelReplay=(window.noelReplay||0)+1}
    document.addEventListener('keydown',event=>{
      if(event.key?.toLowerCase()==='r'&&!event.ctrlKey&&!event.metaKey&&!event.repeat&&!document.querySelector('dialog[open]')) replay.click()
    })

    document.querySelector('#aurora-share-root').append(replay)
`)
replace('正在准备圣诞树…','正在点亮星光…')
replace("  const name = clamp(query.get('name')",`  const savedLight=query.get('lights') ?? document.documentElement.dataset.lights
  document.documentElement.dataset.lights=['0','1','2'].includes(savedLight) ? savedLight : '3'
  const name = clamp(query.get('name')`)
replace("url.searchParams.delete('gift');",`url.searchParams.delete('gift');
        url.searchParams.set('lights',document.documentElement.dataset.lights);`)
const icon = d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
replace('id="aurora-copy-link">复制祝福链接','id="aurora-copy-link" aria-label="复制祝福链接">'+icon('M10 14l4-4M8 10l-3 3a4 4 0 0 0 6 6l3-3M16 14l3-3a4 4 0 0 0-6-6l-3 3')+'复制链接')
replace('id="aurora-export">下载专属文件','id="aurora-export" aria-label="下载专属文件">'+icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')+'下载贺卡')

// New GPU model, retaining the original Three renderer, interaction, camera and album.
region('const qa=Math.PI*2,xa=-5.5','const IC=Math.PI*2;',src('stardust.js')+'\n'+src('celebration.js'))
region('const Tr=new URLSearchParams(location.search).has("lite"),QI=',',UI=(window.__AURORA__','const Tr=window.__AURORA__.lite,QI={}')
replace('photos(ht){G.update(ht)','photos(ht){ht=ht.filter(photo=>!photo.default);G.update(ht)')
// Composite the album in sRGB after bloom in both modes. Bright photos and
// reflective particles should never leak into each other's highlights.
region('function GR(o){const t=new Gu(o)','function vR(o,t)',src('frames.js'))
replace('B??(B=SR(GR(t),TR()))','B??(B=makeNoelFrames())')
replace('Mt.art.scale.set(Math.min(1,b),Math.min(1,1/b),1)','Mt.fit(b)')
replace('P.scale.setScalar(.87);const j=B.make()', 'P.scale.setScalar(.98);const j=B.make()')
replace('B.root.add(G.root);','const albumScene=new Su;albumScene.add(G.root);')
replace('const Un=G.frame(w,Di','albumScene.rotation.y=B.root.rotation.y;const Un=G.frame(w,Di')
replace('N.render(d,null,null)),xt=!1}',`N.render(d,null,null));
  if(G.root.children.length){
    d.setRenderTarget(null)
    d.clearDepth()
    d.render(albumScene,w)
  }
  xt=false}`)
replace('[w,x]=ne.useState(!0),[D,C]=ne.useState(0)','[w,x]=ne.useState(!1),[D,C]=ne.useState(0)')
replace('[B,G]=ne.useState("downloading"),[U,v]','[B,G]=ne.useState("off"),[U,v]')
replace('function HI(){',`
function NoelLights(){
  const colors=['松金','玫瑰','冰蓝','银钻']
  const [light,change]=ne.useState(Number(document.documentElement.dataset.lights||0))
  return Bt.jsx("button",{
    type:"button",className:"light-switch",
    title:"切换星空与树的颜色", "aria-label":"切换主题，当前为"+colors[light],
    onClick:()=>{
      const next=(light+1)%4
      document.documentElement.dataset.lights=String(next)
      if(location.protocol==='https:'||location.protocol==='http:'){
        const url=new URL(location.href)
        url.searchParams.set('lights',next)
        try { history.replaceState(history.state,'',url) } catch {}
      }
      change(next)
    },
    children:colors[light]
  })
}
function HI(){`)
region('Bt.jsxs("div",{className:"status","data-active":U','Bt.jsxs("button",{type:"button",className:"icon-button music-toggle"', 'Bt.jsx(NoelLights,{}),')
// Background, ambient snow and trailing intermittent meteors.

replace('o?400:1400','o?460:1160')
region('  vec3 curtain(vec2 p,float id)','  float starfield(vec2 p','')
region('  void main(){\n    vec2 uv=vUv;\n    vec2 p=vec2((uv.x-.5)',String.fromCharCode(96)+';function dR(o)',src('cosmos.glsl'))
region('const u=new gd(document.createElement("canvas"));u.colorSpace=Jn;const h=new He(s,new xn','function mR(o,t,i,s)', 'return {scene:t,camera:i,uniforms:l,resize(f,M){l.aspect.value=f/M},dispose(){s.dispose();A.material.dispose()}}}')

region('function mR(o,t,i,s)','// Three.js aliases','')
region('function RR(){const o=new jn,t=document.createElement("canvas")','const OR=', '')
replace('const U=bR(i),v=RR();p.add(B.root,U,v.group)',`
  const U=bR(i)
  Object.assign(C.uniforms,B.shared)
  U.material.uniforms.uPrism=B.shared.uPrism
  p.add(B.root,U)`)
replace('varying float vAlpha;\n  void main(){\n    float r=length(gl_PointCoord-.5);','uniform vec4 uPrism; varying float vAlpha;\n  void main(){\n    float r=length(gl_PointCoord-.5);')
replace('gl_FragColor=vec4(.63,.81,1.,a);','gl_FragColor=vec4(uPrism.x*vec3(1.,.85,.48)+uPrism.y*vec3(1.,.52,.71)+uPrism.z*vec3(.42,.94,1.)+uPrism.w*vec3(.72,.81,1.),a);')
replace('B.frame({time:_,dt:gt','B.frame({pointer:Di,offset:w.projectionMatrix.elements[9],time:_,dt:gt')
replace('按住绽放"]','轻点烟花 · 按住变形"]')
replace('new Zr(new Zt(1,1),.31,.49,.59)','new Zr(new Zt(1,1),.51,.38,.66)')
replace(',v.ringMaterial.opacity=.18+Math.sin(_*.8)*.045','')
replace('ii?7.6:5.9','ii?3.7:4.6')
replace('ii=!Jt&&(Ct.pinch||$i)','ii=!Jt&&((Ct.pinch&&wt&&!wt.dragged&&ht-wt.at>180)||$i)')
replace('按住画面让星光散开，松手后回到树上。','轻点任意位置放烟花。按住不动，松金变星环、玫瑰变爱心、冰蓝变雪花、银钻变星系，松开重聚。右上角可切换主题。')
replace('if(ht.pointerId!==(wt==null?void 0:wt.id))return;vt(ht);',`
  if(ht.pointerId!==(wt==null?void 0:wt.id))return;
  if(ht.type==="pointerup" && !wt.dragged && !wt.photo && !F && !u.current &&
    performance.now()-wt.at<210 && Math.hypot(ht.clientX-wt.x,ht.clientY-wt.y)<12) {
    const bounds=O.getBoundingClientRect()
    B.pulse((ht.clientX-bounds.left)/bounds.width,1-(ht.clientY-bounds.top)/bounds.height)
  }
  vt(ht);`)
replace('Jt?Math.min(44,Math.max(40,19.7/oe)):29.5','Jt&&oe<1?Math.min(44,Math.max(36,18.4/oe)):28.4')
replace('Jt?-gt*.022:-gt*.008','Jt&&oe<1?-gt*.006:-gt*.02')
const out=path.join(__dirname,'index.html')
fs.writeFileSync(out+'.new',html)
fs.renameSync(out+'.new',out)
console.log(out,Buffer.byteLength(html),crypto.createHash('sha256').update(html).digest('hex'))
