// Bir ağda verilen durakların hepsi arasındaki en kısa yolların geçtiği kenarları sayar.
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
typedef struct { double d; int32_t v; } H;
static void it(H*h,int*n,double d,int32_t v){int i=(*n)++;while(i){int p=(i-1)>>1;if(h[p].d<=d)break;h[i]=h[p];i=p;}h[i].d=d;h[i].v=v;}
static H al(H*h,int*n){H r=h[0],x=h[--(*n)];int i=0;for(;;){int c=2*i+1;if(c>=*n)break;if(c+1<*n&&h[c+1].d<h[c].d)c++;if(h[c].d>=x.d)break;h[i]=h[c];i=c;}h[i]=x;return r;}
/* bas: N+1, uc,kn: M (kn = yönsüz kenar numarası), w: M; du: durak sayısı; say: kenar başına kullanım; azami: bu uzaklıktan öteye bakma */
void kullanim(int32_t N,int32_t M,const int32_t*bas,const int32_t*uc,const int32_t*kn,const double*w,int32_t D,const int32_t*du,const double*agirlik,double azami,double*say){
  double*d=malloc(N*8);int32_t*on=malloc(N*4),*ok=malloc(N*4),*sira=malloc(N*4);double*t=malloc(N*8);H*h=malloc((size_t)(M+N+1)*sizeof(H));char*bit=malloc(N);
  for(int s=0;s<D;s++){int n=0,k=0;for(int i=0;i<N;i++){d[i]=1e18;on[i]=-1;ok[i]=-1;t[i]=0;}memset(bit,0,N);d[du[s]]=0;it(h,&n,0,du[s]);
    while(n){H x=al(h,&n);if(bit[x.v])continue;bit[x.v]=1;sira[k++]=x.v;if(x.d>azami)break;for(int e=bas[x.v];e<bas[x.v+1];e++){double y=x.d+w[e];int32_t u=uc[e];if(y<d[u]-1e-9){d[u]=y;on[u]=x.v;ok[u]=kn[e];it(h,&n,y,u);}}}
    for(int i=s+1;i<D;i++)if(bit[du[i]])t[du[i]]+=agirlik[s]*agirlik[i];
    for(int i=k-1;i>0;i--){int32_t v=sira[i];if(t[v]>0&&on[v]>=0){say[ok[v]]+=t[v];t[on[v]]+=t[v];}}
  }
  free(d);free(on);free(ok);free(sira);free(t);free(h);free(bit);
}
