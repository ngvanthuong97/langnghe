import sys,math,os
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
from sdf import *
NGA=(500,640);CAP={1:(.9,.80),2:(.96,.95),3:(1.02,1.12),4:(1.05,1.32)}
# gốc, hai điểm uốn, ngọn, độ dày: đi cùng DANG trong js/tree.js
DANG=[[486,850,440,700,300,735,150,520,31],[405,712,330,650,250,520,165,345,24],[492,720,450,600,390,430,278,205,31],[470,610,455,480,390,300,415,125,23],
[505,700,545,560,520,330,590,120,32],[528,590,590,520,640,360,728,195,25],[600,695,690,650,745,520,838,335,24],[514,830,570,680,700,720,858,512,32],
[440,590,400,560,350,520,318,425,17],[492,690,500,560,450,440,425,300,20],[524,560,560,480,560,400,580,290,16],[565,540,610,560,650,520,694,420,17]]
ZZ=[30,-20,20,-25,-10,25,-30,40,50,55,45,38]
def tr(Q,K,x,y,r): return max(truoc(Q,K,x+a*r,y+b*r) for a,b in((0,0),(.8,0),(-.8,0),(0,.8),(0,-.8)))
def bez(p,t):
    u=1-t;a=u*u*u;b=3*u*u*t;c=3*u*t*t;d=t*t*t
    return a*p[0]+b*p[2]+c*p[4]+d*p[6],a*p[1]+b*p[3]+c*p[5]+d*p[7]
V=(.60,.405,.265)
def cay(cp):
    tn,th=CAP[cp];Q=[]
    dem=[0]
    def go(pts,g=0,v=4.2,mau=V):
        dem[0]+=1;s=0;n=max(1.5,min(4.6,max(p[3] for p in pts)*.075))
        for a,b in zip(pts,pts[1:]):
            Q.append([0,*a[:3],a[3],*b[:3],b[3],*mau,g,v*min(1,a[3]/16),0,0,s,n,dem[0]]);s+=math.dist(a[:3],b[:3])
    noi_=lambda x,y:(NGA[0]+(x-NGA[0])*tn,NGA[1]+(y-NGA[1])*tn)
    # thân xoắn nhẹ
    T=[]
    ux={1:5,2:9,3:10,4:16}[cp]
    for k in range(19):
        t=k/18;y=1006-330*t;T.append((500+math.sin(t*4.2)*ux,y-6,math.cos(t*3.4)*ux*.7,(50-13*math.sin(min(1,t*1.1)*math.pi*.5)+(1-t)**4*26)*th))
    go(T)
    # bó thân phụ quấn quanh, càng già càng rõ
    if cp>=2:
        for m in range({2:2,3:3,4:5}[cp]):
            pts=[];f=m*2*math.pi/{2:2,3:3,4:5}[cp]+.5
            for k in range(17):
                t=k/16;an=f+t*2.1;x,y,z,r=T[int(t*18)];R=r*.74
                pts.append((x+math.sin(an)*R,y,z+math.cos(an)*R*.9,r*(.40-.10*t)))
            go(pts)
    re={1:[(-1,120,20,30),(1,130,20,20),(-1,60,24,70),(1,66,24,65)],
        2:[(-1,175,24,20),(1,185,24,25),(-1,105,28,75),(1,112,28,70),(1,30,26,95)],
        3:[(-1,205,27,15),(1,215,27,20),(-1,140,30,70),(1,150,30,72),(-1,250,18,-30),(1,255,18,-30)],
        4:[(-1,235,30,10),(1,245,30,20),(-1,165,33,75),(1,175,33,78),(-1,290,21,-30),(1,300,21,-30),(-1,95,32,110),(1,100,32,112)]}[cp]
    for h,(d,L,w,z) in enumerate(re):
        pts=[]
        for k in range(15):
            t=k/14;pts.append((500+d*(18*th+L*t**.92*1.0),938+58*t**.5+math.sin(t*8+h)*5*t-(10*math.sin(t*math.pi) if h%2 else 0),z*t**.8+math.sin(t*5+h)*10*t,w*th*(1-t)**.75*.95+2.5))
        go(pts)
    for b,c in enumerate(DANG):
        pts=[]
        for k in range(23):
            t=k/22;x,y=noi_(*bez(c,t));w=c[8]*th*(1-t*.92)**1.12
            pts.append((x+math.sin(t*9+b*2)*6*t,y+math.cos(t*8+b)*5*t,ZZ[b]*math.sin(t*2.2)*1.0,max(2.2,w)))
        go(pts)
    K=[16*th]+[3]*12
    # mắt gỗ và nhà
    if cp<=2:
        for x,y,rx,ry in ([(478,868,9,12)] if cp==1 else [(474,858,12,17),(536,915,8,10)]):
            zf=tr(Q,K,x,y,ry)
            Q.append([3,x,y,zf-3,5.5,rx+4,0,0,0,.55,.37,.24,1,3,0]);Q.append([1,x,y,zf-6,0,rx,ry,7,0,.10,.06,.045,2,0,0])
    else:
        z0=truoc(Q,K,500,955)-2
        ph=1 if cp==3 else 1.14
        # khung cửa vòm
        w,h=27*ph,74*ph;P=[]
        for k in range(17):
            a=math.pi*k/16;P.append((500-math.cos(a)*(w+5),997-(h-w)-math.sin(a)*(w+5),z0+8,7))
        P=[(500-w-5,1000,z0+10,8)]+P+[(500+w+5,1000,z0+10,8)]
        go(P,1,3,(.50,.32,.20))
        Q.append([7,500,1000,z0-2,3,w+2,h+2,10,0,.10,.06,.04,2,0,0])
        for k in range(4):
            x=500-w+w*2*(k+.5)/4;hh=(h-w)+math.sqrt(max(0,w*w-(x-500)**2))-2
            Q.append([2,x,1000-hh/2,z0+7,3,w/4-.4,hh/2,6,0,.72,.43,.22,3+k%2,2,0])
        Q.append([1,500+w*.55,1000-h*.42,z0+16,0,4,4,4,0,.98,.78,.32,5,0,.8])
        # đèn nhỏ trên cửa, bậc đá
        Q.append([1,500,1003,z0+22,0,w+14,9,17,0,.60,.58,.52,6,0,0])
        def so(x,y,r,z):
            Q.append([3,x,y,z,r*.20,r,0,0,0,.66,.43,.25,7,0,.1]);Q.append([1,x,y,z-6,0,r,r,7,0,1.0,.82,.45,8,0,2])
            Q.append([0,x-r,y,z,r*.075,x+r,y,z,r*.075,.50,.32,.2,9,0,0]);Q.append([0,x,y-r,z,r*.075,x,y+r,z,r*.075,.50,.32,.2,9,0,0])
        so(494,806,26 if cp==3 else 28,tr(Q,K,494,806,28)+1)
        if cp==4: so(541,868,14,tr(Q,K,541,868,14)+1)
        # nấm mọc trên thân
        for x,y,s,_ in ([(452,880,14,54),(443,900,10,56)] if cp==3 else [(432,872,17,62),(421,896,12,66),(584,905,13,72),(596,922,9,74)]):
            z=truoc(Q,K,x,y)+4;Q.append([5,x,y,z,5,s,s*.62,s,0,.90,.42,.27,10,0,.25]);Q.append([0,x,y,z,s*.3,x+4,y+10,z-6,s*.3,.95,.87,.72,11,0,0])
    return Q,K
if __name__=='__main__':
    for cp in map(int,sys.argv[1].split(',')):
        Q,K=cay(cp);s=float(sys.argv[2]) if len(sys.argv)>2 else 1.4
        im=hinh(Q,K,1000,1040,s,ss=2,dat=1001,xoan={1:.008,2:.011,3:.013,4:.018}[cp]);im.save(HERE+f'than{cp}.png');print(cp,im.size,len(Q))
