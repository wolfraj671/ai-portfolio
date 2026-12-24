const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),pauseBtn=document.querySelector('#pause')
const {sin,cos,PI}=Math
let points=[],mode=0,angle=.25,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true
function build(){
 points=[]
 for(let i=0;i<460;i++){
 const u=i*PI/230,a=mode?u:2*u,r=mode?2.45:2.04+.86*cos(3*u),z=mode?.7*sin(4*u):1.06*sin(3*u)
 for(let j=0;j<90;j++){
 const v=j*PI/45+u*.5,w=(mode?.78:.69)+.085*sin(v*5+u*7),d=r+w*cos(v)
 points.push([d*cos(a),d*sin(a),z+w*sin(v),j%9===0,i%5])
 }}
}
function draw(){
 const W=canvas.width,H=canvas.height,s=Math.min(W/8.1,H/8.6),c=cos(angle),b=sin(angle)
 ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter'
 for(let [x,y,z,bright,k] of points){
 let X=x*c-y*b,Y=y*c+x*b,Z=z*.85+Y*.53,sz=s/(1-Z*.052),dot=(bright?1.95:1.26)*s/76*(1+Z*.13)
 ctx.fillStyle=bright?'#b8cdff':X+z*.8>0?'#9761ff':'#587aff'
 ctx.globalAlpha=Math.min(1,(.48+Z*.15)*(bright?1.55:.88))
 ctx.fillRect(W*.52+X*sz,H*.48+(Y*.85-z*.53)*sz,dot,dot)
 }}
function resize(){let d=Math.min(devicePixelRatio,1.8);canvas.width=canvas.clientWidth*d;canvas.height=canvas.clientHeight*d;draw()}
new ResizeObserver(resize).observe(canvas)
let last=0
function animate(now){if(paused||!visible||!artwork)return;if(now-last>48){angle+=.004;draw();last=now}frame=requestAnimationFrame(animate)}
let frame
function control(){cancelAnimationFrame(frame);pauseBtn.textContent=paused?'▷':'Ⅱ';pauseBtn.setAttribute('aria-label',paused?'Play animation':'Pause animation');if(!paused)frame=requestAnimationFrame(animate)}
pauseBtn.onclick=()=>{paused=!paused;control()}
let artwork=0
document.querySelector('#shape').onclick=()=>{
 artwork=(artwork+1)%3
 document.querySelector('figure').classList.toggle('geometry',artwork>0)
 document.querySelector('#fig').textContent=['Change artwork','Particle knot','Wave ring'][artwork]
 mode=artwork===2?1:0
 if(artwork){build();draw()}control()
}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;control()}).observe(canvas)
