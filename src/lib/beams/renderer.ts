/**
 * A small WebGL2 renderer for one thing: beams in front of a painted wall. There are ten,
 * and in the hero a building's worth of blocks and thin wires as well.
 *
 * Shadows are not shadow maps. Each pixel asks how close its ray to the light passes to
 * every beam, which gives exact shadows that soften with distance. On the wall that light
 * is soft, so it is worked out at 180 lines and enlarged; paint, grain and the edge
 * between two colours are drawn at full resolution.
 *
 * The beams are polished terrazzo: chips in the site's own colours, cut through the stone so
 * they carry on around every corner. The polish is one traced ray per pixel. It meets the
 * other beams, the wall with its real shadows, or the lamps of a studio behind the viewer.
 */
import { rooms } from '@/config/rooms';
import { breathe, linear, rotate, type Quat, type Vec3 } from './math';

/** Eye distance, half the height seen at z = 0, and where the wall stands. */
export const EYE = 17;
export const HALF = 3.4;
const WALL = -5.2;
/** Most beams that can cast a shadow, and most that can be drawn. */
const CASTERS = 72;
const DRAWN = 420;

export interface Beam {
  p: Vec3;
  q: Quat;
  length: number;
  w: number;
  c1: number;
  c2: number;
  color: Vec3;
}

export interface View {
  light: Vec3;
  /** Wall colour above and below `edge` (0 to 1 from the bottom of the canvas). */
  above: Vec3;
  below: Vec3;
  edge: number;
  center: [number, number];
  eye: [number, number];
  /** 0 to 1: how dark shadows on the wall are. */
  shadow: number;
  /** 0 to 1: beams stand side by side as one solid body, so their shadows join without a seam. */
  solid: number;
}

/** What stands around the ten beams in the hero. */
export interface Extra {
  blocks: Beam[];
  /** What shades instead of the single blocks: rows that stand together count as one beam. */
  bodies: Beam[];
  /** Per beam, then per block: which body it belongs to, so it doesn't shade itself. */
  part: number[];
  /** Drawn, but too thin to shade anything. */
  wires: Beam[];
  /** The wires' soft shadow on the wall. Not drawn. */
  lines: Beam[];
}

export interface Renderer {
  draw(beams: Beam[], view: View, extra?: Extra): void;
  /** Waits until the graphics chip has drawn everything, so a frame can be timed. */
  finish(): void;
}

const COMMON = `#version 300 es
precision highp float;
uniform vec4 A[${CASTERS}];uniform vec3 B[${CASTERS}];uniform int uCount,uBodies;uniform vec3 uLight,uAbove,uBelow;uniform float uEdge,uShadow,uSolid;uniform vec2 uRes,uCenter;
vec3 room(){return gl_FragCoord.y<uEdge?uBelow:uAbove;}
/* Light left at p when looking along l. k: how fast shadows soften. many: overlapping shadows add up.
   whole: neighbours touch, and the parts of the light they hide are summed. */
float lit(vec3 p,vec3 l,float k,int self,float many,float whole){
  float o=1.;int n=many>.5?uBodies:uCount;
  for(int i=0;i<n;i++){
    if(i==self)continue;
    vec3 a=A[i].xyz,ab=B[i]-a;float len=length(ab);if(len<.02)continue;
    vec3 u=ab/len,w=p-a;float b=dot(u,l),den=1.-b*b;if(den<.004)continue;
    float d1=dot(w,l),e=dot(w,u),t=(b*e-d1)/den,s=(e-b*d1)/den;if(t<.02)continue;
    float d=length(w+t*l-s*u),hw=A[i].w*(1.+.055*whole),pen=k*t+.012;
    if(d>hw+pen||abs(s-len*.5)>len*.55+pen*8.)continue;
    float c=1.-smoothstep(hw-pen,hw+pen,d);
    c*=1.-smoothstep(-pen,pen,(abs(s-len*.5)-len*.5*(1.+.055*whole))*sqrt(den));
    c*=smoothstep(.02,.22,t)*min(1.,4.*hw/pen);
    o=mix(mix(min(o,1.-c),o*(1.-c),many),max(o-c,0.),whole);
  }
  return o;
}
vec3 encode(vec3 c){
  c=c/(1.+max(max(c.r,c.g),c.b)*.06);
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
  return c+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/160.;
}
float pool(vec3 p){return mix(.62,1.12,smoothstep(10.5,.5,length((p.xy-uCenter)*vec2(.72,1.))));}
`;

const SEEN = `uniform vec3 uEye;uniform float uHalfW;out vec3 p;out vec3 n;flat out vec4 k;
void see(){
  float D=${EYE.toFixed(1)},w=D-p.z;
  gl_Position=vec4(((p.x-uEye.x)*D+uEye.x*w)/uHalfW,((p.y-uEye.y)*D+uEye.y*w)/${HALF.toFixed(2)},(42.*w-160.)/38.,w);
}`;

const WALL_VERTEX = `#version 300 es
layout(location=0)in vec3 P;layout(location=1)in vec3 N;
${SEEN}
void main(){p=P;n=N;k=vec4(0.);see();}`;

/* `stone` is how thick the beam looks from the front, and which piece it is cut from.
   One beam: E and F say where a corner is on the bar, the rest places the bar (see mesh below). */
const BEAM_VERTEX = `#version 300 es
layout(location=0)in vec3 E;layout(location=1)in vec4 F;
layout(location=2)in vec3 P;layout(location=3)in vec4 Q;layout(location=4)in vec4 S;layout(location=5)in vec4 K;
layout(location=6)in float Z;flat out vec2 stone;out vec3 inside;
${SEEN}
vec3 turned(vec3 v){return v+2.*cross(Q.xyz,cross(Q.xyz,v)+Q.w*v);}
void main(){
  float h=S.y*.5,r=K.w<0.?0.:min(.045,h*.22),cut=E.x<0.?S.z:S.w;
  vec2 yz=F.xy*(h-r)+F.zw*r*E.z;
  vec3 at=vec3(E.x*(S.x*.5-r+r*E.y)+yz.x*cut,yz),N=vec3(E.x*E.y,F.zw*E.z);
  N.y-=N.x*cut;
  stone=vec2(h*${EYE.toFixed(1)}/(${EYE.toFixed(1)}-P.z),Z);inside=at;
  p=P+turned(at);n=turned(normalize(N));k=K;see();
}`;

const LIGHT = `${COMMON}in vec3 p;in vec3 n;flat in vec4 k;out vec4 o;
void main(){
  float key=max(dot(normalize(n),uLight),0.)*mix(1.,lit(p,uLight,.062,-1,0.,uSolid),uShadow)*pool(p);
  float ao=mix(1.,lit(p,normalize(vec3(uLight.x*.2,.42,1.)),.42,-1,1.,0.),uShadow);
  o=vec4(sqrt(key*.7),ao,0.,1.);
}`;

const WALLS = `${COMMON}in vec3 p;in vec3 n;flat in vec4 k;uniform sampler2D uTex,uGrain;out vec4 o;
void main(){
  vec2 q=p.xy+vec2(0.,p.z*.8);
  float g=texture(uGrain,q*.17).r*.55+texture(uGrain,q.yx*.43+.37).r*.45;
  vec2 l=texture(uTex,gl_FragCoord.xy/uRes).rg;float key=l.x*l.x/.7;
  vec3 al=room()*(1.+(g-.5)*.055);
  o=vec4(encode(al*(key*1.02*vec3(1.05,1.,.93)+(.2*l.y+.09)*vec3(.92,.97,1.1))),1.);
}`;

/** A colour from the page as the shader wants it. */
const glsl = (hex: string): string => `vec3(${linear(hex).map((v) => v.toFixed(3)).join()})`;

/* What the polish reflects. */
const REFLECTIONS = `
uniform vec3 uEye;uniform float uHalfW;uniform sampler2D uTex,uBoxes;
const vec3 SUN=vec3(1.05,1.,.93);
vec3 turn(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
float band(float x,float at,float half_,float e){return smoothstep(half_+e,half_-e,abs(x-at));}
/* Behind the viewer: slanted lamps that slide over the beams as the viewpoint moves. */
vec3 studio(vec3 a,vec3 d,float blur){
  float tz=d.z>.001?(13.-a.z)/d.z:1e4,tx=(15.-sign(d.x)*a.x)/max(abs(d.x),.001),ty=(d.y>0.?10.-a.y:8.+a.y)/max(abs(d.y),.001);
  float t=min(tz,min(tx,ty)),e=.16+blur*9.,lamp;vec3 q=a+d*t;
  if(t==tz){
    float u=q.x*.86-(uLight.x<0.?-.5:.5)*q.y;
    lamp=.8*band(u,-11.,1.6,e)+band(u,-5.2,1.9,e)+.55*band(u,-1.9,.35,e)+band(u,3.4,1.2,e)+.5*band(u,6.6,.3,e)+.8*band(u,9.4,1.7,e);
    lamp*=.6+.4*smoothstep(-7.,7.,q.y);
  }else if(t==tx)lamp=.8*band(mod(q.z+q.y*.35,5.2),2.6,1.3,e);
  else lamp=(d.y>0.?1.:.2)*band(mod(q.x*.8+q.z*.6,3.4),1.7,.85,e);
  return room()*mix(.12,.8,smoothstep(-.6,.7,d.y))+SUN*2.6*lamp;
}
/* The wall and the floor, with the light and shadows already worked out for the screen. */
vec3 backdrop(vec3 a,vec3 d,float blur){
  vec3 far=studio(a,d,blur);
  float t=1e4;if(d.z<-.001)t=(${WALL.toFixed(1)}-a.z)/d.z;if(d.y<-.001)t=min(t,(-4.15-a.y)/d.y);
  vec3 q=a+d*t;float w=${EYE.toFixed(1)}-q.z;if(t>60.||w<1.)return far;
  vec2 v=.5+.5*vec2(((q.x-uEye.x)*${EYE.toFixed(1)}+uEye.x*w)/uHalfW,((q.y-uEye.y)*${EYE.toFixed(1)}+uEye.y*w)/${HALF.toFixed(2)})/w;
  vec2 m=smoothstep(vec2(-.12),vec2(.02),v)*smoothstep(vec2(1.12),vec2(.98),v),l=texture(uTex,clamp(v,.005,.995)).rg;
  float seen=m.x*m.y,key=mix(.55*pool(q),l.x*l.x/.7,seen),ao=mix(.8,l.y,seen);
  vec3 c=(max(v.y,.002)*uRes.y<uEdge?uBelow:uAbove)*(key*1.02*SUN+(.2*ao+.09)*vec3(.92,.97,1.1));
  return mix(c,far,max(smoothstep(14.,60.,t),smoothstep(1.,8.,q.z)));
}
/* One ray: the nearest beam it meets, or what lies behind them all. */
vec3 trace(vec3 a,vec3 d,int self,float blur){
  float best=1e4,cover=0.;int which=-1;vec3 N;
  for(int i=0;i<uBodies;i++){
    if(i==self)continue;
    vec3 ab=B[i]-A[i].xyz,o=a-A[i].xyz-ab*.5;float hw=A[i].w,far=dot(ab,ab)*.25+2.*hw*hw,b=dot(o,d);
    if(dot(o,o)-b*b>far||(b>0.&&b*b>far))continue;
    vec4 q=texelFetch(uBoxes,ivec2(i,0),0),back=vec4(-q.xyz,q.w);
    vec3 go=turn(back,d)+1e-5,c=-turn(back,o)/go,h=vec3(length(ab)*.5,hw,hw)/abs(go),t1=c-h,t2=c+h;
    float near=max(max(t1.x,t1.y),t1.z),end=min(min(t2.x,t2.y),t2.z);
    if(near<.001||near>end||near>best)continue;
    best=near;which=i;cover=smoothstep(0.,blur*near+.012,end-near);
    N=turn(q,-sign(go)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz));
  }
  vec3 back=backdrop(a,d,blur);
  if(which<0)return back;
  vec3 c=texelFetch(uBoxes,ivec2(which,1),0).rgb;
  c*=max(dot(N,uLight),0.)*.86*pool(a+d*best)*SUN+.15*(.65+.35*N.y)+room()*(.14+.6*(.5-.5*N.z));
  return mix(back,c,cover);
}`;

const BEAMS = `${COMMON}${REFLECTIONS}
in vec3 p;in vec3 n;flat in vec4 k;flat in vec2 stone;in vec3 inside;out vec4 o;
/* Three random numbers for a cell. Whole numbers, so every graphics chip agrees on them. */
vec3 random(vec3 cell){
  uvec3 v=uvec3(ivec3(cell)+4096)*1664525u+1013904223u;
  v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;
  return vec3(v>>8u)/16777216.;
}
/* Terrazzo: the cells of a 3D pattern, a little apart from each other, some of them left out. */
vec3 terrazzo(vec3 base,vec3 q,float px){
  vec3 g=floor(q),pick;float d1=9.,d2=9.;
  for(int i=0;i<27;i++){
    vec3 cell=g+vec3(i%3,(i/3)%3,i/9)-1.,r=random(cell),w=cell+.08+.84*r-q;float d=dot(w,w);
    if(d<d1){d2=d1;d1=d;pick=cell;}else if(d<d2)d2=d;
  }
  vec3 r=random(pick+57.);float chip=smoothstep(.17-px,.2+px,sqrt(d2)-sqrt(d1))*step(.42,r.x),z=r.y;
  vec3 c=z<.24?${glsl(rooms.brick.flat)}:z<.44?${glsl(rooms.indigo.flat)}:z<.64?${glsl(rooms.sky.flat)}:z<.86?${glsl(rooms.indigo.accent)}:${glsl('#5a5248')};
  /* The coloured beam has bone chips, and a few in a darker shade of its own. */
  float top=max(max(base.r,base.g),base.b),own=smoothstep(.3,.6,(top-min(min(base.r,base.g),base.b))/top);
  c=mix(c,z<.68?${glsl(rooms.brick.beam)}:base*.4,own);
  return mix(base,c,chip);
}
void main(){
  vec3 N=normalize(n);int self=int(floor(k.w+.5));float nl=max(dot(N,uLight),0.),sh=nl>.001?lit(p,uLight,.05,self,0.,0.):0.;
  /* A full shadow across a thin bar looks like dirt on it. */
  sh=mix(1.,sh,uShadow*(.3+.7*smoothstep(.03,.07,stone.x)));
  vec3 V=normalize(vec3(uEye.xy,${EYE.toFixed(1)})-p),H=normalize(uLight+V),R=room();float back=.5-.5*N.z,nv=max(dot(N,V),0.),nh=max(dot(N,H),0.);
  /* Thin bars have smaller chips. Lines and wires are plain. */
  float body=step(-.5,k.w),size=clamp(max(min(stone.x*2.1,.1),stone.x*.6),.04,.19),chips=smoothstep(.018,.022,stone.x)*body,polish=smoothstep(.018,.05,stone.x)*body;
  vec3 q=(inside+stone.y*7.31)/size,c=k.rgb;float px=length(fwidth(q))*.6,curve=min(length(fwidth(N))*.9,.5);
  if(chips>0.)c=mix(c,terrazzo(c,q,px),chips);
  c*=nl*sh*1.02*pool(p)*SUN+.17*(.65+.35*N.y)+R*(.16+.75*back);
  if(polish>0.){
    float f=.065+.75*pow(1.-nv,5.);
    c=mix(c,c*(1.-f)+trace(p+N*.004,reflect(-V,N),self,.05+curve)*f*1.15+SUN*sh*pow(nh,160.)*.5,polish);
  }
  c+=(pow(nh,50.)*.06*sh+R*pow(1.-nv,4.)*.3)*(1.-polish);
  o=vec4(encode(c),1.);
}`;

const UNIFORMS = ['A', 'B', 'uCount', 'uBodies', 'uLight', 'uAbove', 'uBelow', 'uEdge', 'uShadow', 'uSolid', 'uRes', 'uCenter', 'uEye', 'uHalfW', 'uTex', 'uGrain', 'uBoxes'] as const;
type Uniforms = Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
interface Program {
  program: WebGLProgram;
  shaders: WebGLShader[];
  u: Uniforms;
}

/** Tiled value noise: the wall's plaster grain. */
async function grain(size: number): Promise<Uint8Array<ArrayBuffer>> {
  const sum = new Float32Array(size * size);
  for (const [cells, amount] of [[8, 0.34], [24, 0.26], [64, 0.2], [256, 0.2]] as const) {
    await breathe();
    const random = Float32Array.from({ length: cells * cells }, Math.random);
    const at = (i: number, j: number) => random[(j % cells) * cells + (i % cells)] ?? 0;
    const ease = (t: number) => t * t * (3 - 2 * t);
    for (let y = 0; y < size; y++) {
      const v = (y / size) * cells;
      const j = v | 0;
      const h = ease(v - j);
      for (let x = 0; x < size; x++) {
        const u = (x / size) * cells;
        const i = u | 0;
        const f = ease(u - i);
        sum[y * size + x]! += amount * ((at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - h) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * h);
      }
    }
  }
  return Uint8Array.from(sum, (v) => v * 255);
}

/**
 * Resolves to null where 3D would be missing or drawn by the processor: the page then keeps
 * its flat figures. Shaders compile in the background so the page never freezes.
 */
export async function createRenderer(canvas: HTMLCanvasElement): Promise<Renderer | null> {
  const g = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!g) return null;
  const plaster = await grain(256);
  await breathe();

  const build = (vertex: string, fragment: string): Program => {
    const program = g.createProgram();
    const shaders = ([[g.VERTEX_SHADER, vertex], [g.FRAGMENT_SHADER, fragment]] as const).map(([type, source]) => {
      const shader = g.createShader(type) as WebGLShader;
      g.shaderSource(shader, source);
      g.compileShader(shader);
      g.attachShader(program, shader);
      return shader;
    });
    g.linkProgram(program);
    return { program, shaders, u: {} as Uniforms };
  };
  const walls = build(WALL_VERTEX, WALLS);
  await breathe();
  const beamsP = build(BEAM_VERTEX, BEAMS);
  await breathe();
  const lightP = build(WALL_VERTEX, LIGHT);
  await breathe();
  const programs = [walls, beamsP, lightP];
  // Asking about a program makes the page wait for the graphics process, so ask only once a
  // fence says it has got past the compiling.
  const fence = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0);
  g.flush();
  const until = performance.now() + 8000;
  while (fence && !g.isContextLost() && g.getSyncParameter(fence, g.SYNC_STATUS) !== g.SIGNALED && performance.now() < until) {
    await new Promise((done) => setTimeout(done, 25));
  }
  const parallel = g.getExtension('KHR_parallel_shader_compile');
  if (parallel) {
    while (!programs.every((p) => g.isContextLost() || g.getProgramParameter(p.program, parallel.COMPLETION_STATUS_KHR))) {
      await new Promise((done) => setTimeout(done, 25));
    }
  }
  if (g.isContextLost()) return null;
  for (const p of programs) {
    if (!g.getProgramParameter(p.program, g.LINK_STATUS)) {
      console.warn('3D is off:', g.getProgramInfoLog(p.program), ...p.shaders.map((s) => g.getShaderInfoLog(s)));
      return null;
    }
    for (const name of UNIFORMS) p.u[name] = g.getUniformLocation(p.program, name);
    await breathe();
  }

  /* The wall's light, small, and the grain. */
  const float = g.getExtension('EXT_color_buffer_float') ?? g.getExtension('EXT_color_buffer_half_float');
  const lightTex = g.createTexture();
  const frame = g.createFramebuffer();
  let [tw, th] = [0, 0];
  const resizeLight = (w: number, h: number) => {
    if (w === tw && h === th) return;
    [tw, th] = [w, h];
    g.bindTexture(g.TEXTURE_2D, lightTex);
    if (float) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null);
    else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.bindFramebuffer(g.FRAMEBUFFER, frame);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, lightTex, 0);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
  };
  g.activeTexture(g.TEXTURE1);
  g.bindTexture(g.TEXTURE_2D, g.createTexture());
  g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
  g.texImage2D(g.TEXTURE_2D, 0, g.R8, 256, 256, 0, g.RED, g.UNSIGNED_BYTE, plaster);
  g.generateMipmap(g.TEXTURE_2D);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
  /* Every caster's turn and colour, for the rays: a texture, since phones have little room for uniforms. */
  const boxes = new Float32Array(CASTERS * 8);
  g.activeTexture(g.TEXTURE2);
  g.bindTexture(g.TEXTURE_2D, g.createTexture());
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, CASTERS, 2, 0, g.RGBA, g.FLOAT, null);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
  g.activeTexture(g.TEXTURE0);

  await breathe();

  /** A buffer of numbers laid out as attributes: [location, size] in order. */
  const attributes = (values: Float32Array<ArrayBuffer>, usage: number, layout: [number, number][], each = 0) => {
    const buffer = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buffer);
    g.bufferData(g.ARRAY_BUFFER, values, usage);
    const stride = layout.reduce((sum, [, size]) => sum + size * 4, 0);
    let offset = 0;
    for (const [location, size] of layout) {
      g.enableVertexAttribArray(location);
      g.vertexAttribPointer(location, size, g.FLOAT, false, stride, offset);
      g.vertexAttribDivisor(location, each);
      offset += size * 4;
    }
    return buffer;
  };
  const elements = (indices: number[]): number => {
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), g.STATIC_DRAW);
    return indices.length;
  };

  /* A wall that curves into the floor. */
  const profile: [number, number, number, number][] = [[13, WALL, 0, 1]];
  const [floor, bend] = [-4.15, 3];
  for (let i = 0; i <= 20; i++) {
    const a = ((i / 20) * Math.PI) / 2;
    profile.push([floor + bend - Math.sin(a) * bend, WALL + bend - Math.cos(a) * bend, Math.sin(a), Math.cos(a)]);
  }
  profile.push([floor, 9, 1, 0]);
  const wallIndices: number[] = [];
  const wallVertices = profile.flatMap(([y, z, ny, nz], i) => {
    if (i) wallIndices.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    return [-26, 26].flatMap((x) => [x, y, z, 0, ny, nz]);
  });
  const wall = g.createVertexArray();
  g.bindVertexArray(wall);
  attributes(new Float32Array(wallVertices), g.STATIC_DRAW, [[0, 3], [1, 3]]);
  const wallCount = elements(wallIndices);

  /* One beam: a square bar with slightly rounded edges and ends, placed by its shader. */
  const RIM = 16;
  const rim: [number, number, number, number][] = [];
  for (let c = 0; c < 4; c++) {
    const q = ((c + 0.5) * Math.PI) / 2;
    for (let j = 0; j < 4; j++) {
      const a = ((c + j / 3) * Math.PI) / 2;
      rim.push([Math.sign(Math.cos(q)), Math.sign(Math.sin(q)), Math.cos(a), Math.sin(a)]);
    }
  }
  const template: number[] = [];
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const a = (((side < 0 ? 3 - k : k) / 3) * Math.PI) / 2;
      for (const r of rim) template.push(side, Math.sin(a), Math.cos(a), ...r);
    }
  }
  const one: number[] = [];
  for (let r = 0; r < 7; r++) {
    for (let j = 0; j < RIM; j++) {
      const [a, b] = [r * RIM + j, r * RIM + ((j + 1) % RIM)];
      one.push(a, b, a + RIM, b, b + RIM, a + RIM);
    }
  }
  for (let j = 1; j < RIM - 1; j++) one.push(0, j + 1, j, 7 * RIM, 7 * RIM + j, 7 * RIM + j + 1);
  /* Per beam: place, turn, size and cuts, then colour and number, then its own piece of stone. */
  const EACH = 16;
  const data = new Float32Array(DRAWN * EACH);
  const shape = (corners: number[], triangles: number[]) => {
    const vao = g.createVertexArray();
    g.bindVertexArray(vao);
    attributes(new Float32Array(corners), g.STATIC_DRAW, [[0, 3], [1, 4]]);
    const count = elements(triangles);
    const placed = attributes(new Float32Array(DRAWN * EACH), g.DYNAMIC_DRAW, [[2, 3], [3, 4], [4, 4], [5, 4], [6, 1]], 1);
    g.bindVertexArray(null);
    return (from: number, to: number): void => {
      if (to <= from) return;
      g.bindVertexArray(vao);
      g.bindBuffer(g.ARRAY_BUFFER, placed);
      g.bufferSubData(g.ARRAY_BUFFER, 0, data, from * EACH, (to - from) * EACH);
      g.drawElementsInstanced(g.TRIANGLES, count, g.UNSIGNED_SHORT, 0, to - from);
    };
  };
  const drawBars = shape(template, one);
  /* A wire is thinner than a rounded edge would need: four flat sides and two ends. */
  const box: number[] = [];
  for (const [y, z] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) {
    for (const [side, across] of [[-1, 1], [1, 1], [1, -1], [-1, -1]] as const) box.push(side, 0, 1, y - z * across, z + y * across, y, z);
  }
  for (const side of [-1, 1]) for (const [y, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]] as const) box.push(side, 1, 0, y, z * -side, 0, 0);
  const drawWires = shape(box, Array.from({ length: 6 }, (_, k) => [0, 1, 2, 0, 2, 3].map((i) => i + k * 4)).flat());
  const from = new Float32Array(CASTERS * 4);
  const to = new Float32Array(CASTERS * 3);

  /** Fills the list of beams to draw. Returns how many are solid, and how many there are. */
  const place = (solid: Beam[], wires: Beam[], part?: number[]): [number, number] => {
    let n = 0;
    const add = ({ p, q, length, w, c1, c2, color }: Beam, index: number, stone = 0): void => {
      if (n < DRAWN && w > 0.001) data.set([...p, ...q, length, w, c1, c2, ...color, index, stone], n++ * EACH);
    };
    // Nearest first: what they hide is then never worked out.
    solid
      .map((beam, i) => ({ beam, index: part?.[i] ?? i, stone: i }))
      .sort((a, b) => b.beam.p[2] - a.beam.p[2])
      .forEach(({ beam, index, stone }) => add(beam, index, stone));
    const bars = n;
    wires.forEach((wire) => add(wire, -1));
    return [bars, n];
  };
  /** Fills the list of beams that cast shadows and are seen in reflections. */
  const cast = (beams: Beam[]): void => {
    beams.slice(0, CASTERS).forEach(({ p, q, length, w, color }, i) => {
      const [x, y, z] = rotate(q, [length / 2, 0, 0]);
      from.set([p[0] - x, p[1] - y, p[2] - z, w / 2], i * 4);
      to.set([p[0] + x, p[1] + y, p[2] + z], i * 3);
      boxes.set(q, i * 4);
      boxes.set(color, (CASTERS + i) * 4);
    });
    g.activeTexture(g.TEXTURE2);
    g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, CASTERS, 2, g.RGBA, g.FLOAT, boxes);
    g.activeTexture(g.TEXTURE0);
  };

  const pixel = new Uint8Array(4);
  return {
    finish() {
      g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, pixel);
    },
    draw(beams, view, extra) {
      const solid = extra ? [...beams, ...extra.blocks] : beams;
      const [solids, count] = place(solid, extra?.wires ?? [], extra?.part);
      const bodies = extra?.bodies ?? beams;
      const casting = extra ? [...bodies, ...extra.lines] : bodies;
      cast(casting);
      const use = ({ program, u }: Program, casters: number) => {
        g.useProgram(program);
        g.uniform4fv(u.A, from);
        g.uniform3fv(u.B, to);
        g.uniform1i(u.uCount, Math.min(CASTERS, casters));
        g.uniform1i(u.uBodies, bodies.length);
        g.uniform3fv(u.uLight, view.light);
        g.uniform3fv(u.uAbove, view.above);
        g.uniform3fv(u.uBelow, view.below);
        g.uniform1f(u.uEdge, view.edge * canvas.height);
        g.uniform1f(u.uShadow, view.shadow);
        g.uniform1f(u.uSolid, view.solid);
        g.uniform2f(u.uRes, canvas.width, canvas.height);
        g.uniform2f(u.uCenter, view.center[0], view.center[1]);
        g.uniform3f(u.uEye, view.eye[0], view.eye[1], EYE);
        g.uniform1f(u.uHalfW, (HALF * canvas.width) / canvas.height);
        g.uniform1i(u.uTex, 0);
        g.uniform1i(u.uGrain, 1);
        g.uniform1i(u.uBoxes, 2);
      };
      const lines = Math.min(180, canvas.height >> 1);
      resizeLight(Math.round((lines * canvas.width) / canvas.height), lines);

      g.bindFramebuffer(g.FRAMEBUFFER, frame);
      g.viewport(0, 0, tw, th);
      g.disable(g.DEPTH_TEST);
      use(lightP, casting.length);
      g.bindVertexArray(wall);
      g.drawElements(g.TRIANGLES, wallCount, g.UNSIGNED_SHORT, 0);

      g.bindFramebuffer(g.FRAMEBUFFER, null);
      g.viewport(0, 0, canvas.width, canvas.height);
      g.clear(g.DEPTH_BUFFER_BIT);
      g.enable(g.DEPTH_TEST);
      g.bindTexture(g.TEXTURE_2D, lightTex);
      use(beamsP, bodies.length);
      g.enable(g.CULL_FACE);
      drawBars(0, solids);
      drawWires(solids, count);
      g.disable(g.CULL_FACE);
      use(walls, 0);
      g.bindVertexArray(wall);
      g.drawElements(g.TRIANGLES, wallCount, g.UNSIGNED_SHORT, 0);
    },
  };
}
