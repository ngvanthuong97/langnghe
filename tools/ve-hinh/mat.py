# Ghép tám mặt Wisp và chỉnh hình Tibo từ bảng tạo hình của phim (chỉ đọc). Chạy: python3 mat.py <thư mục 01_tao_hinh_nhan_vat/>
import sys,os
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance
import numpy as np
from collections import deque
D=sys.argv[1].rstrip('/')+'/';F=2048/1400
A=Image.open(D+'wisp_A_dong_tac_v1.png').convert('RGB');B=Image.open(D+'wisp_A_bieucam_v2.png').convert('RGB');T=Image.open(D+'tibo_A_dong_tac_v1.png').convert('RGB')
def box(im,x0,y0,x1,y1): return im.crop([round(v*F) for v in(x0,y0,x1,y1)])
def cut(im,cyan=False,day=True):
    a=np.asarray(im).astype(int);h,w,_=a.shape;mx=a.max(2);mn=a.min(2)
    bg=((mx-mn)<14)&(mn>165)
    if cyan: bg|=(a[...,2]-a[...,0]>-6)&(mn>120)&(a[...,1]>=a[...,0]-4)
    lab=np.zeros((h,w),bool);q=deque()
    S=[(0,x) for x in range(w)]+[(y,x) for y in range(h) for x in(0,w-1)]+([(h-1,x) for x in range(w)] if day else [])
    for y,x in S:
        if bg[y,x] and not lab[y,x]:lab[y,x]=1;q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            Y,X=y+dy,x+dx
            if 0<=Y<h and 0<=X<w and bg[Y,X] and not lab[Y,X]:lab[Y,X]=1;q.append((Y,X))
    # chỉ giữ mảng lớn nhất
    m=~lab;seen=np.zeros_like(m);best=None
    for y0 in range(0,h,6):
        for x0 in range(0,w,6):
            if m[y0,x0] and not seen[y0,x0]:
                q=deque([(y0,x0)]);seen[y0,x0]=1;L=[]
                while q:
                    y,x=q.popleft();L.append((y,x))
                    for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
                        Y,X=y+dy,x+dx
                        if 0<=Y<h and 0<=X<w and m[Y,X] and not seen[Y,X]:seen[Y,X]=1;q.append((Y,X))
                if best is None or len(L)>len(best):best=L
    k=np.zeros((h,w),'uint8');L=np.array(best);k[L[:,0],L[:,1]]=255
    k=Image.fromarray(k).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.9));r=im.convert('RGBA');r.putalpha(k);return r
def dan(nen,mat,vung,di,ti=1.,mo=9,goc=0,bo=None):
    """Dán vùng mặt (bầu dục, toạ độ 1400) của ảnh B lên đầu khác. vung=(cx,cy,rx,ry), di=(cx,cy) đích."""
    cx,cy,rx,ry=[v*F for v in vung];p=mat.crop([round(v) for v in(cx-rx-30,cy-ry-30,cx+rx+30,cy+ry+30)])
    m=Image.new('L',p.size,0);ImageDraw.Draw(m).ellipse((30,30,p.width-30,p.height-30),fill=255)
    if bo: ImageDraw.Draw(m).polygon([(x*F-(cx-rx-30),y*F-(cy-ry-30)) for x,y in bo],fill=0)
    m=m.filter(ImageFilter.GaussianBlur(mo))
    if goc: p=p.rotate(goc,Image.BICUBIC);m=m.rotate(goc,Image.BICUBIC)
    s=(round(p.width*ti),round(p.height*ti));p=p.resize(s,Image.LANCZOS);m=m.resize(s,Image.LANCZOS)
    o=nen.copy();o.paste(p,(round(di[0]*F-s[0]/2),round(di[1]*F-s[1]/2)),m);return o
O=os.path.dirname(os.path.abspath(__file__))+'/../../assets/'
def luu(im,n,H=240):
    im=im.crop(im.getbbox());s=H/im.height;im=im.resize((round(im.width*s),H),Image.LANCZOS);im.save(O+n+'.webp',quality=88,method=6);return im
def mau(im,r,g,b,s=1.):
    a=im.getchannel('A');c=ImageEnhance.Color(im.convert('RGB')).enhance(s);x=np.asarray(c).astype(float)*[r,g,b];c=Image.fromarray(np.clip(x,0,255).astype('uint8')).convert('RGBA');c.putalpha(a);return c
if __name__=='__main__':
    R={}
    R['vui']=cut(box(A,196,400,452,668))
    R['binhyen']=cut(box(A,140,20,425,268))
    R['gian']=cut(box(B,352,20,700,389),day=False)
    R['lo']=cut(box(A,634,36,900,318),cyan=True)
    R['khota']=cut(box(B,1048,12,1400,389),day=False)
    # buồn: mặt rưng nước mắt trên đầu tai dựng; mệt: mắt nhắm trên đầu tai dựng
    n=dan(B,B,(916,200,116,136),(590,580),1.0,9,bo=[(955,0),(966,132),(1000,168),(1060,170),(1060,0)]);R['buon']=cut(box(n,352,398,700,769),day=False)
    n=dan(B,B,(912,584,118,142),(584,586),1.0,9,bo=[(948,380),(962,520),(1000,560),(1060,560),(1060,380)]);R['met']=cut(box(n,352,398,700,769),day=False)
    # cô đơn: ngồi tự ôm mình, mặt buồn
    lat=B.transpose(Image.FLIP_LEFT_RIGHT);n=dan(A,lat,(1400-914,203,97,120),(1108,155),.80,8,bo=[(445,0),(434,132),(400,168),(340,170),(340,0)]);R['codon']=mau(cut(box(n,990,8,1264,312)),.88,.95,1.08,.85)
    im=[]
    for k in ['vui','binhyen','buon','gian','lo','met','codon','khota']:
        i=luu(R[k],'mat-'+k);im.append((k,i))
    C=Image.new('RGB',(1240,640),(228,236,207));d=ImageDraw.Draw(C)
    for j,(k,i) in enumerate(im):C.paste(i,((j%4)*310+10,(j//4)*320+10),i);d.text(((j%4)*310+20,(j//4)*320+262),k,fill=0)
    C.save('/tmp/mat.jpg')

    # Tibo: tóc tím than như phim, và Tibo ngồi hơ lửa (đầu mắt nhắm trên thân ngồi)
    def toc(im):
        a=np.asarray(im).astype(float);r,g,b=a[...,0],a[...,1],a[...,2];h,w=r.shape
        yy=np.linspace(0,1,h)[:,None]*np.ones((1,w))
        s=np.clip((b-g-8)/22,0,1)*np.clip((135-g)/30,0,1)*np.clip((b-r+22)/20,0,1)
        s=np.asarray(Image.fromarray((s*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)))/255.
        L=(r*.3+g*.59+b*.11);n=np.stack([L*.80+2,L*.76+2,L*1.16+7],-1)
        a[...,:3]=a[...,:3]*(1-s[...,None])+n*s[...,None];return Image.fromarray(np.clip(a,0,255).astype('uint8'),im.mode)
    import sys
    def nv(b,n,H,k=0):
        c=cut(b);q=np.array(c);z=q[...,:3].astype(int);h_=len(q);w_=((z.max(2)-z.min(2))<16)&(z.min(2)>150);w_[:int(h_*.74)]=0;q[...,3][w_]=0;c=Image.fromarray(q,'RGBA');c=toc(c);c=c.crop(c.getbbox());s=H/c.height;c=c.resize((round(c.width*s),H),Image.LANCZOS);c.save(O+n+'.webp',quality=88,method=6);return c
    a1=nv(box(T,569,382,796,782),'tibo-cuoi',520);a2=nv(box(T,158,382,458,782),'tibo-chi',520);a3=nv(box(T,985,21,1225,385),'tibo-nghe',460)
    dau=box(T,575,385,775,562);m=cut(dau).getchannel('A');k=1.10
    ve_=ImageDraw.Draw(m);p=[(0,177),(0,150),(60,158),(85,164),(120,170),(150,163),(175,140),(200,140),(200,177)];ve_.polygon([(x*F,y*F) for x,y in p],fill=0)
    m=m.filter(ImageFilter.GaussianBlur(1));sz=(round(dau.width*k),round(dau.height*k));N=T.copy();N.paste(dau.resize(sz,Image.LANCZOS),(round(995*F),round(31*F)),m.resize(sz,Image.LANCZOS));a4=nv(box(N,985,21,1225,385),'tibo-lua',460)
    C=Image.new('RGB',(1300,540),(228,236,207));x=0
    for i in(a1,a2,a3,a4):C.paste(i,(x,0),i);x+=i.width+10
    C.save('/tmp/tibo.jpg')
