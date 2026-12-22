"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function AwardSculpture({ phase = 0, winner = false }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, pause] = useState(false);
  const [ready, show] = useState(false);
  const state = useRef({phase, winner, paused});
  useEffect(()=>{state.current={phase,winner,paused}},[phase,winner,paused]);
  useEffect(()=>{
    const el=canvas.current!;
    let stopped=false, frame=0;
    let dispose=()=>{};
    const media=matchMedia("(prefers-reduced-motion: reduce)");

    const reduce=()=>pause(media.matches);
    media.addEventListener("change",reduce);
    import("three").then(T=>{
      if(stopped || !el.getContext("webgl2",{alpha:true,antialias:true})) return;
      pause(media.matches);
      const renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true});
      const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.1,50);
      camera.position.z=8;
      const sculpture=new T.Group();
      scene.add(sculpture);
      const time={value:0}, burst={value:0};
      // Six twisted foils orbit a cut crystal. The normal drives a moving studio reflection.
      const foil=new T.PlaneGeometry(1,1,220,32);
      const metal=new T.ShaderMaterial({
        uniforms:{time,burst},side:T.DoubleSide,
        vertexShader:`
        uniform float time,burst;
        varying vec3 v;
        varying vec2 st;
        void main(){
          st=uv;
          float a=uv.x*5.42-2.71;
          float f=uv.y-.5;
          float twist=a*1.6+time*.52;
          float r=1.27+.28*sin(a*2.+time*.4)+.68*f*cos(twist)+burst*.55;
          vec3 p=vec3(r*cos(a),r*sin(a),.48*sin(2.*a+time*.38)+.68*f*sin(twist));
          vec4 view=modelViewMatrix*vec4(p,1.);
          v=view.xyz;
          gl_Position=projectionMatrix*view;
        }`,
        fragmentShader:`
        varying vec3 v;
        varying vec2 st;
        uniform float time,burst;
        void main(){
          vec3 n=normalize(cross(dFdx(v),dFdy(v)));
          vec3 r=reflect(normalize(v),n);
          float t=dot(r,vec3(.3,.7,.5))+.06*sin(time*.6+st.x*16.);
          float line=pow(abs(sin(t*5.)),12.)+.45*pow(abs(cos(t*9.)),25.);
          float rim=pow(1.-abs(dot(normalize(v),n)),3.);
          float edge=smoothstep(.478,.50,abs(st.y-.5));
          float thread=.016*cos(st.y*83.);
          vec3 c=mix(vec3(.095,.035,.025),vec3(.97,.54,.15),clamp(.39+.43*t+thread,0.,1.));
          c+=vec3(1.,.81,.53)*(.76*line+.62*rim+.5*edge+burst*.19);
          c+=vec3(.2,.23,.36)*smoothstep(.3,.8,r.z);
          gl_FragColor=vec4(c/(1.+.42*max(c-.65,0.)),1.);
        }`
      });
      for(let i=0;i<6;i++){
        const band=new T.Mesh(foil,metal);
        band.rotation.order="ZXY";
        band.rotation.z=i*Math.PI/3;
        band.rotation.x=1.08;
        band.rotation.y=.34;
        sculpture.add(band);
      }
      // A miniature transmitter cast in gold, with the open lower arcs of PCN’s mark.
      const core=new T.Group();
      const enamel = new T.MeshStandardMaterial({color:0xffdb91,roughness:.19,metalness:.64,emissive:0x854524});
      const parts = [
        new T.SphereGeometry(.087,32,24),
        ...[.21,.36,.51].map(r=>new T.TorusGeometry(r,.022,12,96,Math.PI*1.5)),
        new T.ConeGeometry(.27,.39,32)
      ];
      parts.forEach((geometry,i)=>{
        const part=new T.Mesh(geometry,enamel);
        if(i===4) part.position.y=-.34;
        else if(i) part.rotation.z=-Math.PI/4;
        core.add(part);
      });
      scene.add(core);
      const halo=new T.PointLight(0xffbf75,3,4);
      halo.position.set(-.5,.5,1.35);
      scene.add(halo);
      scene.add(new T.HemisphereLight(0xffedc5,0xff7b22,2));
      const sun=new T.DirectionalLight(0xffffff,matchMedia("(width < 48rem)").matches?7.8:6);
      sun.position.set(3,5,4);scene.add(sun);
      const particles=new T.BufferGeometry();
      const dots=new Float32Array(9000);
      for(let i=0;i<dots.length;i+=3){
        const a=Math.random()*6.283, r=.8+Math.random()*2;
        dots.set([Math.cos(a)*r,Math.sin(a)*r,(Math.random()-.5)*2],i);
      }
      particles.setAttribute("position",new T.BufferAttribute(dots,3));
      const dust=new T.Points(particles,new T.PointsMaterial({color:0xffbf68,size:.012,transparent:true,opacity:.78,blending:T.AdditiveBlending}));
      scene.add(dust);
      let x=0,y=0,prev=0,visible=true,last=-1,win=false;
      const pointer=(e:PointerEvent)=>{
        const b=el.getBoundingClientRect();
        x=(e.clientX-b.left)/b.width-.5;y=(e.clientY-b.top)/b.height-.5;
      };
      el.addEventListener("pointermove",pointer);
      function draw(){
        renderer.render(scene,camera);
      }
      const size=new ResizeObserver(()=>{
        if(!el.clientWidth||!el.clientHeight)return;
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
        renderer.setSize(el.clientWidth,el.clientHeight,false);
        camera.aspect=el.clientWidth/el.clientHeight;
        camera.updateProjectionMatrix();draw();
      });
      size.observe(el);
      const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});
      observer.observe(el);
      function animate(now:number){
        frame=requestAnimationFrame(animate);
        const s=state.current;
        if(!visible||document.hidden||now-prev<24)return;
        const change=last!==s.phase||win!==s.winner;
        if(s.paused&&!change)return;
        const dt=Math.min(.06,(now-prev)/1000);prev=now;
        last=s.phase;win=s.winner;
        if(!s.paused)time.value+=dt;
        const t=time.value;
        burst.value+=(Number(win)-burst.value)*(s.paused?1:.09);
        sculpture.rotation.z+=((last*.48+t*.15)-sculpture.rotation.z)*(s.paused?1:.06);
        sculpture.rotation.x+=(y*.85+.3*Math.sin(t*.4)-sculpture.rotation.x)*.06;
        sculpture.rotation.y+=(x*1.2+.4*Math.cos(t*.33)-sculpture.rotation.y)*.06;
        core.rotation.set(.18*Math.sin(t),.42*Math.cos(t*.7),0);
        halo.intensity=2+burst.value*3;
        sculpture.children.forEach((band,i)=>{
          band.rotation.x=1.08-.5*burst.value+.24*Math.sin(last*2+i*.3)*(1-burst.value);
          band.rotation.y=.34+.75*Math.sin(burst.value*Math.PI);
        });
        core.scale.setScalar(1.08+burst.value*.66);
        dust.rotation.z=-t*.08;dust.scale.setScalar(1+.8*Math.sin(Math.PI*burst.value));
        draw();
        if(change)show(true);
      }
      frame=requestAnimationFrame(animate);
      dispose=()=>{
        cancelAnimationFrame(frame);size.disconnect();observer.disconnect();
        el.removeEventListener("pointermove",pointer);
        [foil,metal,particles,dust.material,...parts,enamel,renderer].forEach(o=>o.dispose());
      };
    }).catch(()=>show(false));
    return ()=>{stopped=true;dispose();media.removeEventListener("change",reduce)};
  },[]);
  return <div className="award-object" style={{backgroundImage:ready?undefined:"url(/images/awards-poster.webp)"}}>
    <canvas ref={canvas} aria-hidden="true"/>
    {ready&&<button className="absolute bottom-1 right-1 grid size-11 place-items-center rounded-full border border-white/30" aria-label={paused?"Animate sculpture":"Pause sculpture"} onClick={()=>pause(!paused)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>}
  </div>;
}
