// Rosa em 3D: uma única superfície em espiral, cujas pétalas se abrem conforme uB vai de 0 a 1.
function iniciaRosa(tela){
  const g=tela.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!g)return null;
  const VS=`precision highp float;attribute vec2 a;uniform float uB,uG,uZ,uI,uA,uY;varying vec3 vN,vP;varying vec2 vU;
  vec3 S(float x,float t){float k=t/25.1327;float p=1.5708*exp(-k)*mix(.34,mix(1.26,.62,smoothstep(.6,2.7,k)),smoothstep(0.,1.,uB*1.5-(k/3.)*.5));
    float m=mod(3.6*t,6.28318);float q=1.-m/3.14159;float u=1.-q*q*q*q*.5+sin(15.*t)/150.;
    float y=2.*pow(x*x-x,2.)*sin(p);float r=u*(x*sin(p)+y*cos(p));float h=u*(x*cos(p)-y*sin(p));
    r+=.10*uB*pow(x,7.)*sin(p);h-=.10*uB*pow(x,7.);
    return vec3(r*cos(t),h,r*sin(t));}
  void main(){float x=a.x,t=a.y;vec3 P=S(x,t);float e=.004;vec3 n=normalize(cross(S(x+e,t)-S(x-e,t),S(x,t+e*2.)-S(x,t-e*2.))+vec3(1e-6));
    P.y-=.42;float c=cos(uG),s=sin(uG);mat3 Ry=mat3(c,0.,-s,0.,1.,0.,s,0.,c);float ci=cos(uI),si=sin(uI);mat3 Rx=mat3(1.,0.,0.,0.,ci,si,0.,-si,ci);
    P=Rx*(Ry*P);vN=Rx*(Ry*n);P.z-=uZ;vP=P;vU=vec2(x,t);float f=2.4;
    gl_Position=vec4(P.x*f/max(uA,.62)*min(1.,1.),P.y*f*(uA<.62?uA/.62:1.)+uY*-P.z,(P.z*-1.002-.02)*1.,-P.z);}`;
  const FS=`precision highp float;varying vec3 vN,vP;varying vec2 vU;
  void main(){vec3 n=normalize(vN),v=normalize(-vP);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.45,.85,.65)),l2=normalize(vec3(.8,.1,.5));
    float d=max(dot(n,l),0.),w=max(dot(n,l)*.6+.4,0.),rim=pow(1.-max(dot(n,v),0.),2.6);
    float ao=smoothstep(.12,.98,vU.x);ao=mix(.10,1.,ao*ao);
    vec3 c=mix(vec3(.30,.0,.035),vec3(.80,.045,.13),ao);c=mix(c,vec3(.93,.16,.25),smoothstep(.86,1.,vU.x)*.55);
    vec3 o=c*(w*.95+.10)*ao+c*max(dot(n,l2),0.)*.22*ao+vec3(1.,.42,.5)*rim*.30*ao;
    o+=vec3(1.,.8,.82)*pow(max(dot(n,normalize(l+v)),0.),26.)*.13*ao;
    gl_FragColor=vec4(pow(o,vec3(.88)),1.);}`;
  const faz=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(h));return h};
  const p=g.createProgram();g.attachShader(p,faz(g.VERTEX_SHADER,VS));g.attachShader(p,faz(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
  const NX=30,NT=1500,vs=new Float32Array((NX+1)*(NT+1)*2),ix=new Uint16Array(NX*NT*6);let k=0;
  for(let i=0;i<=NT;i++)for(let j=0;j<=NX;j++){vs[k++]=j/NX;vs[k++]=(4+20*i/NT)*Math.PI}
  k=0;for(let i=0;i<NT;i++)for(let j=0;j<NX;j++){const a=i*(NX+1)+j,b=a+NX+1;ix[k++]=a;ix[k++]=b;ix[k++]=a+1;ix[k++]=b;ix[k++]=b+1;ix[k++]=a+1}
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,vs,g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);
  const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  const U={};for(const n of['uB','uG','uZ','uI','uA','uY'])U[n]=g.getUniformLocation(p,n);
  g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,0);
  let aberta=0,alvo=0,zoom=0,ativa=true,t0=0,rodando=false,giro=0,ult=0;
  const mede=()=>{const d=Math.min(devicePixelRatio||1,2);tela.width=tela.clientWidth*d;tela.height=tela.clientHeight*d;g.viewport(0,0,tela.width,tela.height)};
  const pinta=t=>{const dt=Math.min(50,t-ult||16);ult=t;giro+=dt*.00013;aberta+=(alvo-aberta)*(1-Math.exp(-dt/1250));
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.uniform1f(U.uB,Math.min(1,aberta+zoom*.1));g.uniform1f(U.uG,giro+zoom*1.3);g.uniform1f(U.uZ,4.15-zoom*3.62+(tela.width>tela.height?1.35*(1-zoom):0));g.uniform1f(U.uI,.92+zoom*.62);g.uniform1f(U.uA,tela.width/tela.height);g.uniform1f(U.uY,.0);
    g.drawElements(g.TRIANGLES,ix.length,g.UNSIGNED_SHORT,0);
    if(ativa&&!document.hidden)requestAnimationFrame(pinta);else rodando=false};
  const vai=()=>{if(!rodando&&ativa){rodando=true;ult=0;requestAnimationFrame(pinta)}};
  addEventListener('resize',()=>{mede();vai()});document.addEventListener('visibilitychange',vai);mede();vai();
  return{abre(ja){alvo=1;if(ja)aberta=1;vai()},fecha(){alvo=0;aberta=0;vai()},cena(on,z){zoom=z;if(on!==ativa){ativa=on;vai()}}};
}
