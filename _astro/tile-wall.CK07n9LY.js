var e=`/_astro/terrazzo-green.DBMO8IY8.webp`,t=`/_astro/marble-white.YM4OIIhx.webp`,n={green:0,warm:1,travertine:2,black:3,white:4,onyx:5,glaze:6,comp:20,photo:40},r=1.15,i=.95,a=`#version 300 es
precision highp float;
layout(location=0) in vec3 aS; layout(location=1) in vec3 aN;
layout(location=2) in vec3 iPos; layout(location=3) in vec3 iHalf; layout(location=4) in vec4 iData; layout(location=5) in vec3 iFrom;
uniform bool uShadow, uBuild; uniform vec3 uEye, uRt, uUp, uFw, uL, uLu, uLv; uniform float uAspect, uRange, uFlip, uGap, uRoll, uLen, uStep; uniform vec2 uFrom, uShift; uniform vec3 uPtr;
out vec3 vP, vN, vLN, vLocal; out vec2 vRest; flat out vec4 vD; flat out float vTurn;
float ease(float t){ t = clamp(t, 0., 1.); return t*t*t*(t*(t*6. - 15.) + 10.); }
float outE(float t){ t = clamp(t, 0., 1.); return 1. - pow(1. - t, 4.); }
mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0, s, 0, 1, 0, -s, 0, c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1, 0, 0, 0, c, s, 0, -s, c); }
void main(){
  vec3 h = iHalf; float r = iData.w, turn = 0.; vec3 loc = aS*(h - r) + aN*r, n = aN, p;
  bool tile = iData.x < 0.;
  if (uBuild) {
    float e = outE((uStep - iData.y)*(iData.x == 14. ? 3. : 1.5)); float gone = iData.x == 14. ? ease((uStep - 4.75 - iData.z*.35)*3.) : 0.;
    float go = uStep - iData.y; if (iData.x == 12. || iData.x == 13.) e = step(.001, go);              // these two are spread in place: see the sweep below
    if (iData.x == 18.) { e = 1.; float k = clamp(go*1.15, 0., 1.); gone = 1. - step(.001, go)*(1. - smoothstep(.93, 1., k)); loc.xz *= mix(1., .45, k); }
    loc *= (1. - gone) * step(.001, e);
    mat3 R = rotX((1. - e)*(tile ? -.9 : 0.)) * rotY((1. - e)*(tile ? .7 : iData.x == 15. ? 0. : .25)); loc = R*loc; n = R*n;
    p = iPos + iFrom*(1. - e) + loc; if (iData.x == 18.) p.x += iFrom.x*ease((uStep - iData.y)*1.15);
    vRest = iPos.xy + aS.xy*(h.xy - r) + aN.xy*r;
  } else {
    float w = length((iPos.xy - uFrom) * vec2(1., .8)) / (uLen*.62) * ${r.toFixed(2)} + iData.z*.16;
    turn = ease((uFlip - w)/${i.toFixed(2)}) + ease((uFlip - uGap - w)/${i.toFixed(2)});
    if (!tile) turn = 0.;
    float air = abs(sin(3.14159265*turn)), near = uPtr.z * exp(-dot(iPos.xy - uPtr.xy, iPos.xy - uPtr.xy)*.22) * float(tile);
    mat3 F = rotY(3.14159265*turn + near*(iPos.x - uPtr.x)*.16) * rotX(air*.22*(iData.z - .5) - near*(iPos.y - uPtr.y)*.16);
    loc = F*loc; n = F*n; loc.z += air*.8 + near*.45 + iPos.z;
    // The sheet past uRoll is wound on a roll that grows with what is left of it.
    float s = iPos.x - uRoll, X = iPos.x, Z = 0., th = 0.;
    if (s > 0.) {
      float c = .075, left = max(0., uLen*.5 - uRoll), R0 = sqrt(.7 + 2.*c*left), rr = sqrt(max(.2, R0*R0 - 2.*c*s)); th = (R0 - rr)/c;
      X = uRoll + rr*sin(th); Z = R0 - rr*cos(th);
    }
    mat3 B = rotY(th); p = vec3(X, iPos.y, Z) + B*loc; n = B*n;
    vRest = iPos.xy + aS.xy*(h.xy - r) + aN.xy*r;
  }
  vP = p; vN = n; vLN = aN; vLocal = aS*(h - r) + aN*r; vD = iData; vTurn = turn;
  if (uShadow) { gl_Position = vec4(dot(p, uLu)/uRange, dot(p, uLv)/uRange, -dot(p, uL)/24., 1.); return; }
  vec3 q = p - uEye; float z = dot(q, uFw);
  gl_Position = vec4(dot(q, uRt)*1.8/uAspect + uShift.x*z, dot(q, uUp)*1.8 + uShift.y*z, z*1.0126 - 1.0063, z);
}`,o=`#version 300 es
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
in vec3 vP, vN, vLN, vLocal; in vec2 vRest; flat in vec4 vD; flat in float vTurn;
uniform bool uShadow, uBuild; uniform sampler2DArray uStone; uniform sampler2D uEnv, uPh0, uPh1; uniform sampler2DShadow uSm;
uniform vec3 uEye, uL, uLu, uLv; uniform vec3 uPs0, uPs1; uniform float uAspect, uRange, uA, uB, uC, uStep;
out vec4 o;
float h1(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6. - 15.) + 10.);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 env(vec3 d, float lod){
  vec3 c = lin(textureLod(uEnv, vec2(.78 + atan(d.x, d.z)/6.2831853, acos(clamp(d.y, -1., 1.))/3.14159265), lod).rgb); return c/(1.03 - min(c, 1.)); }
vec2 cover(vec2 s, vec3 z){ float b = z.x/z.y; vec2 k = uAspect > b ? vec2(1., b/uAspect) : vec2(uAspect/b, 1.), a = vec2(z.z, .5); return s*k + a*(1. - k); }

// Large inlaid shapes that run across the tiles. x: stone, y: distance to the nearest cut.
void shape(inout vec2 m, float d, float stone){ if (d < 0.) m = vec2(stone, -d); else m.y = min(m.y, d); }
vec2 comp(float k, vec2 p){
  vec2 m = vec2(1., 9.);
  p.x *= min(1., 1.6/max(uAspect, .9)*1.05);
  if (k < .5) { shape(m, length(p - vec2(2.4, .2)) - 3.7, 0.); shape(m, max(length(p - vec2(2.4, .2)) - 3.7, dot(p - vec2(2.4, .2), normalize(vec2(-.6, .8)))), 2.); shape(m, abs(p.x + 5.2) - .7, 3.); }
  else if (k < 1.5) { m.x = 2.; shape(m, length(p - vec2(-7.5, -5.)) - 8.4, 3.); shape(m, length(p - vec2(-7.5, -5.)) - 5., 1.); shape(m, length(p - vec2(5., 2.3)) - 1.7, 0.); }
  else if (k < 2.5) { m.x = 0.; shape(m, 3.6 - p.x, 4.); shape(m, max(length(p - vec2(3.6, 0.)) - 3.4, p.x - 3.6), 5.); shape(m, max(length(p - vec2(3.6, 0.)) - 3.4, 3.6 - p.x), 1.); }
  else { m.x = 4.; shape(m, p.y + 1.1 - 1.5*sin(p.x*.55 + .6), 0.); shape(m, p.y + 3.3 - 1.1*sin(p.x*.55 + .1), 1.); shape(m, length(p - vec2(-3.6, 2.6)) - 1.4, 2.); }
  return m;
}
// Photographed grain: brightness doubles as height, so light catches it.
float grain(vec2 p, float l){ return texture(uStone, vec3(p, l)).g; }
float comb(vec2 p){                                         // mortar pulled with a notched trowel: ridges that waver and tear a little
  float y = p.y*6.6 + noise(vec2(p.x*.55, floor(p.y*1.65)*9.))*.22 + noise(p*vec2(2.1, .7))*.12, r = abs(fract(y) - .5)*2.;
  return smoothstep(.28, .62, r + (noise(p*vec2(3., 11.)) - .5)*.3)*.85 + grain(p*.45, 4.)*.28;
}
float relief(float k, vec2 p, vec2 w){
  if (k < 9.5) return grain(p*.35, 2.)*.4;
  if (k < 10.5) return grain(p*.5, 1.)*2.2 + noise(p*vec2(46., 1.6))*.25;
  if (k < 11.5) { float s = abs(w.y); vec2 t = fract(w*13.); float tape = smoothstep(.2, .18, s)*step(min(t.x, t.y), .2); return grain(p*.4, 2.)*.5 + tape*.35 + smoothstep(.24, .1, s + noise(w*5.)*.06)*.3*grain(p*.5, 4.); }
  if (k < 12.5) return grain(p*1.1, 3.)*.3 + noise(w*vec2(.9, 1.7) + 3.)*3.5 + noise(w*vec2(3.1, 1.2))*1.1;
  return comb(w);
}
void main(){
  if (uBuild && (vD.x == 12. || vD.x == 13.)) {             // unrolled, or spread, from right to left
    float k = clamp((uStep - vD.y)*1.15, 0., 1.); k = k*k*k*(k*(k*6. - 15.) + 10.); float l = vD.x == 12. ? -2.05 : -1.3;
    float e = mix(4.1, l, k) + (vD.x == 13. ? (noise(vec2(vP.y*2.3, 4.)) - .5)*.5 + (noise(vec2(vP.y*13., 9.)) - .5)*.14 : 0.); if (vP.x < e) discard;
  }
  if (uShadow) return;
  vec3 n = normalize(vN), v = normalize(uEye - vP), alb = vec3(.5); float rough = .5, f0 = .04, wavy = 0., metal = 0.; bool photo = false;
  float kind = vD.x, seed = vD.z; vec2 rest = vRest, q = vLocal.xy;
  bool back = vLN.z < -.02;
  if (kind < 0. && !uBuild) {
    kind = back ? uB : vTurn < 1. ? uA : uC;
    if (back) { rest.x -= 2.*q.x; q.x = -q.x; }
  } else if (kind < 0.) kind = rest.y < 0. ? 5. : 0.;          // build: marble over a terrazzo base
  if (kind >= 39.5) {
    vec2 uv = vec2(rest.x/uAspect, rest.y)/${10 .toFixed(1)} + .5; photo = true;
    alb = kind < 40.5 ? texture(uPh0, cover(uv, uPs0)).rgb : texture(uPh1, cover(uv, uPs1)).rgb; rough = .06;
  } else if (kind < 5.5 || kind > 19.) {
    float line = 0.;
    if (kind > 19.) { vec2 m = comp(kind - 20., rest); kind = m.x; float a = fwidth(m.y)*.8 + .002; line = 1. - smoothstep(.035 - a, .035 + a, m.y); }
    vec2 uv = (q + vec2(h1(vec2(seed, 1.7)), h1(vec2(seed, 5.1)))*9.) * (kind > 1.5 ? .22 : .3); if (abs(vLN.z) < .5) uv += vLocal.z*.3;
    alb = lin(texture(uStone, vec3(uv, kind)).rgb) * (.93 + seed*.14); if (kind > 3.5 && kind < 4.5) alb = pow(alb, vec3(.62))*vec3(1.03, 1., .95);
    if (uBuild && kind < 1.) alb = pow(alb, vec3(.66))*vec3(.97, .95, .91);
    rough = kind < 1.5 ? .16 : kind < 2.5 ? .34 : .07; wavy = .05;
    alb = mix(alb, vec3(.78, .55, .27), line); metal = line; rough = mix(rough, .28, line);       // brass strip in the cut
  } else if (kind < 6.5) { alb = lin(vec3(.11, .36, .28)) * (.6 + seed*.75) * (.85 + .35*noise(q*2.3 + seed*50.)); rough = .03; wavy = 1.; }
  else if (kind < 13.5) {                                   // the raw materials of the wall
    vec3 ln = abs(vLN); bool lies = vD.w > .0195 && vLocal.x*vLocal.x > 0. && kind < 10.5 && seed > 2.; float sd = fract(seed);
    vec2 p = ln.z > .6 ? vLocal.xy : ln.x > .6 ? vLocal.zy : vLocal.xz; if (lies) p = ln.y > .6 ? vLocal.zx : vec2(ln.z > .6 ? vLocal.y : vLocal.z, vLocal.x); p += vec2(sd*7.3, sd*3.1);
    vec2 w = rest; float face = ln.z > .6 ? 1. : 0., e = .006, a = relief(kind, p, w), k = kind < 10.5 ? .009 : kind < 11.5 ? .012 : kind < 12.5 ? .016 : .075;
    vec2 g = vec2(relief(kind, p + vec2(e, 0), w + vec2(e, 0)*face) - a, relief(kind, p + vec2(0, e), w + vec2(0, e)*face) - a)/e*k;
    if (kind < 9.5) { alb = vec3(.50, .49, .47)*(.78 + .42*grain(p*.35, 2.))*(.93 + .14*noise(p*.9)); rough = .8; }   // plinth
    else if (kind < 10.5) {                                 // framing lumber, with knots
      vec2 c = floor(p*vec2(.9, .38)), f = (p - (c + .5 + .25*(vec2(h1(c), h1(c + 3.)) - .5))/vec2(.9, .38))*vec2(1., .62); float kn = h1(c + 8.) > .68 ? length(f) : 9., bend = .05*exp(-kn*kn*60.)*sign(f.x);
      vec3 t = lin(texture(uStone, vec3((p + vec2(bend, 0.))*.5, 1.)).rgb); t *= pow(t.g/.66, 2.4); float ring = noise(vec2((p.x + bend)*15. + noise(p*vec2(.8, .35))*5., p.y*.22)), fib = noise(vec2(p.x*70., p.y*2.2));
      alb = t*vec3(.80, .70, .56)*(.84 + .2*sd)*mix(vec3(1.), vec3(.80, .66, .50), smoothstep(.45, .85, ring)*.75)*(.90 + .16*fib); alb = mix(alb, vec3(.17, .09, .045)*(.8 + .5*sin(kn*210.)*.4), smoothstep(.062, .04, kn)); alb *= 1. - .3*smoothstep(.12, .05, kn); rough = .85;
    } else if (kind < 11.5) {                               // cement board: screws over the studs, mesh tape on the seam
      float t = grain(p*.4, 2.); alb = vec3(.43, .435, .42)*(.62 + .72*t)*(.94 + .12*noise(p*1.3)); rough = .93;
      float s = abs(w.y), smear = smoothstep(.27, .12, s + noise(w*5.)*.07)*face; vec2 m = fract(w*13.); alb = mix(alb, vec3(.60, .59, .56)*(.75 + .45*grain(p*.5, 4.)), smear*.8); alb = mix(alb, vec3(.80, .81, .78), smoothstep(.2, .18, s)*step(min(m.x, m.y), .2)*.5*face);
      vec2 q2 = vec2(mod(w.x + 3.6 + .925, 1.85) - .925, mod(w.y + .375, .75) - .375); float d = length(q2);
      if (face > .5 && d < .075) { float hd = smoothstep(.05, .046, d); alb = mix(alb*.55, vec3(.62, .63, .64), hd); metal = hd; rough = mix(.9, .34, hd); float an = h1(floor(w*1.3))*3.; vec2 c = mat2(cos(an), sin(an), -sin(an), cos(an))*q2; if (d < .027 && min(abs(c.x), abs(c.y)) < .007) { alb = vec3(.04); metal = 0.; } g += hd*q2*9.; }
    } else if (kind < 12.5) {                               // waterproofing sheet: fleece, printed cutting grid
      float t = grain(p*1.1, 3.); alb = lin(vec3(.86, .50, .27))*(.66 + .6*t); vec2 m = abs(fract(w/.6 + .5) - .5)*.6; float ln2 = smoothstep(.009, .005, min(m.x, m.y))*face; alb = mix(alb, alb*.62, ln2); rough = .72;
    } else { float t = grain(w*.45, 4.); alb = vec3(.57, .555, .52)*(.5 + .55*smoothstep(0., .9, a))*(.8 + .4*t); rough = .88; if (face < .5) g *= 0.; }
    vec3 nn = normalize(vN), tx = ln.z > .6 ? vec3(1, 0, 0) : ln.x > .6 ? vec3(0, 0, 1) : vec3(1, 0, 0), ty = ln.y > .6 ? vec3(0, 0, 1) : vec3(0, 1, 0); if (lies) { vec3 h = tx; tx = ty; ty = h; } if (kind > 12.6) g = clamp(g, -1.6, 1.6);
    n = normalize(nn - tx*g.x - ty*g.y);
  }
  else if (kind < 14.5) { alb = lin(vec3(.95, .80, .20)); rough = .35; }                                                                                                      // levelling clip
  else if (kind < 15.5) { alb = vec3(.56, .53, .48) * (.86 + .22*noise(rest*30.)); rough = .95; }     // grout
  else if (kind < 16.5) { alb = vec3(.86, .46, .30); metal = 1.; rough = .30 + .12*noise(q*vec2(9., 2.)); }   // copper
  else if (kind < 17.5) { alb = vec3(.80, .81, .82); metal = 1.; rough = .10; }                               // chrome
  else if (kind < 18.5) { alb = lin(vec3(.86, .50, .27))*(.7 + .3*noise(vLocal.xy*vec2(40., 3.))); rough = .75; }

  if (wavy > 0.) {                                          // glaze pulled by hand; stone polished, but never a perfect mirror
    float e = .02; vec2 k = q*vec2(1.7, 1.3) + seed*70.;
    float a = noise(k) + .25*noise(k*3.1), bx = noise(k + vec2(e, 0)) + .25*noise((k + vec2(e, 0))*3.1), by = noise(k + vec2(0, e)) + .25*noise((k + vec2(0, e))*3.1);
    vec3 tx = normalize(cross(vec3(0, 1, 0), n) + vec3(1e-4)), ty = cross(n, tx); n = normalize(n - (tx*(bx - a) + ty*(by - a))/e*.085*wavy);
  }
  // Soft shadow from the lamp.
  vec3 sp = vP + normalize(vN)*.03; vec3 sc = vec3(dot(sp, uLu)/uRange, dot(sp, uLv)/uRange, -dot(sp, uL)/24.)*.5 + .5; float sh = 0., rnd = h1(gl_FragCoord.xy)*6.283;
  for (int i = 0; i < 8; i++) { float a = rnd + float(i)*2.4, rr = sqrt((float(i) + .5)/8.)*.11/uRange; sh += texture(uSm, vec3(sc.xy + vec2(cos(a), sin(a))*rr, sc.z - .0012)); } sh /= 8.;
  float nl = max(dot(n, uL), 0.)*sh;
  if (vD.x == 99.) { float a = .42*(1. - sh); if (uBuild) { vec2 d = max(abs(vP.xz - vec2(.1, -.2)) - vec2(4.4, 1.9), 0.); a = max(a*smoothstep(2.4, .2, length(d)), .5*exp(-length(d)*2.6)); } o = vec4(vec3(.10, .085, .06)*a, a); return; }      // the page behind only receives the shadow

  vec3 r = reflect(-v, n); float nv = max(dot(n, v), 0.), fr = f0 + (1. - f0)*pow(1. - nv, 5.)*(1. - rough*.8);
  float ao = mix(.5, 1., clamp((vLocal.z*sign(vLN.z + .001) + .06)*9., 0., 1.)); if (uBuild) { ao = kind < 10.5 && kind > 9.5 && abs(vLN.z) < .5 ? mix(.35, 1., smoothstep(-.4, .34, vLocal.z)) : 1.; float bay = vP.z < -.95 ? mix(.45, 1., smoothstep(-1.7, -.9, vP.z)) : 1.; ao *= bay; }
  vec3 refl = env(r, rough*7. + .6), col; if (vD.x == 17.) refl = vec3(dot(refl, vec3(.3, .5, .2)))*1.1 + .12 + .25*smoothstep(-.1, .8, r.y);
  if (photo) {
    float turnLit = mix(.35, 1., clamp(nl/uL.z, 0., 1.25)); float flat_ = smoothstep(.9, .998, normalize(vN).z);
    col = lin(alb)*mix(turnLit, 1., flat_*sh) + refl*fr*(1. - flat_*.9);
  } else {
    vec3 amb = env(n, 6.3)*.42 + .16;
    col = alb*(1. - metal)*(nl*vec3(1.08, 1.02, .94) + amb*ao) + refl*mix(vec3(fr)*(1. - rough*.75)*1.5, alb*1.5, metal);
    vec3 hv = normalize(uL + v); col += pow(max(dot(n, hv), 0.), mix(420., 12., rough))*sh*(1. - rough)*mix(.8, .5, metal);
    col = mix(col, .7 + .3*(1. - exp(-(col - .7)/.3)), step(.7, col));
  }
  o = vec4(pow(clamp(col, 0., 1.), vec3(1./2.2)), 1.);
}`,s=e=>{let t=Math.hypot(...e);return e.map(e=>e/t)},c=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],l=e=>new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=n,r.src=e});function u(){let e=[0,.5,1],t=[...e.map(e=>[-1,1-e]),...e.map(e=>[1,e])],n=[];for(let e=0;e<3;e++)for(let r of[-1,1]){let i=(n,i)=>{let a=[0,0,0],o=[0,0,0],c=(e+1)%3,l=(e+2)%3;return a[e]=o[e]=r,[a[c],o[c]]=[t[n][0],t[n][0]*t[n][1]],[a[l],o[l]]=[t[i][0],t[i][0]*t[i][1]],[...a,...s(o)]};for(let e=0;e<5;e++)for(let t=0;t<5;t++){let a=[i(e,t),i(e+1,t),i(e+1,t+1),i(e,t+1)];for(let e of r>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])n.push(...a[e])}}return new Float32Array(n)}function d(){let e=[],t=[13,0,0],n=e=>Math.abs(Math.sin(e*91.7)*4375.5)%1;e.push({p:[.1,-3.14,-.2],h:[4.4,.13,1.9],kind:9,t:-3,seed:.35,r:.02}),[-3.6,-1.75,.1,1.95,3.8].forEach((t,r)=>e.push({p:[t,0,-1.25],h:[.15,2.7,.34],kind:10,t:-2+r*.07,seed:n(r)*.95,r:.022,from:[0,9,0]})),[-2.85,2.85].forEach((r,i)=>e.push({p:[.1,r,-1.25],h:[3.85,.148,.34],kind:10,t:-2,seed:2+n(i+9)*.9,r:.022,from:t}));let r=1.02,i=-1.12,a=(t,n,r,a)=>e.push({p:[t,(n+r)/2,i],h:[.062,(r-n)/2,.062],kind:16,t:a,r:.06,from:[0,-7,0]});e.push({p:[r,-.62,-1.4],h:[.77,.15,.12],kind:10,t:-1.6,seed:2.4,r:.02,from:[0,0,-5]},{p:[r,2.05,-1.4],h:[.77,.15,.12],kind:10,t:-1.55,seed:2.7,r:.02,from:[0,0,-5]}),a(.6799999999999999,-2.7,-.56,-1.5),a(1.36,-2.7,-.56,-1.45),a(r,-.5,2.05,-1.4),e.push({p:[r,-.56,i],h:[.4,.062,.062],kind:16,t:-1.5,r:.06,from:[0,0,5]},{p:[r,-.54,-1.1],h:[.15,.15,.13],kind:16,t:-1.4,r:.05,from:[0,0,5]},{p:[r,2.05,-1.1],h:[.085,.085,.11],kind:16,t:-1.35,r:.04,from:[0,0,5]}),[[-1.5,0],[1.5,.14]].forEach(([r,i],a)=>e.push({p:[.5,r,-.84],h:[3.45,1.493,.065],kind:11,t:i+.02,seed:n(a+20),r:.012,from:t})),[[-1.98,1.02,.18],[.02,1.08,.09],[2,1,0]].forEach(([t,r,i],a)=>{e.push({p:[.95,t,-.757+a*.012],h:[3,r,.012],kind:12,t:1+i*.6,seed:n(a+30),r:.004}),e.push({p:[4.1,t,-.55+a*.012],h:[.22,r,.22],kind:18,t:1+i*.6,r:.2,from:[-6.15,0,0]})}),e.push({p:[1.3,0,-.692],h:[2.65,2.97,.04],kind:13,t:2,r:.01});let o=1.2,s=1.5;for(let t=0;t<4;t++)for(let r=0;r<4;r++){let i=-.85+o*(t+.5),a=-3+s*(r+.5),c=3+(t+r)*.055;e.push({p:[i,a,-.54],h:[o/2-.014,s/2-.014,.1],kind:-1,t:c,seed:n(t*7+r*13+60),r:.014,from:[1.5,1,9]});for(let l of[-.4,.4])t<3&&e.push({p:[i+o/2,a+l,-.36],h:[.02,.1,.12],kind:14,t:c+.3,seed:n(t+r),r:.012,from:[0,0,4]},{p:[i+o/2,a+l,-.4],h:[.15,.06,.035],kind:14,t:c+.4,seed:n(t+r),r:.02,from:[0,0,4]}),r<3&&e.push({p:[i+l*.8,a+s/2,-.36],h:[.1,.02,.12],kind:14,t:c+.3,seed:n(t+r+3),r:.012,from:[0,0,4]},{p:[i+l*.8,a+s/2,-.4],h:[.06,.15,.035],kind:14,t:c+.4,seed:n(t+r+3),r:.02,from:[0,0,4]})}e.push({p:[1.5499999999999998,0,-.5],h:[o*2-.01,2.99,.05],kind:15,t:4.75,r:.01,from:[0,0,-.14]});let c=(t,n,r,i=.02)=>e.push({p:t,h:n,kind:17,t:r,r:i,from:[0,0,5]});return c([r,-.54,-.42],[.3,.3,.025],5.15),c([r,-.54,-.3],[.1,.1,.11],5.2,.05),c([r,-.43,-.17],[.032,.2,.032],5.25,.03),c([r,2.05,-.42],[.13,.13,.025],5.2),c([r,2.05,.1],[.05,.05,.55],5.25,.03),c([r,1.95,.62],[.52,.03,.52],5.3,.02),e.push({p:[0,-3.3,0],h:[40,.02,40],kind:99,t:-9,r:.01}),e}function f(n,r={}){let i=n.getContext(`webgl2`,{antialias:!0,alpha:!0,premultipliedAlpha:!0,powerPreference:`high-performance`});if(!i)return null;let f=i.createProgram();for(let[e,t]of[[i.VERTEX_SHADER,a],[i.FRAGMENT_SHADER,o]]){let n=i.createShader(e);if(i.shaderSource(n,t),i.compileShader(n),i.attachShader(f,n),!i.getShaderParameter(n,i.COMPILE_STATUS))return console.error(i.getShaderInfoLog(n)),null}if(i.linkProgram(f),!i.getProgramParameter(f,i.LINK_STATUS))return console.error(i.getProgramInfoLog(f)),null;i.useProgram(f);let p=new Map,m=e=>(p.has(e)||p.set(e,i.getUniformLocation(f,e)),p.get(e)),h=(e,t)=>i.uniform1f(m(e),t),g=(e,t)=>i.uniform3f(m(e),t[0],t[1],t[2]),_=u(),v=_.length/6,y=i.createBuffer();i.bindVertexArray(i.createVertexArray()),i.bindBuffer(i.ARRAY_BUFFER,i.createBuffer()),i.bufferData(i.ARRAY_BUFFER,_,i.STATIC_DRAW),[0,1].forEach(e=>{i.enableVertexAttribArray(e),i.vertexAttribPointer(e,3,i.FLOAT,!1,24,e*12)}),i.bindBuffer(i.ARRAY_BUFFER,y),[[2,3,0],[3,3,12],[4,4,24],[5,3,40]].forEach(([e,t,n])=>{i.enableVertexAttribArray(e),i.vertexAttribPointer(e,t,i.FLOAT,!1,52,n),i.vertexAttribDivisor(e,1)});let b=2048,x=i.createTexture(),S=i.createFramebuffer();i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,x),i.texStorage2D(i.TEXTURE_2D,1,i.DEPTH_COMPONENT24,b,b),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE);for(let e of[i.TEXTURE_MIN_FILTER,i.TEXTURE_MAG_FILTER])i.texParameteri(i.TEXTURE_2D,e,i.LINEAR);for(let e of[i.TEXTURE_WRAP_S,i.TEXTURE_WRAP_T])i.texParameteri(i.TEXTURE_2D,e,i.CLAMP_TO_EDGE);i.bindFramebuffer(i.FRAMEBUFFER,S),i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,x,0),i.bindFramebuffer(i.FRAMEBUFFER,null),[`uSm`,`uEnv`,`uStone`,`uPh0`,`uPh1`].forEach((e,t)=>i.uniform1i(m(e),t));let C=new Uint8Array([120,120,115,255]),w=(e,t,n=!1,r=!1)=>{i.activeTexture(i.TEXTURE0+e),i.bindTexture(i.TEXTURE_2D,T[e]??=i.createTexture()),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,r),t?(i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,t),i.generateMipmap(i.TEXTURE_2D)):i.texImage2D(i.TEXTURE_2D,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,C),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,t?i.LINEAR_MIPMAP_LINEAR:i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,n?i.REPEAT:i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)},T=[];[1,3,4].forEach(e=>w(e,null)),i.uniform3f(m(`uPs0`),1,1,.5),i.uniform3f(m(`uPs1`),1,1,.5);let E=i.getExtension(`EXT_texture_filter_anisotropic`);i.activeTexture(i.TEXTURE2),i.bindTexture(i.TEXTURE_2D_ARRAY,i.createTexture()),i.texStorage3D(i.TEXTURE_2D_ARRAY,10,i.RGBA8,768,768,6),i.texParameteri(i.TEXTURE_2D_ARRAY,i.TEXTURE_MIN_FILTER,i.LINEAR_MIPMAP_LINEAR),E&&i.texParameterf(i.TEXTURE_2D_ARRAY,E.TEXTURE_MAX_ANISOTROPY_EXT,8);let D=!1,O=Promise.all([`/_astro/room-light.DfHbHknl.webp`,...r.build?[t,`/_astro/wood.ot6CJd7T.webp`,`/_astro/cement.CQYcSEA5.webp`,`/_astro/weave.BqakQVwA.webp`,`/_astro/mortar.DKhlUCEC.webp`,e]:[e,`/_astro/terrazzo-warm.CqVrQ2AX.webp`,`/_astro/travertine._c4WuOrK.webp`,`/_astro/marble-black.BPamv9wU.webp`,t,`/_astro/onyx-red.BBbVvXSf.webp`]].map(l)).then(([e,...t])=>{D||(w(1,e,!0),i.activeTexture(i.TEXTURE2),t.forEach((e,t)=>i.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,t,768,768,1,i.RGBA,i.UNSIGNED_BYTE,e)),i.generateMipmap(i.TEXTURE_2D_ARRAY))}),k=0,A=0,j=0,M=1,N=0,P=0,F=e=>{k=e.length,i.bindBuffer(i.ARRAY_BUFFER,y),i.bufferData(i.ARRAY_BUFFER,new Float32Array(e.flatMap(e=>[...e.p,...e.h,e.kind,e.t??0,e.seed??.5,e.r??.02,...e.from??[0,0,0]])),i.STATIC_DRAW)},I=e=>{let t=Math.ceil(e*5)*2+3,n=[],r=t;A=r,j=r/2+3;for(let e=0;e<t;e++)for(let r=-3;r<=3;r++){let i=e-(t-1)/2,a=r*2,o=Math.abs(Math.sin(e*12.99+r*78.23))*43758.5%1;n.push({p:[i,a,-.09],h:[.474,.974,.09],kind:-1,seed:o,r:.022},{p:[i,a,-.09],h:[.53,1,.055],kind:15,seed:o,r:.004})}n.push({p:[-300,0,-.35],h:[300+r/2+12,60,.02],kind:99,r:.01}),F(n)};r.build&&(F(d()),j=8),i.enable(i.DEPTH_TEST),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA);let L=0;return{ready:O,get span(){return A},setPhoto(e,t,n=.5){w(3+e,t,!1,!0),i.uniform3f(m(`uPs${e}`),t.width,t.height,n)},draw(e,t=performance.now()){if(D)return;P&&t-P<300&&(N=N*.9+(t-P)*.1,N>28&&M>.45&&(M*=.82,N=16)),P=t;let a=n.clientWidth,o=n.clientHeight,l=Math.min(Math.min(devicePixelRatio||1,2),Math.sqrt(34e5/Math.max(1,a*o)))*M,u=Math.max(1,Math.round(a*l)),d=Math.max(1,Math.round(o*l)),f=a/Math.max(1,o);(n.width!==u||n.height!==d)&&(n.width=u,n.height=d),!r.build&&Math.abs(f-L)>.001&&I(L=f);let p=e.yaw??0,_=e.pitch??0,y=[Math.sin(p)*Math.cos(_),Math.sin(_),Math.cos(p)*Math.cos(_)],C=e.dist??9,w=y.map(e=>-e),T=s(c(w,[0,1,0])),E=s([-.42,.62,.95]),O=s(c([0,1,0],E));g(`uEye`,[y[0]*C+(e.tx??0),y[1]*C+(e.ty??0),y[2]*C]),g(`uFw`,w),g(`uRt`,T),g(`uUp`,c(T,w)),g(`uL`,E),g(`uLu`,O),g(`uLv`,c(E,O)),h(`uAspect`,f),h(`uRange`,j),h(`uLen`,A),h(`uFlip`,e.flip??-9),h(`uGap`,e.gap??999),h(`uRoll`,e.roll??999),h(`uStep`,e.step??0),h(`uA`,e.a??0),h(`uB`,e.b??0),h(`uC`,e.c??e.a??0),i.uniform2f(m(`uFrom`),...e.from??[-A/2,5]),g(`uPtr`,e.ptr??[0,0,0]),i.uniform2f(m(`uShift`),e.sx??0,e.sy??0),i.uniform1i(m(`uBuild`),+!!r.build),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,null),i.bindFramebuffer(i.FRAMEBUFFER,S),i.viewport(0,0,b,b),i.clear(i.DEPTH_BUFFER_BIT),i.disable(i.BLEND),i.uniform1i(m(`uShadow`),1),i.drawArraysInstanced(i.TRIANGLES,0,v,k-1),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindTexture(i.TEXTURE_2D,x),i.viewport(0,0,u,d),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT|i.DEPTH_BUFFER_BIT),i.enable(i.BLEND),i.uniform1i(m(`uShadow`),0),i.drawArraysInstanced(i.TRIANGLES,0,v,k)},destroy(){D=!0,i.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{f as i,r as n,i as r,n as t};