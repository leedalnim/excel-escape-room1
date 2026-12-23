import cv2,numpy as np
from scipy import ndimage as nd
im=cv2.imread('cut.png',-1);a=(im[...,3]>127);a=nd.binary_fill_holes(a)|a
# keep the real gaps between legs / arms: fill only small holes
raw=im[...,3]>127;holes=a&~raw;l,n=nd.label(holes);sz=nd.sum(holes,l,range(1,n+1));print('holes',sz)
for i,s in enumerate(sz):
    if s>2500:a[l==i+1]=False
# drop floor shadow between shoes
hsv=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV);H=im.shape[0];sh=np.zeros_like(a);sh[int(H*.94):]=True;xx=np.arange(a.shape[1])[None,:];a&=~(sh&(hsv[...,1]<75)&(hsv[...,2]>60)&((xx>634)&(xx<692)|(xx<545)|(xx>790)))
ys,xs=np.where(a);print('bbox',xs.min(),xs.max(),ys.min(),ys.max());np.save('mask.npy',a)
for y in range(ys.min(),ys.max(),60):
    r=np.where(np.diff(np.r_[0,a[y].astype(int),0]))[0];print(y,r.tolist())
