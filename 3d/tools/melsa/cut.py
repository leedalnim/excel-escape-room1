import cv2,numpy as np
im=cv2.imread('c.png');h,w=im.shape[:2];m=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);sat=hsv[...,1];v=hsv[...,2]
fg=((sat>70)|(v<95));m[fg]=cv2.GC_PR_FGD
core=cv2.erode(fg.astype(np.uint8),np.ones((9,9)));m[core>0]=cv2.GC_FGD
far=cv2.dilate(fg.astype(np.uint8),np.ones((25,25)));m[far==0]=cv2.GC_BGD
cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK)
a=((m==1)|(m==3)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(s[1:,4])).astype(np.uint8)*255
a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3))),(3,3),0);cv2.imwrite('cut.png',np.dstack([im,a]))
b=np.full_like(im,(90,140,60));k=a[...,None]/255;cv2.imwrite('cutv.jpg',cv2.resize((im*k+b*(1-k)).astype(np.uint8),None,fx=.6,fy=.6))
