/* Local orthographic 3D map. Ground coordinates are metres east and south of the apartment. */
(() => {
  const TAU = Math.PI * 2;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const initialAngle = -0.46;
  const initialTilt = .93;
  const metre = ([lng, lat]) => [(lng-6.770782)*78005, (45.618783-lat)*111150];
  const roadWidth = {primary:10, secondary:8, tertiary:7, residential:6, unclassified:5,
    pedestrian:5, living_street:5, service:3.8, platform:4, cycleway:2, footway:1.9, steps:2, path:1.5, track:3};
  let source;
  const download = () => source ||= fetch('data/bourg-map.json').then(res => res.json()).then(data => {
    const features = data.features.map(({geometry,properties:p}, i) => {
      const coords = geometry.type === 'Polygon' ? geometry.coordinates[0] :
        geometry.type === 'Point' ? [geometry.coordinates] : geometry.coordinates;
      const pts = coords.map(metre);
      const xs=pts.map(pt=>pt[0]), ys=pts.map(pt=>pt[1]);
      const l=Math.min(...xs), r=Math.max(...xs), t=Math.min(...ys), b=Math.max(...ys);
      const x=(l+r)/2, y=(t+b)/2;
      const path=new Path2D();
      for (const [px,py] of pts) path.lineTo(px,py);
      const height=p.height || (['cabin','garage','shed','roof'].includes(p.type) ? 3 : (r-l)*(b-t)>270 ? 11 : 7);
      return {...p,x,y,l,r,t,b,path,pts,height:clamp(height,2,48),seed:i};
    });
    // Group transport lines into drawing passes, so streets join without seams.
    const roads = features.filter(f=>f.kind==='road');
    return {features:features.filter(f=>f.kind!=='road'),roads};
  }).catch(err=>{source=null;throw err});

  class Neighbourhood {
    constructor(el, mini, afterDraw, onError) {
      this.el=el; this.mini=mini;
      this.canvas=el.querySelector('canvas');
      this.ctx=this.canvas.getContext('2d',{alpha:false});
      this.afterDraw=afterDraw;
      this.angle=initialAngle; this.tilt=initialTilt;
      this.x=-10; this.y=18; this.route=[];
      this.pointers=new Map();
      this.resize();
      this.resizeObserver=new ResizeObserver(()=>this.resize());
      this.resizeObserver.observe(el);
      this.gestures();
      download().then(data=>{this.data=data;this.schedule()}).catch(onError);
    }
    destroy() {
      this.destroyed=true;
      this.resizeObserver.disconnect();
      cancelAnimationFrame(this.frame);
      this.stopMotion();
    }
    resize() {
      const {clientWidth:w,clientHeight:h}=this.el;
      if (!w || !h || (this.w===w && this.h===h)) return;
      this.w=w; this.h=h; this.dpr=Math.min(window.devicePixelRatio || 1,2);
      this.canvas.width=w*this.dpr;
      this.canvas.height=h*this.dpr;
      if (!this.zoom || this.mini) this.zoom=this.defaultZoom();
      this.schedule();
    }
    defaultZoom() {return clamp(Math.min(this.w/390,this.h/244),.65,1.52)}
    reset() {
      this.stopMotion();
      this.angle=initialAngle;
      this.x=-10; this.y=18; this.zoom=this.defaultZoom();
      this.schedule();
    }
    fit(points) {
      if (!this.w || !points.length) return;
      this.stopMotion();
      const c=Math.cos(this.angle),s=Math.sin(this.angle);
      const xs=points.map(([x,y])=>x*c-y*s),ys=points.map(([x,y])=>x*s+y*c);
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      this.zoom=clamp(Math.min((this.w-130)/(right-left || 1),(this.h-125)/((bottom-top)*Math.cos(this.tilt) || 1)),.16,4.7);
      const cx=(left+right)/2,cy=(top+bottom)/2-12/this.zoom;
      this.x=c*cx+s*cy;this.y=-s*cx+c*cy;
      this.schedule();
    }
    project([x,y],z=0) {
      const dx=x-this.x, dy=y-this.y;
      return [this.w/2+(this.cos*dx-this.sin*dy)*this.zoom,
        this.h/2+((this.sin*dx+this.cos*dy)*this.squash-z*this.lift)*this.zoom];
    }
    pan(dx,dy) {
      dy/=Math.cos(this.tilt);
      this.x-=(Math.cos(this.angle)*dx+Math.sin(this.angle)*dy)/this.zoom;
      this.y-=(-Math.sin(this.angle)*dx+Math.cos(this.angle)*dy)/this.zoom;
      this.schedule();
    }
    magnify(multiplier, dx=0, dy=0) {
      this.stopMotion();
      const old=this.zoom;
      this.zoom=clamp(old*multiplier,.16,7);
      this.pan(dx*(1-this.zoom/old),dy*(1-this.zoom/old));
    }
    stopMotion() {
      cancelAnimationFrame(this.motion);
      this.motion=0;
    }
    moveTo(next) {
      this.stopMotion();
      if(matchMedia('(prefers-reduced-motion: reduce)').matches) {
        Object.assign(this,next);
        this.schedule();
        return;
      }
      const keys=Object.keys(next);
      const start=keys.map(key=>this[key]);
      const time=performance.now();
      const tick=now=>{
        const progress=clamp((now-time)/280,0,1);
        const t=progress*progress*(3-2*progress);
        keys.forEach((key,i)=>this[key]=start[i]+(next[key]-start[i])*t);
        if(progress===1)Object.assign(this,next);
        this.schedule();
        this.motion=progress===1?0:requestAnimationFrame(tick);
      };
      this.motion=requestAnimationFrame(tick);
    }
    gestures() {
      const canvas=this.canvas;
      canvas.onpointerdown=e=>{
        if(e.button!==0) return;
        this.stopMotion();
        this.didDrag=this.pointers.size>0;
        canvas.setPointerCapture(e.pointerId);
        this.pointers.set(e.pointerId,[e.clientX,e.clientY]);
      };
      canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
        this.pointers.delete(e.pointerId);
      };
      canvas.onpointermove=e=>{
        const old=this.pointers.get(e.pointerId);
        if (!old) return;
        const x=e.clientX,y=e.clientY;
        if(x!==old[0] || y!==old[1]) this.didDrag=true;
        this.pointers.set(e.pointerId,[x,y]);
        if (this.pointers.size===2) {
          const [u,v]=[...this.pointers].find(([id])=>id!==e.pointerId)[1];
          const prev=Math.hypot(u-old[0],v-old[1]);
          if (prev>5) {
            this.angle+=Math.atan2(y-v,x-u)-Math.atan2(old[1]-v,old[0]-u);
            this.magnify(Math.hypot(u-x,v-y)/prev);
          }
        } else if (this.mini || e.shiftKey) {
          this.angle+=(x-old[0])*.009;
          this.schedule();
        } else this.pan(x-old[0],y-old[1]);
      };
      if(!this.mini) {
        canvas.addEventListener('wheel',e=>{
          if (!e.ctrlKey && !canvas.matches(':focus')) return;
          e.preventDefault();
          this.magnify(Math.exp(-clamp(e.deltaY,-150,150)*.003),e.offsetX-this.w/2,e.offsetY-this.h/2);
        },{passive:false});
        canvas.ondblclick=e=>this.magnify(1.7,e.offsetX-this.w/2,e.offsetY-this.h/2);
      }
      canvas.onkeydown=e=>{
        const move={ArrowRight:[-45,0],ArrowLeft:[45,0],ArrowUp:[0,45],ArrowDown:[0,-45]}[e.key];
        if(move){e.preventDefault();this.pan(...move)}
        else if(['+','=','-'].includes(e.key))this.magnify(e.key==='-'?.7:1.4);
        else if(e.key==='Home')this.reset();
      };
    }
    schedule() {
      if(this.frame || !this.w || this.destroyed) return;
      this.frame=requestAnimationFrame(()=>{
        this.frame=0;
        if(!this.el.clientWidth) return;
        this.draw();
      });
    }
    draw() {
      const ctx=this.ctx, z=this.zoom, w=this.w, h=this.h, d=this.dpr;
      this.cos=Math.cos(this.angle);this.sin=Math.sin(this.angle);
      this.squash=Math.cos(this.tilt);this.lift=Math.sin(this.tilt);
      // Keep the focus inside the downloaded neighbourhood, including at the edges of the map.
      const mx=(Math.abs(this.cos)*w+Math.abs(this.sin)*h/this.squash)/(2*z);
      const my=(Math.abs(this.sin)*w+Math.abs(this.cos)*h/this.squash)/(2*z);
      this.x=clamp(this.x,-1510+Math.min(mx,1410),1480-Math.min(mx,1380));
      this.y=clamp(this.y,-1340+Math.min(my,1160),1165-Math.min(my,1160));
      ctx.setTransform(d,0,0,d,0,0);
      ctx.fillStyle='#e7e8d9';ctx.fillRect(0,0,w,h);
      this.afterDraw(this);
      if(!this.data) return;
      const visible=f=>f.r>=this.x-mx-32 && f.l<=this.x+mx+32 && f.b>=this.y-my-32 && f.t<=this.y+my+32;
      const layers={};
      for (const f of this.data.features) if(visible(f))(layers[f.kind] ||= []).push(f);
      const roads=this.data.roads.filter(visible);
      const [x0,y0]=this.project([0,0]);
      ctx.setTransform(d*z*this.cos,d*z*this.sin*this.squash,-d*z*this.sin,d*z*this.cos*this.squash,d*x0,d*y0);
      ctx.lineJoin='round';ctx.lineCap='round';
      function fill(path,color) {ctx.fillStyle=color;ctx.fill(path)}
      function line(path,color,width) {ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path)}
      for(const f of layers.urban||[]) fill(f.path,f.type==='square'?'#f7f0dc':'#eae5d8');
      for(const f of layers.green||[]) fill(f.path,['forest','wood'].includes(f.type)?'#a4c1a6':f.type==='pitch'?'#afc9aa':'#c6d6ad');
      for(const f of layers.water||[]) fill(f.path,'#9ccdd3');
      for(const f of layers.river||[]) line(f.path,'#94c4cc',f.type==='river'?22:3.6);
      for(const f of layers.parking||[]) fill(f.path,'#d7d4ca');
      for(const f of roads) {
        if(f.tunnel)continue;
        const width=roadWidth[f.type]||4;
        if(width>=3)line(f.path,'#d4cabc',width+1.6/z);
      }
      for(const f of roads) {
        const width=roadWidth[f.type]||4;
        if(f.tunnel || width<3 && z<.5)continue;
        line(f.path,width<3?'#fbf8ee':'#fffdf6',width+Math.min(1.8,1/z));
      }
      for(const f of layers.rail||[]) {
        if(f.tunnel) continue;
        line(f.path,'#b3afa2',Math.max(1/z,2.1));
        if (z>.6) {ctx.setLineDash([6,5]);line(f.path,'#f8f3e7',1.25);ctx.setLineDash([])}
      }
      const blocks=layers.building||[];
      if(this.lift) {
        for(const f of blocks) {
          ctx.save();ctx.translate(f.height*.47,f.height*.62);
          fill(f.path,'#46493736');ctx.restore();
        }
      }
      const ordered=[...blocks,...(z>.48 ? layers.tree||[]:[])];
      for(const f of ordered) f.depth=f.x*this.sin+f.y*this.cos;
      ordered.sort((a,b)=>a.depth-b.depth);
      for(const f of ordered) {
        if(f.kind==='tree') {
          const r=2.8+f.seed%3,offset=5*this.lift;
          ctx.beginPath();ctx.arc(f.x-this.sin*offset,f.y-this.cos*offset,r,0,TAU);
          ctx.fillStyle=['#779c78','#8ead7d','#91af89','#6c937a'][f.seed%4];ctx.fill();
          continue;
        }
        // Extrude the footprint along the vertical axis. The painter's order changes with rotation.
        const height=f.height*this.lift/this.squash;
        const dx=-this.sin*height,dy=-this.cos*height;
        if(height>0 && z>.28) {
          const pts=f.pts;
          for(let i=1;i<pts.length;i++) {
            const [a,b]=pts[i-1],[u,v]=pts[i];
            if (Math.hypot(u-a,v-b)*z<.7)continue;
            ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(u,v);ctx.lineTo(u+dx,v+dy);ctx.lineTo(a+dx,b+dy);ctx.closePath();
            const face=Math.atan2(v-b,u-a);
            ctx.fillStyle=Math.sin(2*face)>.08?'#a79c8f':'#cbb9a3';
            ctx.fill();ctx.lineWidth=.48/z;ctx.strokeStyle='#b9ac98';ctx.stroke();
          }
        }
        ctx.save();ctx.translate(dx,dy);
        fill(f.path,this.lift && z>.28?['#f7efe0','#fff8e9','#eee5d7','#fcf6eb'][f.seed%4]:'#cfbfae');
        if(z>.45)line(f.path,'#bcb09d',.5/z);
        ctx.restore();
      }
      if(this.route.length) {
        const path=new Path2D();
        this.route.forEach(([x,y])=>path.lineTo(x,y));
        line(path,'#fffdf7',8/z);line(path,'#1c6a69',4.5/z);
      }
      ctx.setTransform(d,0,0,d,0,0);
      this.drawLabels(layers.label||[]);
      this.el.classList.add('painted');
    }
    drawLabels(labels) {
      const ctx=this.ctx;
      const used=[...(this.reserved||[])];
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='550 '+(this.mini?10:12)+'px "DM Sans", sans-serif';
      ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.strokeStyle='#faf9f2ed';ctx.fillStyle='#5e6057';
      const size=this.mini?10:12;
      for(const f of labels) {
        if(f.type!=='street' || this.zoom<.44)continue;
        const [x,y]=this.project([f.x,f.y]);
        let a=f.angle*Math.PI/180+this.angle;
        a=Math.atan2(Math.sin(a)*this.squash,Math.cos(a));
        if(Math.cos(a)<0) a+=Math.PI;
        const len=ctx.measureText(f.name).width/2;
        const w=Math.abs(Math.cos(a))*len+size, h=Math.abs(Math.sin(a))*len+size;
        if(x<w||y<h||x+w>this.w||y+h>this.h-13||used.some(([u,v,r,s])=>Math.abs(u-x)<w+r&&Math.abs(v-y)<h+s))continue;
        used.push([x,y,w+6,h+5]);
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        ctx.strokeText(f.name,0,0);ctx.fillText(f.name,0,0);ctx.restore();
      }
    }
  }
  Neighbourhood.metre=metre;
  window.Neighbourhood=Neighbourhood;
})();
