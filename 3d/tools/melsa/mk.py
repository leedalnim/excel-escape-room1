import cv2,numpy as np
from scipy import ndimage as nd
im=cv2.imread('cut.png',-1);rgb=im[...,:3].astype(np.float32);A=np.load('mask.npy');H,W=A.shape;Y,X=np.mgrid[0:H,0:W].astype(np.float32)
hsv=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV);hue,sat,val=[hsv[...,i].astype(int) for i in range(3)]
sm=lambda f,s:cv2.GaussianBlur(np.asarray(f,np.float32),(0,0),s)
def spans(t):
    ys,l,r=zip(*t);return np.interp(Y[:,0],ys,l)[:,None],np.interp(Y[:,0],ys,r)[:,None]
C=[(400,600,735),(430,560,790),(480,528,812),(560,540,800),(663,556,788),(723,548,780),(783,523,803),(843,506,819),(903,494,831),(1023,475,850),(1143,459,868),(1256,449,879)]
cl,cr=spans(C);D=np.interp(Y[:,0],[400,440,520,600,665,760,900,1256],[60,92,122,118,98,112,128,150])[:,None]
u=np.clip((2*X-cl-cr)/(cr-cl),-1,1);coat=(Y>400)&(Y<1257-30*np.abs(u)**2)&(np.abs(u)<1)&A
torso=np.where(coat,D*np.sqrt(1-np.abs(u)**2.3),0)
dt=nd.distance_transform_edt(A);armm=A&~coat&(Y>430)&(Y<985);dta=nd.distance_transform_edt(A&(Y>400)&(Y<985)&~((np.abs(u)<.9)&(Y>640)))
tube=lambda d,R:np.sqrt(np.clip(np.minimum(d,R)*(2*R-np.minimum(d,R)),0,None))
arm=np.where(armm|(coat&(np.abs(u)>.75)&(Y<640)),tube(dta,46),0)
leg=np.where(A&(Y>1215)&~coat,tube(nd.distance_transform_edt(A&~(np.abs(X-662)<2)),52),0)
hx,hy=663,262;e=1-((X-hx)/84)**2-((Y-hy)/98)**2;head=np.where(e>0,96*np.sqrt(np.clip(e,0,1))+8,0)
g=lambda x,y,sx,sy,a:a*np.exp(-((X-x)/sx)**2-((Y-y)/sy)**2)
face=g(661,283,13,12,17)+g(661,258,9,26,10)+g(661,308,26,10,6)+g(661,335,24,14,8)-g(622,240,20,14,9)-g(702,240,20,14,9)+g(612,285,24,20,5)+g(712,285,24,20,5)
head=np.where(head>0,head+face*(head>30),0)
# 머리카락(얼굴 옆으로 내려온 부분)
k=1.3537;pl=lambda *p:cv2.fillPoly(np.zeros((H,W),np.uint8),[np.round(np.array(p)*k).astype(np.int32)],1)>0
hairc=A&(pl((428,140),(452,150),(440,178),(434,205),(442,225),(446,250),(436,285),(428,310),(428,345),(400,378),(372,362),(340,398),(312,372),(335,300),(368,225),(400,170))|pl((535,132),(556,160),(560,195),(545,212),(530,235),(540,268),(585,292),(612,305),(628,372),(662,385),(662,340),(630,275),(605,215),(585,165)))
scarfm=A&(Y>325)&(Y<515)&(np.abs(X-665)<85)&((hue>165)|(hue<3))&(sat>90)
hairc&=~scarfm
sd=nd.distance_transform_edt(hairc);hair=np.where(hairc,tube(sd,42)*.85+18,0)
scarf=np.where(scarfm,20+tube(nd.distance_transform_edt(scarfm),30)*.7,0)
# 모자 자리
from scipy.interpolate import PchipInterpolator as PI
L=PI([480,494,514,555,609,663,717,758,792,819,828,840],[203,205,233,238,214,190,180,200,223,203,185,183])(X[0])[None,:]
hatm=A&(Y<L+2)&(Y<242);ck=1-((X-661)/92)**2;crown=np.where(hatm,95*np.sqrt(np.clip(ck,0,1))*np.clip((Y-55)/45,0,1)**.45,0)
bk=np.clip(1-((X-661)/172)**2,0,1);brimz=172*np.sqrt(bk);top=PI([480,494,566,663,755,828,840],[202,201,178,160,160,178,180])(X[0])[None,:]
t=np.clip((Y-top)/np.maximum(L-top,8),0,1);hat=np.where(hatm,np.maximum(crown,crown*(1-t)+brimz*t*(t>0)),0)
lum=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2GRAY).astype(np.float32);det=np.clip(sm(lum,1.5)-sm(lum,12),-25,25)*.16
keep=hatm&(((X-661)/98)**2+((Y-235)/85)**2<1);A=(A&~hatm)|keep;A=nd.binary_opening(A,iterations=2);l_,n_=nd.label(A);A=l_==1+np.argmax(nd.sum(A,l_,range(1,n_+1)));dt=nd.distance_transform_edt(A)
F=np.maximum.reduce([torso,arm,leg]);F=sm(F,4)*np.clip(dt/3,0,1);boot=A&(Y>1500);F=np.where(boot,F+np.clip((Y-1560)/110,0,1)**1.4*85*np.clip(dt/18,0,1)**.5,F)
F=np.where((head>0)&(Y<360),np.maximum(head,F*(Y>335)),F);base=np.maximum(F,0)
F=np.where(hairc,np.maximum(base*.9,0)*np.where(Y<360,.35,1)+hair,F);F=np.where(scarfm,np.maximum(F,np.where(Y>400,torso,55))+scarf,F);F=sm(F,2.2);F=np.where(keep,np.maximum(F,60*np.sqrt(np.clip(dt/40,0,1))),F)
F=(F+det*np.where((np.abs(X-663)<80)&(Y>190)&(Y<345),.3,1))*np.clip(dt/2.5,0,1)
# 뒷면
hl,hr=spans([(170,590,735),(230,560,770),(300,520,810),(400,480,845),(500,490,840),(600,520,815),(665,552,790)]);hu=np.clip((2*X-hl-hr)/(hr-hl),-1,1)
tip=606+9*np.sin(X/15)+6*np.sin(X/6.1+1);bh=A&(Y>165)&(((Y<tip)&(np.abs(hu)<1))|hairc)
B=np.maximum.reduce([torso*.92,arm,leg]);B=np.maximum(B,np.where(e>0,112*np.sqrt(np.clip(e,0,1)),0));hb=np.where(bh,(np.interp(Y[:,0],[165,260,400,520,665],[100,122,118,140,128])[:,None])*np.sqrt(np.clip(1-np.abs(hu)**2.6,0,1))+4,0)
B=np.where(bh,np.maximum(B*.9,hb),B);B=sm(B,3)*np.clip(dt/3,0,1)
# 원화의 역광 제거
Lm=rgb.mean(2);G=lambda lo,hi,a,b:np.array(a)*(1-np.clip((Lm-lo)/(hi-lo),0,1)[...,None])+np.array(b)*np.clip((Lm-lo)/(hi-lo),0,1)[...,None]
def put(m,c,s_=2):
    global rgb;w=sm(m.astype(np.float32),s_)[...,None];rgb=(rgb*(1-w)+c*w).astype(np.float32)
put(hairc|(A&(Y>560)&(Y<665)&(np.abs(u)>1.02)&(np.abs(X-663)<135)),G(12,135,(14,18,32),(66,98,158)));put(A&(Y>1500),G(12,130,(16,20,34),(52,78,132)));put(A&(Y>1262)&(Y<=1500),G(20,110,(30,29,31),(66,62,62)));put(A&(Y>800)&(Y<1010)&(np.abs(u)>1.05)&((Lm<100)|(rgb[...,0]>rgb[...,2]*.75)),G(12,130,(18,20,36),(50,66,112)))
q=nd.distance_transform_edt(A);ii=nd.distance_transform_edt(~(q>15),return_distances=False,return_indices=True);c_=A&(q<=15)&(Y>440)&(Y<1262)&~hairc&~((Y>800)&(np.abs(u)>1.05)&(Lm<100));src=sm(rgb,2);src=src[ii[0],ii[1]];put(c_,src,3)
# 뒷면 그림
rng=np.random.default_rng(3);tex=rgb.copy();coatc=coat|armm&(val>90)&(Y<800)
ym=np.arange(H)[:,None]/H;row=np.median(rgb[700:1150,560:610].reshape(-1,3),axis=0)[None]*(1.08-.18*ym)*np.ones((H,1),np.float32)
n=sm(rng.normal(0,1,(H,W)),1.2)*5+sm(rng.normal(0,1,(H,W)),40)*220
shade=1.05-.28*np.abs(u)**2.5;bc=row[:,None,:]*shade[...,None]+n[...,None]*.6
def line(d,w,a): 
    global bc;bc=bc*(1-a*np.exp(-(d/w)**2))[...,None]
line(X-664,2.2,.4);line(X-668.5,1,.18);line(np.where(Y>640,1e3,Y-(560+18*(1-u**2))),2.2,.45);line(Y-1238,1.3,.3)
belt=(Y>628)&(Y<676);bc=np.where(belt[...,None],bc*(.86-.1*np.abs(Y-652)[...,None]/24),bc);line(np.where(Y<700,np.minimum(abs(Y-628),abs(Y-676)),99),2,.5)
tex=np.where(coat[...,None],bc,tex)
wv=X+9*np.sin(Y/44+X/95)+3*np.sin(Y/21+X/41);s=np.zeros((H,W),np.float32)
for f,am in((1.4,.6),(3,.7),(9,.75)):
    q=nd.gaussian_filter1d(rng.normal(0,1,4000),f);q/=q.std();s+=am*np.interp(wv+500+Y*.02,np.arange(4000)*1.0,q)
s=np.clip(.45+s*.17+.13*np.sin(Y/44+X/95+.8)-.25*np.abs(hu)**3,0,1)[...,None];hc=np.array([22,30,52])*(1-s)+np.array([62,92,150])*s
soft=sm(bh.astype(np.float32),1.2)[...,None];sh=sm(np.roll(bh,10,0).astype(np.float32),9)[...,None];tex=tex*(1-.45*sh);tex=tex*(1-soft)+hc*soft;rgb=np.where(keep[...,None],np.array([24,32,50],np.float32),rgb);e_=np.clip(1-dt/26,0,1)[...,None]*(~bh)[...,None];tex=tex*(1-e_)+rgb*e_
B=B+np.where(bh&~hatm,(s[...,0]-.45)*6,0)
# 앞면: 눈의 구멍은 원본 색 그대로, 가장자리는 안쪽 색으로 번지게
def bleed(t):
    ok=nd.binary_erosion(A,iterations=5);i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);o=t.copy();m=~ok;o[m]=t[i[0][m],i[1][m]];return o
x0,x1,y0,y1=232,1096,56,1716;al=np.full((H,W),255.);at=[np.dstack([np.clip(bleed(t),0,255),al])[y0:y1,x0:x1] for t in(rgb,tex)]
atlas=np.hstack(at).astype(np.uint8);cv2.imwrite('atlas.png',atlas)
# 격자
S=6;gy=np.arange(y0,y1,S);gx=np.arange(x0,x1,S);PX=980;cx=663;P,N,U,I=[],[],[],[]
GY,GX=np.meshgrid(gy,gx,indexing='ij');sdf=sm(nd.distance_transform_edt(A)-nd.distance_transform_edt(~A),1.5);sy,sx=np.gradient(sdf);gl=np.hypot(sx,sy)+1e-6;sx/=gl;sy/=gl
d=sdf[GY,GX];edge=np.abs(d)<S*.62;ins=(d>0)|edge;VX=GX-np.where(edge,sx[GY,GX]*d,0);VY=GY-np.where(edge,sy[GY,GX]*d,0)
cell=ins[:-1,:-1]&ins[1:,:-1]&ins[:-1,1:]&ins[1:,1:]
# 격자 바깥으로 남은 삼각형
tri=[]
for j,i in zip(*np.where(ins[:-1,:-1].astype(int)+ins[1:,:-1]+ins[:-1,1:]+ins[1:,1:]==3)):
    q=[(j,i),(j+1,i),(j+1,i+1),(j,i+1)];tri.append([v for v in q if ins[v]])
use=np.zeros_like(ins)
for a,b in((0,0),(1,0),(0,1),(1,1)):use[a:ins.shape[0]-1+a,b:ins.shape[1]-1+b]|=cell
for q in tri:
    for v in q:use[v]=True
for k,(Z,sg) in enumerate(((F,1),(B,-1))):
    Zs=sm(Z,1);zx=nd.gaussian_filter(Z,2.2,order=(0,1));zy=nd.gaussian_filter(Z,2.2,order=(1,0));id=-np.ones(ins.shape,int);j,i=np.where(use);id[j,i]=np.arange(len(j))+sum(map(len,P));xx,yy,ed=VX[j,i],VY[j,i],edge[j,i];iy,ix=np.clip(yy.round().astype(int),0,H-1),np.clip(xx.round().astype(int),0,W-1)
    z=np.where(ed,0,Zs[iy,ix]);P.append(np.c_[(xx-cx)/PX,(1707-yy)/PX,sg*z/PX]);nn=np.c_[-zx[iy,ix],zy[iy,ix],np.ones(len(j))*sg*1.0];nn/=np.linalg.norm(nn,axis=1)[:,None];nn[ed]=np.c_[-sx[iy,ix],sy[iy,ix],np.zeros(len(j))+.05*sg][ed];N.append(nn);U.append(np.c_[((xx-x0)/(x1-x0)+k)/2,(yy-y0)/(y1-y0)])
    j,i=np.where(cell);a,b,c,e=id[j,i],id[j,i+1],id[j+1,i],id[j+1,i+1];T=np.r_[np.c_[a,c,b],np.c_[b,c,e],np.array([[id[v] for v in q] for q in tri])];I.append(T if sg>0 else T[:,::-1])
P,N,U,I=map(np.concatenate,(P,N,U,I));print(len(P),len(I));assert len(P)<65536
mn,mx=P.min(0),P.max(0);q=lambda v:np.round(np.clip(v,0,1)*65535).astype('<u2').tobytes()
open('melsa.bin','wb').write(np.array([len(P),I.size,*mn,*mx],'<f4').tobytes()+q((P-mn)/(mx-mn))+q(U)+I.astype('<u2').tobytes()+np.round(N*127).astype('i1').tobytes())
cv2.imwrite('dbg.jpg',np.hstack([np.clip(F*1.3,0,255),np.clip(B*1.3,0,255)]).astype(np.uint8)[y0:y1:2,::2]);cv2.imwrite('atl.jpg',cv2.resize(atlas[...,:3]*(atlas[...,3:]>127),None,fx=.6,fy=.6))
