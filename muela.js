// Muela 3D en tiempo real (WebGL, distancias con signo). Sin librerias ni imagenes.
(() => {
  const FRAG = `precision highp float;
uniform vec2 res; uniform float ang, incl, cut, tartar, crack, cap, brace, baby, le, ld, lp, blanco, barrido, fuera, calza, arco, trio, espejo;
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cono(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ab=b-a;float t=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.);return length(p-a-ab*t)-mix(r1,r2,t);}
float diente(vec3 p){
  vec3 c=p-vec3(0.,.36,0.); c.xz/=mix(.8,1.05,smoothstep(-.45,.3,c.y));
  float d=rbox(c,vec3(.64,.42,.55),.34)*.8;
  vec3 m=vec3(abs(p.x),p.y,abs(p.z));
  d=smin(d,length((m-vec3(.33,.66,.27))*vec3(1.,1.15,1.))-.29,.13);
  float surco=min(cono(p,vec3(-.55,1.0,.02),vec3(.55,1.0,-.03),.05,.05),cono(p,vec3(.02,1.0,-.45),vec3(-.02,1.0,.45),.05,.05));
  d=-smin(-d,surco,.11);
  vec3 r=vec3(abs(p.x),p.y,p.z*1.3); r.x-=.1*r.y*r.y*smoothstep(0.,-1.2,p.y);
  float raiz=cono(r,vec3(.25,.05,0.),vec3(.43,-1.18,.04),.3,.055)*.8;
  return smin(d,raiz,.2);
}
float pulpa(vec3 p){
  float d=(length((p-vec3(0.,.24,0.))*vec3(1.,1.35,1.2))-.23)*.75;
  vec3 m=vec3(abs(p.x),p.y,p.z); m.x-=.1*m.y*m.y*smoothstep(0.,-1.2,p.y);
  d=smin(d,cono(m,vec3(.14,.26,0.),vec3(.22,.55,0.),.09,.03),.08);
  return smin(d,cono(m,vec3(.13,.2,0.),vec3(.4,-1.08,.02),.085,.018),.1);
}
float aparato3(vec3 p){
  vec3 q=p; q.x-=clamp(floor(q.x/.82+.5),-1.,1.)*.82;
  float b=rbox(q-vec3(0.,.24,.38),vec3(.12,.11,.07),.03);
  return min(b,cono(p,vec3(-1.3,.24,.43),vec3(1.3,.24,.43),.022,.022));
}
float corona(vec3 p){ vec3 q=p-vec3(0.,cap*.34,0.); return max(diente(q/1.045)*1.045,.34-q.y); }
float aparato(vec3 p){
  float b=rbox(p-vec3(0.,.36,.62),vec3(.15,.13,.07),.04);
  float a=cono(p,vec3(-.95,.36,.55),vec3(0.,.36,.69),.022,.022);
  a=min(a,cono(p,vec3(0.,.36,.69),vec3(.95,.36,.55),.022,.022));
  return min(b,a);
}
float encia(vec3 p){
  vec3 q=p-vec3(0.,-.18,0.);
  float a=clamp(atan(q.x,q.z),-1.76,1.76); vec3 c=vec3(sin(a),0.,cos(a))*1.12-vec3(0.,0.,.2);
  return (length((q-c)*vec3(1.,.82,1.))-.25)*.85;
}
float arcada(vec3 p,out int m){
  vec3 q=p+vec3(0.,0.,.2); float a=atan(q.x,q.z), paso=.34;
  float i=clamp(floor(a/paso+.5),-5.,5.), b=i*paso;
  vec3 t=vec3(cos(b)*q.x-sin(b)*q.z, q.y-.12, sin(b)*q.x+cos(b)*q.z-1.12);
  float k=abs(i)>2.?.27:.23;
  float d=diente(t/vec3(k,.25,.24))*.23; m=0;
  float g=encia(p); if(g<d){d=g;m=4;} return d*.8;
}
mat3 R;
vec3 local(vec3 p){ return R*p/mix(1.,.76,baby); }
float mapa(vec3 w, out int m){
  vec3 p=local(w); float k=mix(1.,.76,baby);
  if(arco>.5) return arcada(p,m);
  float d; m=0;
  if(trio>.5){ vec3 q=p; q.x-=clamp(floor(q.x/.82+.5),-1.,1.)*.82; d=diente(q/.62)*.62;
    float g=aparato3(p); if(g<d){d=g;m=3;} return d; }
  if(fuera>.5){ vec3 q=(p-vec3(0.,.42,0.))/.72; d=diente(q)*.72;
    float g=rbox(p-vec3(0.,-1.12,0.),vec3(.95,.3,.5),.26);
    vec3 h=vec3(abs(p.x),p.y,p.z); g=max(g,-cono(h,vec3(.16,-.7,0.),vec3(.27,-1.12,0.),.2,.07));
    if(g<d){d=g;m=4;} return d; }
  d=diente(p);
  if(espejo>.5){ float e=max(length(p-vec3(.95,.55,.55))-.42, abs(dot(p-vec3(.95,.55,.55),normalize(vec3(-.45,0.,.9))))-.035);
    float h=cono(p,vec3(1.22,.3,.5),vec3(1.62,-1.02,.33),.05,.085); e=min(e,h);
    vec3 nn=normalize(vec3(-.45,0.,.9)), w=p-vec3(.95,.55,.55); float z=dot(w,nn); e=min(e,length(vec2(length(w-nn*z)-.42,z))-.065); if(e<d){d=e;m=3;} }
  if(cap>.001){ d=max(d,p.y-.34-(1.-cap)*2.); float c=corona(p); if(c<d){d=c;m=1;} }
  if(cut>.001){ float z=p.z-mix(.95,0.,cut); if(z>d){d=z;m=2;} }
  if(brace>.001){ float a=aparato(p-vec3(0.,0.,(1.-brace)*.9)); if(a<d){d=a;m=3;} }
  return d*k;
}
float ruido(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}
float nsuave(vec3 p){vec3 f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(ruido(p),ruido(p+vec3(1,0,0)),f.x),mix(ruido(p+vec3(0,1,0)),ruido(p+vec3(1,1,0)),f.x),f.y),
             mix(mix(ruido(p+vec3(0,0,1)),ruido(p+vec3(1,0,1)),f.x),mix(ruido(p+vec3(0,1,1)),ruido(p+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-res)/min(res.x,res.y);
  float cy=cos(ang),sy=sin(ang),cx=cos(incl),sx=sin(incl);
  R=mat3(cy,0.,sy, 0.,1.,0., -sy,0.,cy)*mat3(1.,0.,0., 0.,cx,-sx, 0.,sx,cx);
  vec3 ro=vec3(0.,0.,6.), rd=normalize(vec3(uv*1.25,-4.6));
  float bb=dot(ro,rd), disc=bb*bb-dot(ro,ro)+2.9; if(disc<0.){gl_FragColor=vec4(0.);return;}
  float t=-bb-sqrt(disc), cerca=1e3; int m=0; bool hit=false;
  for(int i=0;i<72;i++){ vec3 p=ro+rd*t; float d=mapa(p,m); cerca=min(cerca,d/t);
    if(d<.0012){hit=true;break;} t+=d*.95; if(t>8.)break; }
  if(!hit){ float a=1.-smoothstep(0.,1.6/min(res.x,res.y),cerca); gl_FragColor=vec4(vec3(.23,.5,.72)*a*.6,a*.6); return; }
  vec3 p=ro+rd*t, q=local(p);
  vec3 n=vec3(0.); for(int i=0;i<4;i++){ vec3 e=.5773*(2.*vec3(float(((i+3)/2)-((i+3)/4)*2),float((i/2)-(i/4)*2),float(i-(i/2)*2))-1.); int j; n+=e*mapa(p+e*.0018,j); } n=normalize(n);
  vec3 base=mix(vec3(.74,.77,.79),vec3(.94,.96,.97),smoothstep(-.25,.35,q.y));
  float brillo=60., metal=0.;
  if(m==0){
    float sarro=smoothstep(.34,0.,abs(q.y+.02))*smoothstep(.42,.72,nsuave(q*9.))*tartar;
    base=mix(base,vec3(.55,.39,.16),clamp(sarro*1.5,0.,1.));
    float linea=abs(q.x-.12-.55*(q.y-.55)-.09*(nsuave(q*13.)-.5));
    float grieta=(1.-smoothstep(.008,.026,linea))*smoothstep(.05,.3,q.y)*step(0.,q.z)*crack;
    base=mix(base,vec3(.16,.07,.04),grieta);
    float lado=smoothstep(.02,-.02,q.x-barrido);
    base=mix(base,mix(base*vec3(1.,.86,.6),vec3(.99,1.,1.),lado),blanco);
    base+=vec3(.3,.7,1.)*(1.-smoothstep(0.,.02,abs(q.x-barrido)))*blanco;
  }
  if(m==4){ base=vec3(.72,.34,.36); brillo=24.; }
  if(m==0){ float r=length(q.xz); float c=smoothstep(.02,-.02,r-.36-.07*sin(atan(q.z,q.x)*4.))*step(.62,q.y)*calza;
    base=mix(base,vec3(.45,.78,.95),c); base=mix(base,vec3(.08,.2,.3),(1.-smoothstep(.006,.022,abs(r-.36-.07*sin(atan(q.z,q.x)*4.))))*step(.62,q.y)*calza); }
  if(m==1){ base=vec3(.93,.76,.44); metal=1.; brillo=40.; }
  if(m==3){ base=vec3(.72,.76,.80); metal=1.; brillo=90.; }
  float luzPulpa=0.; vec3 plano=vec3(0.);
  if(m==2){
    float dn=diente(q), pu=pulpa(q);
    base=vec3(.90,.73,.45)*(.93+.1*nsuave(q*26.));
    if(dn>-.14 && q.y>-.05) base=vec3(.97,.95,.90);
    if(dn>-.022) base=vec3(.99,.97,.93);
    if(pu<0.){ base=vec3(.78,.22,.17); luzPulpa=1.; }
    base=mix(base,vec3(.55,.3,.2),1.-smoothstep(0.,.018,abs(pu))); brillo=14.;
    float foco=max(le,max(ld,lp));
    float mio=pu<0.?lp:((dn>-.022||(dn>-.14&&q.y>-.05))?le:ld);
    base*=1.-.72*foco*(1.-mio); luzPulpa*=1.-foco*(1.-lp);
    plano=base*(1.02+.1*foco*mio);
  }
  float ao=0.; for(int i=1;i<=3;i++){int j; float h=.09*float(i); ao+=(h-mapa(p+n*h,j))/float(i);} ao=clamp(1.-.55*ao,.5,1.);
  vec3 l1=normalize(vec3(-.6,.75,.6)), l2=normalize(vec3(.9,.25,-.45)), v=-rd;
  float dif=clamp((dot(n,l1)+.25)/1.25,0.,1.);
  float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
  vec3 col=base*(vec3(.11,.15,.21)*ao+vec3(.97,.98,1.)*dif*.86*mix(.6,1.,ao));
  col+=base*vec3(.22,.62,.92)*pow(clamp(dot(n,l2),0.,1.),1.5)*.75;
  col+=vec3(1.,.97,.92)*pow(clamp(dot(reflect(-l1,n),v),0.,1.),brillo)*(.35+metal*.5);
  col+=vec3(.45,.76,.95)*fres*.45*ao;
  if(metal>0.) col+=base*pow(clamp(reflect(-v,n).y,0.,1.),2.)*.4;
  col+=vec3(.3,.04,.02)*luzPulpa;
  col=col/(1.+col*.18)*1.08;
  if(m==2) col=mix(col,plano,.7);
  gl_FragColor=vec4(pow(col,vec3(.92)),1.);
}`;

  const MODOS = { sano: {}, pulpa: { cut: 1 }, grieta: { crack: 1 }, sarro: { tartar: 1 }, corona: { cap: 1 }, aparato: { brace: 1 }, nino: { baby: 1 }, blanco: { blanco: 1 }, fuera: { fuera: 1 }, calza: { calza: 1 }, arco: { arco: 1 }, trio: { trio: 1 }, espejo: { espejo: 1 },
    esmalte: { cut: 1, le: 1 }, dentina: { cut: 1, ld: 1 }, nervio: { cut: 1, lp: 1 } };
  const KEYS = ['cut', 'tartar', 'crack', 'cap', 'brace', 'baby', 'le', 'ld', 'lp', 'blanco', 'fuera', 'calza', 'arco', 'trio', 'espejo'];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const iniciar = cv => {
    const foto = cv.dataset.foto !== undefined;
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: foto });
    if (!gl) return cv.parentElement.classList.add('sin3d');
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    const listo = () => {
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return cv.parentElement.classList.add('sin3d'); }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['res', 'ang', 'incl', 'barrido', ...KEYS].map(n => [n, gl.getUniformLocation(pr, n)]));
    const est = Object.fromEntries(KEYS.map(k => [k, 0]));
    let visible = false, raf = 0, giro = 0, arrastre = null, prev = 0, t = 0, escala = 1, lento = 16, px = 0, py = 0;

    const dibujar = now => {
      raf = 0;
      // resolucion adaptable: si el equipo no da abasto, se dibuja mas pequeno
      if (prev && now - prev < 250) lento += (now - prev - lento) * .1;
      if (lento > 44 && escala > .55) { escala -= .1; lento = 34; } else if (lento < 36 && escala < 1) escala += .05;
      const dt = Math.min((now - prev) / 1000 || .016, .05); prev = now; if (!quieto) t += dt;
      const meta = MODOS[cv.dataset.modo] || {};
      if (foto) KEYS.forEach(k => est[k] = meta[k] || 0);
      let mueve = false;
      KEYS.forEach(k => { const d = (meta[k] || 0) - est[k]; if (Math.abs(d) > .002) { est[k] += d * (quieto ? 1 : 1 - Math.exp(-dt * 5)); mueve = true; } else est[k] = meta[k] || 0; });
      const dpr = Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.4 : 1.6) * escala;
      const w = foto ? 720 : Math.round(cv.clientWidth * dpr), h = foto ? 720 : Math.round(cv.clientHeight * dpr);
      if (w !== cv.width || h !== cv.height) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      if (!arrastre) giro *= Math.exp(-dt * .8);
      // con la muela cortada o con aparato se mira de frente
      const frente = Math.max(est.cut, est.brace, est.blanco);
      gl.uniform2f(U.res, w, h);
      gl.uniform1f(U.ang, (.55 + Math.sin(t * .45) * .5) * (1 - frente) + Math.sin(t * .6) * .22 * frente + giro + px * .35);
      gl.uniform1f(U.incl, .2 - .1 * frente + py * .12 + est.fuera * .5);
      gl.uniform1f(U.barrido, Math.sin(t * 1.1) * .6);
      cv.style.translate = `0 ${est.fuera * (-14 - Math.sin(t * 2) * 10)}px`;
      KEYS.forEach(k => gl.uniform1f(U[k], est[k]));
      if (foto) {
        const vista = { arco: [0, .85], trio: [.12, .08], pulpa: [0, .08], calza: [.5, .75], blanco: [.05, .12], aparato: [.1, .1], espejo: [-.2, .2], corona: [.5, .22], fuera: [.5, .2], nino: [.3, .12], fuera: [.42, .14] }[cv.dataset.modo] || [.55, .2];
        gl.uniform1f(U.ang, vista[0]); gl.uniform1f(U.incl, vista[1]); gl.uniform1f(U.barrido, .02);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (foto) return cv.dispatchEvent(new Event('foto'));
      cv.classList.add('listo');
      if (visible && (!quieto || mueve)) pedir();
    };
    const pedir = () => { if (!raf) raf = foto ? setTimeout(() => dibujar(performance.now())) : requestAnimationFrame(dibujar); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pedir(); }).observe(cv);
    new MutationObserver(pedir).observe(cv, { attributes: true, attributeFilter: ['data-modo'] });
    addEventListener('resize', pedir);
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !quieto) { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; } }, { passive: true });
    cv.addEventListener('pointerdown', e => { arrastre = { x: e.clientX, g: giro }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (arrastre) { giro = arrastre.g + (e.clientX - arrastre.x) / 110; pedir(); } });
    cv.addEventListener('pointerup', () => arrastre = null);
    cv.addEventListener('pointercancel', () => arrastre = null);
    pedir();
    };
    const esperar = () => par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR) ? setTimeout(esperar, 60) : listo();
    esperar();
  };
  window.muela = iniciar;
  const cerca = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cerca.unobserve(e.target); iniciar(e.target); } }), { rootMargin: '300px' });
  document.querySelectorAll('[data-muela]:not([data-foto])').forEach(cv => cerca.observe(cv));
})();
