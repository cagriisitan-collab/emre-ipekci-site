"""Eurostat SeaRoute ağından deniz yolu ağı. Önce 0,05 derecelik kara-deniz ızgarası, sonra limanlar ve küçültme."""
import os,pickle,numpy as np
from liman_bagla import hazir
if not os.path.exists('izgara.npz'):
    ok,bedel,ix=hazir(); np.savez_compressed('izgara.npz',ok=ok,bedel=bedel,iy=ix[0],ix=ix[1])
from deniztum import tum
pickle.dump(tum(50),open('deniz4_50.pkl','wb'))
