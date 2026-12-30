import sqlite3,struct
def oku(yol):
    c=sqlite3.connect(f'file:{yol}?mode=ro',uri=True)
    n=c.execute("select table_name from gpkg_contents").fetchone()[0]
    out=[]
    for g,p in c.execute(f'select geometry,pass from "{n}"'):
        fl=g[3]; env=(fl>>1)&7; off=8+{0:0,1:32,2:48,3:48,4:64}[env]
        b=g[off:]; e='<' if b[0]==1 else '>'
        t=struct.unpack(e+'I',b[1:5])[0]
        def ls(b,i):
            e='<' if b[i]==1 else '>'; t,n=struct.unpack(e+'II',b[i+1:i+9]); a=struct.unpack(e+f'{2*n}d',b[i+9:i+9+16*n]); return list(zip(a[::2],a[1::2])),i+9+16*n
        if t%1000==2: out.append((ls(b,0)[0],p))
        else:
            k=struct.unpack(e+'I',b[5:9])[0]; i=9
            for _ in range(k):
                l,i=ls(b,i); out.append((l,p))
    return out
