# Đồ trang trí, quả, trống nấm: cùng ánh sáng với thân cây
import sys,math,os
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
from sdf import *
G=[14]+[0]*40
def e(x,y,z,a,b,c,m,g,b2=0,go=0): return [1,x,y,z,0,a,b,c,0,*m,g,b2,go]
def nam(Q,x,y,w,h,mu,g,z=0,cham=1):
    kem=(.93,.85,.68)
    Q.append([0,x,y-w*.22,z,w*.22,x,y-h*.62,z,w*.15,*kem,g,0,.05])
    Q.append([5,x,y-h*.52,z,5,w*.58,h*.50,w*.50,0,*mu,g+1,0,.35])
    if cham:
        for dx,dy,r in((-.30,.76,.075),(.04,.90,.10),(.33,.78,.07),(-.08,.66,.055),(.20,.64,.05),(-.46,.60,.045)):
            X=x+dx*w;Y=y-h*dy; q=1-((X-x)/(w*.58))**2-((Y-(y-h*.52))/(h*.50))**2
            if q>0: Z=z+w*.50*math.sqrt(q);Q.append(e(X,Y,Z,w*r,w*r*.8,w*r*.45,(1,.96,.85),g+2,0,.2))
DO=(.86,.27,.20);CAM=(.93,.48,.22);NAU=(.60,.40,.24);NAUS=(.76,.52,.30)
def ban():
    Q=[];nam(Q,150,152,150,110,DO,0,0);nam(Q,48,150,66,54,CAM,3,40);nam(Q,254,152,62,50,CAM,6,46)
    y=152-110*1.02+2
    Q+=[[4,150,y-6,8,2,13,7,0,-.35,.97,.94,.86,9,0,.6],e(150,y-11,8,10,2.4,10,(.62,.40,.22),10,0,.4),[3,166,y-6,8,2,5.5,0,0,0,.97,.94,.86,11,0,.6],[4,150,y+2,8,1.4,20,1.6,0,0,.97,.94,.86,12,0,.6]]
    return Q,300,170
def den():
    Q=[e(40,54,0,21,25,21,(1.0,.86,.46),0,0,2),e(40,58,10,10,12,8,(1.0,.97,.74),1,0,2)]
    Q+=[[4,40,29,0,3,13,5,0,0,*NAU,2,3,.1],[4,40,36,0,3,15,3,0,0,*NAUS,3,0,.2],[3,40,18,0,2.2,7,0,0,0,*NAU,4,0,0],[4,40,78,0,3,14,3,0,0,*NAUS,5,0,.2]]
    for a in(-19,-7,7,19): 
        z=21*math.sqrt(max(0,1-(a/22)**2));P=[(40+a*.62,38,z*.62+4),(40+a,54,z+2),(40+a*.62,76,z*.62+4)]
        for p,q in zip(P,P[1:]):Q.append([0,*p,1.5,*q,1.5,*NAU,6,0,.1])
    return Q,80,90
def du():
    Q=[[2,75,30,0,5,58,6.5,18,0,*NAUS,0,3,.12]]
    for x in(27,123):
        Q+=[[0,x,0,0,3.2,x,26,0,3.2,.80,.68,.45,1,0,0],e(x,22,0,6.5,5,6.5,(.80,.68,.45),2),e(x,39,0,6,4.5,6,(.80,.68,.45),3)]
    for x,y,c in((20,18,(.95,.72,.80)),(33,14,(1,.93,.72)),(130,17,(.95,.72,.80))):
        for k in range(5):a=k*1.257;Q.append(e(x+math.cos(a)*4,y+math.sin(a)*4,8,3.2,3.2,2,c,5))
        Q.append(e(x,y,10,2.4,2.4,2,(.95,.72,.25),6))
    Q+=[e(33,24,6,8,3,3,(.42,.62,.27),7),e(122,25,6,8,3,3,(.42,.62,.27),7)]
    return Q,150,50
def qua(Q,x,y,R,c,z=0,g=0):
    Q+=[[1,x-R*.28,y,z,0,R*.78,R*.92,R*.86,0,*c,g,0,.75],[1,x+R*.28,y,z,0,R*.78,R*.92,R*.86,0,*c,g,0,.75]]
    Q+=[[0,x,y-R*.7,z,R*.07,x+R*.12,y-R*1.35,z,R*.085,.38,.25,.15,g+1,0,0],[1,x+R*.46,y-R*1.18,z+R*.1,0,R*.42,R*.13,R*.2,0,.42,.66,.25,g+2,0,.3,-.45]]
def gio(day):
    Q=[]
    def go(P,r,m,g,b=0):
        for a,c in zip(P,P[1:]):Q.append([0,*a,r,*c,r,*m,g,b,.05])
    go([(70-math.cos(math.pi*k/14)*50,62-math.sin(math.pi*k/14)*56,0) for k in range(15)],4.5,NAU,0)
    for i in range(6):
        y=68+i*9.6;R=55-i*3.2
        for k in range(28):
            a=2*math.pi*k/28;b=2*math.pi*(k+1)/28;f=lambda t,q:R+(2.6 if (q+i)%2 else -1.2)
            m=NAUS if i%2 else (.70,.46,.26)
            Q.append([0,70+math.sin(a)*f(a,k),y+math.cos(a)*5,math.cos(a)*f(a,k)*.62,5.2,70+math.sin(b)*f(b,k+1),y+math.cos(b)*5,math.cos(b)*f(b,k+1)*.62,5.2,*m,1+i%2,0,.05])
    P=[(70+math.sin(k*math.pi/16)*57,63+math.cos(k*math.pi/16)*5,math.cos(k*math.pi/16)*36) for k in range(33)];go(P,5.5,(.82,.58,.34),4)
    Q.append(e(70,66,0,50,6,32,(.25,.15,.09),5))
    if day:
        for i,(x,y,z,r) in enumerate(((40,52,4,17),(70,46,12,18),(100,52,2,17),(55,36,-8,16),(86,35,-6,16),(70,60,24,15))):qua(Q,x,y,r,(.88,.17,.13),z,10+i*3)
    return Q,140,132
def cau():
    Q=[];f=lambda x:92-46*(1-((x-150)/132)**2)
    for z,g in((34,0),(-34,3)):
        xs=[18+264*k/12 for k in range(13)]
        for a,b in zip(xs,xs[1:]):
            Q.append([0,a,f(a)-30-(z<0)*10,z,4,b,f(b)-30-(z<0)*10,z,4,*NAUS,g,0,.06]);Q.append([0,a,f(a)+4-(z<0)*10,z,5,b,f(b)+4-(z<0)*10,z,5,*NAU,g,0,.06])
        for k in range(0,13,3):x=xs[k];Q.append([0,x,f(x)+12-(z<0)*10,z,5.5,x,f(x)-36-(z<0)*10,z,5,*NAU,g+1,0,.06]);Q.append(e(x,f(x)-41-(z<0)*10,z,7,6,7,NAUS,g+2))
    for k in range(19):
        x=20+k*14.45;s=(f(x+1)-f(x-1))/2
        # mặt ván nghiêng về phía người xem
        Q.append([0,x,f(x)+2,28,5.5,x,f(x)-9,-28,5.5,*(NAUS if k%2 else (.70,.47,.27)),6+k%2,0,.06])
    return Q,300,110
def den_go(): pass
def goc():
    Q=[]
    Q.append([4,100,70,0,8,70,42,0,.16,.52,.35,.22,0,5,0]);Q.append([4,100,28,0,3,60,3,0,0,.90,.72,.46,1,0,0])
    return Q,200,120
if __name__=='__main__':
    ds=dict(ban=ban,den=den,du=du,cau=cau,gio0=lambda:gio(0),gio1=lambda:gio(1))
    s=3
    for n in (sys.argv[1].split(',') if len(sys.argv)>1 else ds):
        Q,w,h=ds[n]();K=[10,0]+[0]*8+([7,0,0]*8 if n=='gio1' else [0]*24)
        im=hinh(Q,K,w,h,s,ss=2,xoan=.02);im.save(HERE+f'do-{n}.png');print(n,im.size)
    if len(sys.argv)<2 or 'qua' in sys.argv[1]:
        for i,(R,c) in enumerate(((11,(.60,.76,.36)),(16,(.50,.70,.28)),(20,(.96,.66,.22)),(23,(.90,.17,.12)))):
            Q=[];qua(Q,40,40,R,c);im=hinh(Q,[R*.5]+[0]*9,80,80,3,ss=2);im.save(HERE+f'do-qua{i+1}.png')
    if len(sys.argv)<2 or 'trong' in sys.argv[1]:
        for i,c in enumerate(((.89,.30,.24),(.94,.55,.25),(.36,.66,.58),(.58,.44,.80))):
            Q=[];nam(Q,90,150,140,126,c,0);im=hinh(Q,[10]+[0]*9,180,160,3,ss=2);im.save(HERE+f'do-trong{i+1}.png')
