# Thu nhỏ và nén hình đã dựng rồi đưa vào assets/
import os
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
O=HERE+'../../assets/'
def x(a,b,w,q=86):
    i=Image.open(HERE+f'{a}.png');h=round(i.height*w/i.width);i.resize((w,h),Image.LANCZOS).save(O+b+'.webp',quality=q,method=6)
for k in(1,2,3,4):x(f'than{k}',f'than-{k}',1400,82);x(f'do-qua{k}',f'qua-{k}',200);x(f'do-trong{k}',f'trong-{k}',420)
for a,b,w in(('do-ban','do-ban',520),('do-den','do-den',140),('do-du','do-du',260),('do-cau','do-cau',560),('do-gio0','do-gio-rong',280),('do-gio1','do-gio-day',280)):x(a,b,w)
