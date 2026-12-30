// 0,05 derecelik ızgarada su hücreleri üstünden Dijkstra; pencere içinde kalır, boylamda döner
#include <stdint.h>
#include <stdlib.h>
#include <math.h>
typedef struct { float d; int32_t v; } H;
static void it(H*h,int*n,float d,int32_t v){int i=(*n)++;while(i){int p=(i-1)>>1;if(h[p].d<=d)break;h[i]=h[p];i=p;}h[i].d=d;h[i].v=v;}
static H al(H*h,int*n){H r=h[0],x=h[--(*n)];int i=0;for(;;){int c=2*i+1;if(c>=*n)break;if(c+1<*n&&h[c+1].d<h[c].d)c++;if(h[c].d>=x.d)break;h[i]=h[c];i=c;}h[i]=x;return r;}
/* bedel: 0 kara, >0 hücre çarpanı. (sx,sy) başlangıç. pencere yarıçapı r hücre. d,on: (2r+1)^2 çıktı */
int suyol(const uint8_t*bedel,int W,int Hh,int G,int sx,int sy,int r,float azami,float*d,int32_t*on){
  int n=2*r+1; for(int i=0;i<n*n;i++){d[i]=1e9f;on[i]=-1;} H*h=malloc(sizeof(H)*(size_t)n*n*4+64);int k=0,say=0;char*bit=calloc(n*n,1);
  int c=r*n+r; d[c]=0; it(h,&k,0,c);
  static const int DX[16]={1,-1,0,0,1,1,-1,-1,2,2,-2,-2,1,1,-1,-1},DY[16]={0,0,1,-1,1,-1,1,-1,1,-1,1,-1,2,-2,2,-2};
  while(k){H x=al(h,&k);if(bit[x.v])continue;bit[x.v]=1;say++;if(x.d>azami)break;int py=x.v/n,px=x.v%n;int gy=sy+py-r;double kx=cos((90.0-(gy+.5)/G)*M_PI/180.0);
    for(int i=0;i<16;i++){int qx=px+DX[i],qy=py+DY[i];if(qx<0||qy<0||qx>=n||qy>=n)continue;int v=qy*n+qx;if(bit[v])continue;int wy=sy+qy-r;if(wy<0||wy>=Hh)continue;int wx=((sx+qx-r)%W+W)%W;uint8_t b=bedel[(size_t)wy*W+wx];if(!b)continue;
      if(i>=8){/* at adımı: aradaki iki hücre de su olmalı */int ax=px+DX[i]/2,ay=py+DY[i]/2,bx=qx-DX[i]/2,by=qy-DY[i]/2;int gx1=((sx+ax-r)%W+W)%W,gy1=sy+ay-r,gx2=((sx+bx-r)%W+W)%W,gy2=sy+by-r;if(!bedel[(size_t)gy1*W+gx1]||!bedel[(size_t)gy2*W+gx2])continue;}
      double u=sqrt(DX[i]*DX[i]*kx*kx+DY[i]*DY[i])*111.195/G;float y=x.d+(float)(u*b*0.1);if(y<d[v]){d[v]=y;on[v]=x.v;it(h,&k,y,v);}}
  }
  free(h);free(bit);return say;
}
