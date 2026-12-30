from yolhazir import *
def hazirla(E,K,ek,kapali,feribot_azami=260,sinifli=True):
    E=[e for e in E if not(e[3].get('type')=='Ferry, seasonal')]
    if feribot_azami: E=[e for e in E if not((e[3].get('type') or '').startswith('Ferry') and uz(e[2])>feribot_azami)]
    # ekler: uçları en yakın düğüme oturt
    G=Ag(E)
    for c in ek:
        i,di=G.yakin(c[0],200); j,dj=G.yakin(c[-1],200); u,v=tuple(G.A[i]),tuple(G.A[j]); E.append((u,v,[u]+list(c)+[v],{'type':'Major Highway','ek':1})); print('ek',c[0],round(di,1),'km',c[-1],round(dj,1),'km')
    # ülke
    dg=list({e[0] for e in E}|{e[1] for e in E}); U=dict(zip(dg,K.ulke(np.array(dg))))
    n0=len(E); out=[]; kes=collections.Counter()
    for e in E:
        a,b=U[e[0]],U[e[1]]
        if a!=b:
            p=frozenset((a,b))
            if p in kapali: kes['-'.join(sorted(p))]+=1; continue
            if p==frozenset(('GE','RU')) and not (44.45<e[0][0]<44.9): kes['GE-RU']+=1; continue
        out.append(e)
    print('kapalı sınırda kesilen',dict(kes)); return out,U
