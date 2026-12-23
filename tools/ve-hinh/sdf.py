# Dựng hình khối mềm (kiểu 3D chibi) bằng trường khoảng cách, chiếu thẳng để khớp toạ độ của web.
import numpy as np, math
from numba import njit, prange
from PIL import Image
# prim: kiểu,ax,ay,az,ra,bx,by,bz,rb,r,g,b,nhóm,vân,sáng,góc
# 0 nón tròn(a,ra,b,rb) 1 bầu dục(tâm, bx,by,bz bán kính) 2 hộp bo(tâm, nửa cạnh b, bo ra) 3 vòng xuyến đứng(tâm, R=bx, r=ra) 4 trụ đứng(tâm, R=bx, nửa cao=by, bo ra) 5 mũ nấm(tâm đáy, bx rộng, by cao) 6 vòng nằm(tâm,R=bx,Rz=bz,r=ra) 7 cửa vòm(tâm đáy, nửa rộng bx, cao by, dày bz)
N=20  # 16 quãng đường tới gốc đoạn, 17 số gân quanh cành, 18 hạt giống
@njit(fastmath=True)
def h1(x,y,z):
    n=math.sin(x*127.1+y*311.7+z*74.7)*43758.5453
    return n-math.floor(n)
@njit(fastmath=True)
def noi(x,y,z):
    i=math.floor(x);j=math.floor(y);k=math.floor(z);f=x-i;g=y-j;h=z-k
    f=f*f*(3-2*f);g=g*g*(3-2*g);h=h*h*(3-2*h)
    a=(h1(i,j,k)*(1-f)+h1(i+1,j,k)*f)*(1-g)+(h1(i,j+1,k)*(1-f)+h1(i+1,j+1,k)*f)*g
    b=(h1(i,j,k+1)*(1-f)+h1(i+1,j,k+1)*f)*(1-g)+(h1(i,j+1,k+1)*(1-f)+h1(i+1,j+1,k+1)*f)*g
    return a*(1-h)+b*h
@njit(fastmath=True)
def mot(P,x,y,z):
    t=int(P[0])
    if t==0:
        bx=P[5]-P[1];by=P[6]-P[2];bz=P[7]-P[3];px=x-P[1];py=y-P[2];pz=z-P[3]
        q=bx*bx+by*by+bz*bz+1e-9;h=(px*bx+py*by+pz*bz)/q;h=min(1.,max(0.,h))
        dx=px-bx*h;dy=py-by*h;dz=pz-bz*h
        return math.sqrt(dx*dx+dy*dy+dz*dz)-(P[4]+(P[8]-P[4])*h)
    px=x-P[1];py=y-P[2];pz=z-P[3]
    if P[15]!=0.:
        c=math.cos(P[15]);s=math.sin(P[15]);px,py=c*px+s*py,-s*px+c*py
    if t==1:
        a=math.sqrt((px/P[5])**2+(py/P[6])**2+(pz/P[7])**2);b=math.sqrt((px/P[5]**2)**2+(py/P[6]**2)**2+(pz/P[7]**2)**2)+1e-9
        return a*(a-1)/b
    if t==2:
        dx=abs(px)-P[5]+P[4];dy=abs(py)-P[6]+P[4];dz=abs(pz)-P[7]+P[4]
        return math.sqrt(max(dx,0.)**2+max(dy,0.)**2+max(dz,0.)**2)+min(max(dx,max(dy,dz)),0.)-P[4]
    if t==3:
        a=math.sqrt(px*px+py*py)-P[5];return math.sqrt(a*a+pz*pz)-P[4]
    if t==4:
        dx=math.sqrt(px*px+pz*pz)-(P[5]+P[8]*py)+P[4];dy=abs(py)-P[6]+P[4]
        return (math.sqrt(max(dx,0.)**2+max(dy,0.)**2)+min(max(dx,dy),0.)-P[4])*.9
    if t==5:
        a=math.sqrt((px/P[5])**2+(py/P[6])**2+(pz/P[7])**2);b=math.sqrt((px/P[5]**2)**2+(py/P[6]**2)**2+(pz/P[7]**2)**2)+1e-9
        d=a*(a-1)/b;e=py-P[4]*.2+ .10*(P[5]-math.sqrt(px*px+pz*pz))*-1.
        k=P[4];h=max(k-abs(d-e),0.)/k
        return max(d,e)+h*h*k*.25
    if t==6:
        rr=math.sqrt((px/P[5])**2+(pz/P[7])**2)+1e-9
        a=(rr-1)*min(P[5],P[7]);return math.sqrt(a*a+py*py)-P[4]
    if t==7:
        w=P[5];yy=-py-(P[6]-w)
        d2=math.sqrt(px*px+max(yy,0.)**2)-w
        if py>0: d2=max(d2,py)
        dz=abs(pz)-P[7]
        dx=d2+P[4];dz=dz+P[4]
        return math.sqrt(max(dx,0.)**2+max(dz,0.)**2)+min(max(dx,dz),0.)-P[4]
    return 1e9
@njit(fastmath=True)
def canh(Q,ids,m,x,y,z,K):
    # K[nhóm]: độ hoà vào nhau trong cùng nhóm
    best=1e9;bi=-1;cur=-1;d=1e9;di=-1
    for u in range(m):
        i=ids[u];g=int(Q[i,12]);v=mot(Q[i],x,y,z)
        if g!=cur:
            if d<best: best=d;bi=di
            cur=g;d=v;di=i;w=v
        else:
            k=K[g]
            if v<w: w=v;di=i
            if k>0:
                h=max(k-abs(d-v),0.)/k;d=min(d,v)-h*h*k*.25
            else: d=min(d,v)
    if d<best: best=d;bi=di
    return best,bi
@njit(fastmath=True)
def van(P,x,y,z,xoan):
    # vỏ cây: gân chạy dọc theo cành, hơi xoắn
    bx=P[5]-P[1];by=P[6]-P[2];bz=P[7]-P[3];L=math.sqrt(bx*bx+by*by+bz*bz)+1e-6;bx/=L;by/=L;bz/=L
    px=x-P[1];py=y-P[2];pz=z-P[3];al=px*bx+py*by+pz*bz
    # trục ngang trong mặt màn hình và trục nhìn
    ux=-by;uy=bx;n=math.sqrt(ux*ux+uy*uy)+1e-6;ux/=n;uy/=n
    s=px*ux+py*uy;c=pz-bz*al
    ang=math.atan2(s,c+1e-6);dai=P[16]+al
    a=ang*P[17]+dai*xoan+(noi(x*.016,y*.016,z*.016)-.5)*3.4+P[18]*7.7+40
    g=noi(a,dai*.011+P[18],3.3)*.72+noi(a*2.1,dai*.022,9.1)*.28
    r=1-abs(g*2-1)*1.25;r=max(0.,r);return r*r*(3-2*r)*r
@njit(fastmath=True)
def hai(Q,ids,m,x,y,z,bi):
    d1=1e9;d2=1e9;j=-1;c=Q[bi,18]
    for u in range(m):
        i=ids[u]
        if Q[i,0]!=0 or Q[i,12]!=Q[bi,12]: continue
        v=mot(Q[i],x,y,z)
        if Q[i,18]==c: d1=min(d1,v)
        elif v<d2: d2=v;j=i
    if j<0: return -1,0.
    t=max(0.,min(1.,(d2-d1)/26.));t=.5-.5*t*t*(3-2*t)
    return j,t
@njit(parallel=True,fastmath=True)
def ve(Q,K,W,H,S,x0,y0,lx,ly,lz,xoan,datY):
    out=np.zeros((H,W,4));n=Q.shape[0]
    zmax=-1e9
    for i in range(n):
        zmax=max(zmax,max(Q[i,3],Q[i,7] if Q[i,0]==0 else Q[i,3])+max(Q[i,4],max(Q[i,8] if Q[i,0]==0 else 0.,0. if Q[i,0]==0 else max(Q[i,7],Q[i,5]))))
    full=np.arange(n)
    # hộp bao mặt phẳng
    B=np.zeros((n,4))
    for i in range(n):
        P=Q[i]
        if P[0]==0:
            B[i,0]=min(P[1]-P[4],P[5]-P[8]);B[i,1]=max(P[1]+P[4],P[5]+P[8]);B[i,2]=min(P[2]-P[4],P[6]-P[8]);B[i,3]=max(P[2]+P[4],P[6]+P[8])
        else:
            r=max(P[5],max(P[6],P[4]))+P[4]
            B[i,0]=P[1]-r;B[i,1]=P[1]+r;B[i,2]=P[2]-r;B[i,3]=P[2]+r
    for j in prange(H):
        ids=np.zeros(n,np.int64)
        for i in range(W):
            x=x0+(i+.5)/S;y=y0+(j+.5)/S;m=0
            for u in range(n):
                if B[u,0]-26<x<B[u,1]+26 and B[u,2]-26<y<B[u,3]+26: ids[m]=u;m+=1
            if m==0: continue
            z=zmax+4;hit=False;mn=1e9;bi=-1
            for st in range(140):
                d,bi=canh(Q,ids,m,x,y,z,K)
                mn=min(mn,d)
                if d<.12: hit=True;break
                z-=d*.85
                if z<-zmax*1.5-400: break
            if not hit: continue
            if datY>0 and y>datY+max(-14.,min(16.,z*.10))+3*math.sin(x*.21)+2*math.sin(x*.53+1): continue
            P=Q[bi];e=.6;v0=0.
            def_v=P[13]
            dd=np.zeros(3);j2=-1;tw=0.
            if def_v>0 and P[0]==0: j2,tw=hai(Q,ids,m,x,y,z,bi)
            for a in range(3):
                ox=e if a==0 else 0.;oy=e if a==1 else 0.;oz=e if a==2 else 0.
                f1,b1=canh(Q,ids,m,x+ox,y+oy,z+oz,K);f2,b2=canh(Q,ids,m,x-ox,y-oy,z-oz,K)
                dd[a]=f1-f2
                if def_v>0 and P[0]==0:
                    dd[a]+=def_v*(1-tw)*(van(P,x+ox,y+oy,z+oz,xoan)-van(P,x-ox,y-oy,z-oz,xoan))
                    if tw>.01: dd[a]+=def_v*tw*(van(Q[j2],x+ox,y+oy,z+oz,xoan)-van(Q[j2],x-ox,y-oy,z-oz,xoan))
            l=math.sqrt(dd[0]**2+dd[1]**2+dd[2]**2)+1e-9;nx=dd[0]/l;ny=dd[1]/l;nz=dd[2]/l
            # bóng mềm và khuất
            sh=1.;t=5.
            for st in range(26):
                d,_=canh(Q,full,n,x+nx*3+lx*t,y+ny*3+ly*t,z+nz*3+lz*t,K)
                sh=min(sh,7*d/t);t+=max(3.,min(d,28.))
                if sh<.02 or t>420: break
            sh=max(0.,min(1.,sh));sh=sh*sh*(3-2*sh)
            ao=0.;wg=1.
            for st in range(1,6):
                r=st*7.;d,_=canh(Q,full,n,x+nx*r,y+ny*r,z+nz*r,K);ao+=max(0.,r-d)*wg/r;wg*=.72
            ao=max(0.,1-ao*.42)
            df=max(0.,nx*lx+ny*ly+nz*lz);dfw=max(0.,(nx*lx+ny*ly+nz*lz+.35)/1.35)
            hx=lx;hy=ly;hz=lz+1;hl=math.sqrt(hx*hx+hy*hy+hz*hz);sp=max(0.,(nx*hx+ny*hy+nz*hz)/hl)
            rim=(1-max(0.,nz))**2.4
            cr=P[9];cg=P[10];cb=P[11]
            if def_v>0:
                q=van(P,x,y,z,xoan) if P[0]==0 else noi(x*.11+noi(y*.05,1.,2.)*2,y*.012,4.)
                if tw>.01: q=q*(1-tw)+tw*van(Q[j2],x,y,z,xoan)
                f=1.12-.62*q+.16*(noi(x*.05,y*.05,z*.05)-.5);cr*=f;cg*=f;cb*=f
            troi=.5-.5*ny
            am=.30+.30*troi
            R=cr*(am*.94*ao+1.0*dfw*(.25+.75*sh)*(.55+.45*ao))
            G=cg*(am*1.0*ao+.93*dfw*(.25+.75*sh)*(.55+.45*ao))
            Bb=cb*(am*1.02*ao+.78*dfw*(.25+.75*sh)*(.55+.45*ao))
            gl=P[14]
            if gl>0 and gl<2: s=gl*(sp**38)*sh;R+=s;G+=s*.97;Bb+=s*.9
            else: s=.07*(sp**10)*sh;R+=s;G+=s*.9;Bb+=s*.7
            r=rim*(.14+.16*max(0.,nx*.7-ny*.5))*ao;R+=r*1.0;G+=r*.95;Bb+=r*.62
            if gl>=2: R=cr;G=cg;Bb=cb
            out[j,i,0]=R;out[j,i,1]=G;out[j,i,2]=Bb;out[j,i,3]=1.
    return out
def hinh(Q,K,W,H,S=1.0,x0=0,y0=0,ss=2,xoan=.012,sang=(.52,-.62,.6),dat=0.):
    Q=np.array([list(q)+[0]*(N-len(q)) for q in Q],float);Q=Q[np.argsort(Q[:,12],kind='stable')]
    l=np.array(sang);l=l/np.linalg.norm(l)
    a=ve(Q,np.array(K,float),int(W*S*ss),int(H*S*ss),S*ss,x0,y0,l[0],l[1],l[2],xoan,float(dat))
    c=np.clip(a[...,:3],0,None);c=c/(1+np.maximum(c-.8,0)*.6);c=np.clip(c,0,1)**(1/1.12)
    h,w=a.shape[:2];p=a[...,3:];c=(c*p).reshape(h//ss,ss,w//ss,ss,3).mean((1,3));p=p.reshape(h//ss,ss,w//ss,ss,1).mean((1,3))
    c=np.where(p>0,c/np.maximum(p,1e-6),0)
    return Image.fromarray((np.concatenate([c,p],-1)*255+.5).astype('uint8'),'RGBA')

def truoc(Q,K,x,y):
    q=np.array([list(p)+[0]*(N-len(p)) for p in Q if p[0]==0 and p[12]==0],float);ids=np.arange(len(q));z=300.
    for _ in range(200):
        d,_i=canh(q,ids,len(q),float(x),float(y),z,np.array(K,float))
        if d<.2: break
        z-=d
    return z
