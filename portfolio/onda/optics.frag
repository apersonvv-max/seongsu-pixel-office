precision highp float;
uniform vec2 res;
uniform vec3 axis;
uniform float t;
uniform float night;
uniform sampler2D sky;
const float pi=3.14159265;
mat2 R(float a){float x=cos(a),y=sin(a);return mat2(x,y,-y,x);}
float sat(float x){return clamp(x,0.,1.);}
float pulse(float x,float w){return exp(-x*x/(w*w));}
float hash(float n){return fract(sin(n*23.3)*4375.54);}
float noise(float n){return mix(hash(floor(n)),hash(floor(n)+1.),smoothstep(0.,1.,fract(n)));}
vec3 env(vec3 v){
 vec2 xy=vec2(0.5+atan(v.x,v.z)*.145, .45+asin(clamp(v.y,-1.,1.))*.33);
 vec3 c=texture2D(sky,xy).rgb;
 c=mix(c,c*vec3(.22,.39,.75),night);
 float a=dot(v,normalize(vec3(-.9,.9,1.)));
 c+=vec3(.45,.73,.99)*pow(max(0.,a),18.);
 c+=vec3(.9,.92,1.)*pulse(v.y+.59,.035)*smoothstep(.1,1.,v.x);
 c+=vec3(.82,.9,1.)*pulse(v.y-.64,.035)*smoothstep(.0,.7,-v.x);
 return c;
}
void main(){
 vec2 st=(gl_FragCoord.xy/res-.5)*2.38;
 float ang=axis.y+.1*sin(t*.61);
 float ax=axis.x+.085*cos(t*.77);
 float az=axis.z;
 vec3 o=vec3(st,3.),d=vec3(0.,0.,-1.);
 o.xy=R(az)*o.xy; d.xy=R(az)*d.xy;
 o.xz=R(ang)*o.xz; d.xz=R(ang)*d.xz;
 o.yz=R(ax)*o.yz; d.yz=R(ax)*d.yz;
 float depth=.29;
 vec3 s=o/vec3(1.,1.,depth),v=d/vec3(1.,1.,depth);
 float B=dot(s,v),A=dot(v,v),disc=B*B-A*(dot(s,s)-1.);
 if(disc<0.)discard;
 float u=(-B-sqrt(disc))/A;
 vec3 p=o+u*d;
 vec3 n=normalize(p/vec3(1.,1.,depth*depth));
 vec3 refl=reflect(d,n),refra=refract(d,n,.69);
 vec2 q=p.xy+refra.xy*(-p.z/refra.z)*.79;
 float r=length(q), a=atan(q.y,q.x)+t*.06;
 float F=1.-abs(dot(d,n));
 float rad=sqrt(max(0.,1.-disc/A));
 vec3 C=env(refra);
 C=mix(C,vec3(.42,.75,.99),.24);
 float ring=length(q*vec2(.998,1.));
 float a1=(a+.035*sin(r*10.+t*.48)+.015*sin(a*7.+r*15.))*12.;
 float f=.49*noise(a1*2.)+.3*noise(a1*6.)+.21*noise(a1*12.);
 float str=pow(.5+.5*cos(156.*a+3.*sin(a*12.+r*11.)+r*16.-t),4.);
 float wisps=pow(.5+.5*cos(315.*a+sin(r*36.+a*5.)*1.8-r*18.+t),6.);
 float cut=(1.-smoothstep(.695,.81,r+.12*f))*smoothstep(.243,.33,r-f*.065);
 vec3 chroma=.5+.5*cos(2.*pi*(vec3(.0,.22,.43)+.38*r+.18*sin(a*3.+t*.33)));
 vec3 fibers=mix(vec3(.009,.04,.21),vec3(.035,.53,.88),sat(f*1.3+.32*sin(a*3.-r*9.)-.34));
 fibers+=vec3(.54,.89,1.)*(.5*str+.85*wisps)*f;
 fibers+=vec3(.31,.65,.86)*pulse(r-.46-.047*sin(5.*a+r*6.),.17)*f;
 fibers+=chroma*pulse(r-.35-.04*f,.04)*.89;
 fibers*=.7+.3*pow(abs(sin(a+.2)),2.);
 C=mix(C,fibers,cut);
 C+=vec3(.55,.91,1.)*pulse(ring-.317,.008)*.64;
 C=mix(C,env(refl),.11+F*.49);
 C=mix(C,vec3(.02,.23,.44),pulse(rad-.862,.062)*.58);
 C+=chroma*(pulse(rad-.89,.021)*.61+pulse(rad-.976,.018)*.46);
 C+=vec3(.73,.91,1.)*(pulse(rad-.805,.006)+pulse(rad-.931,.01)*.74+pulse(rad-.962,.004)*.9);
 C+=vec3(.83,.96,1.)*pulse(rad-.997,.007);
 C+=.8*vec3(.8,.95,1.)*pow(max(0.,dot(refl,normalize(vec3(-.15,.74,1.)))),49.);
 C+=.68*vec3(.65,.86,1.)*pow(max(0.,dot(refl,normalize(vec3(.65,-.3,1.)))),62.);
 float gl=pow(max(0.,cos(atan(st.y,st.x)-t*.47)),25.);
 C+=pulse(rad-.94,.052)*gl*1.6;
 float alpha=mix(.46,.96,smoothstep(.26,.34,r));
 alpha=max(alpha,smoothstep(.72,.91,rad));
 gl_FragColor=vec4(C,alpha*smoothstep(0.,.007,disc/A));
}
