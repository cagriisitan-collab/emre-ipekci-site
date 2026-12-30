"""Liman adlarının görünen yazımı: Türkçede yerleşmiş adlar, yerel harfler, sondaki "Harbour / Ko / Hang" ekleri.
Kaynaktaki ad arama anahtarı olarak kalır; "Kerkira" yazan da Korfu'yu bulur."""
import re
AD={}
for s in '''GRCFU Korfu|GRGPA Patras|GRAXD Dedeağaç|GRMJT Midilli|GRKAR Karlovasi|GRSDH Suda|GRHER Kandiye|GRRHO Rodos|GRLVR Aliveri|CYLCA Larnaka|ROGAL Galați
UAODS Odessa|UAILK Çornomorsk|UAYZE Pivdennıy|UANLV Mıkolayiv|UAKHE Herson|UABGD Akkerman|UASVP Sivastopol|UAFEO Kefe|UAKEH Kerç
RUARH Arhangelsk|RURND Rostov-na-Donu|RUMAG Magadan|RUNJK Nahodka|RUVYP Vostoçnıy|RUSAK Aleksandrovsk-Sahalinskiy|RUVYS Vısotsk|RUVYG Vıborg|RUKDT Kronştadt|RUKHO Holmsk
LBKYE Trablusşam|ILETH Eylat|EGSUZ Süveyş|EGADA Adabiye|EGISM İsmailiye|EGAAC Ariş|EGSGA Safaga|EGSKT Sidi Kerir|EGRSH Ras Şukeyr|LYTIP Trablus|LYMBR Brega|LYZAW Zaviye|LYTOB Tobruk
TNSFA Sfaks|TNSUS Susa|TNBIZ Bizerte|MAPTM Tanca Med|MATNG Tanca|SARTA Ras Tanura|SAGIZ Cizan|YEHOD Hudeyde|YEMOK Moha|YEZAM Mukalla|OMKHS Hasab|OMMFH Mina el-Fahl
AESHJ Şarika|AEQIW Ümmü'l-Kayveyn|AEDXB Dubai|AEAUH Abu Dabi|AEJED Ruveys|AEJAZ El Cezire|BHAMH Manama|IQBSR Basra|IRBSR Şehit Recai|IRMRX Mahşehr|IRBUZ Buşehr|IRKHO Hürremşehr|IRSXI Sirri Adası
ERMSW Massava|SDSSD Sevakin|SOMGQ Mogadişu|SOBSA Bosaso|ITPMO Palermo|ITQOS Oristano|ITVDL Vado Ligure|ITSIR Siraküza|ITRPT Riposto|HROMI Omišalj|HRSIB Šibenik
FRDKK Dunkerque|FRURO Rouen|FRCFR Caen|FRCER Cherbourg|FRBES Brest|FRAJA Ajaccio|FRSNR Saint-Nazaire|FRLSO Les Sables-d'Olonne|FRSET Sète|FRFEC Fécamp
ESPAS Pasajes|ESGIJ Gijón|ESAVS Avilés|ESLCG La Coruña|ESAGP Málaga|ESCAD Cádiz|ESLEI Almería|ESCRS Carboneras|PTSET Setúbal
DELBC Lübeck|DETRV Lübeck-Travemünde|DEECK Eckernförde|DEGLU Glückstadt|DEBUZ Bützfleth|NLIJM IJmuiden|BEBRU Brüksel|BEGNE Gent
DKRNN Rønne|DKKRR Korsør|DKNVD Næstved|DKSBK Stubbekøbing|DKNYF Nykøbing|DKSAX Sakskøbing|DKRKB Rudkøbing|DKFAA Faaborg|DKSGD Sønderborg|DKAAB Aabenraa|DKAAL Aalborg|DKSKA Skagen
SEMMA Malmö|SEVVK Västervik|SENRK Norrköping|SEOXE Oxelösund|SESOE Södertälje|SENYN Nynäshamn|SEGVX Gävle|SEHND Härnösand|SEOER Örnsköldsvik|SEUME Umeå|SEPIT Piteå|SELLA Luleå|SESOL Sölvesborg|SESOO Söderhamn|SESSR Skutskär|SEFSD Fårösund|SEAHU Åhus
NOVDS Vadsø|NOBJF Båtsfjord|NOVAO Vardø|NOHVG Honningsvåg|NOTOS Tromsø|NOSVJ Svolvær|NOAES Ålesund|NOMAY Måløy|NOKAR Kårstø|NOFFD Flekkefjord|NOSAD Sandefjord|NOHRS Harøysund|NOORS Ørsta
FIMTY Mäntyluoto|FITAI Ekenäs|FIUTO Utö|EESLM Sillamäe|EEMUG Muuga|EEPLS Paldiski|EEPRN Pärnu|LVLPX Liepāja|PLGDN Gdańsk|PLSWI Świnoujście|ISREY Reykjavík|ISSEY Seyðisfjörður
GBLON Londra|GBHUL Hull|GBSVZ St. Mary's|INCOK Kochi (Cochin)|MMBSX Pathein|MYBTU Bintulu|MYSDK Sandakan|MYKUA Kuantan|VNBNO Cam Ranh|CNSTG Shantou|CNHNK Wuhan (Hankou)|CNLKU Longkou|CNFAN Fangchenggang
TWHUN Hualien|TWSUO Suao|TWTPE Taipei|TWMZG Penghu|KPCHO Chongjin|JPNIH Niigata (Doğu)|JPISI Ishikari|JPSBS Shibushi|JPHIJ Hiroşima|IDUPG Makassar|PHBTG Batangas|USAXK Adak|CAQUE Québec|CASEI Sept-Îles|CATRR Trois-Rivières|CABKN Liverpool (Nova Scotia)|CACPT Saint John
CUMOA Moa|CUGUB Guantanamo|CUSDT Sagua de Tánamo|VEAMY Amuay|PEMRI Matarani|CLZAL Valdivia|CLARI Arica|BRAJU Aracaju|BRIOS Ilhéus|BRMCZ Maceió|BRSSO São Sebastião|BRSFS São Francisco do Sul|BRVIX Vitória|BRBEL Belém|MXMZT Mazatlán|MZMZQ Moçambique|VGRAD Road Town|VEPHO Puerto de Hierro|HTPAP Port-au-Prince|VEPCZ Puerto La Cruz'''.replace('\n','|').split('|'):
    k,a=s.split(' ',1); assert k not in AD,k; AD[k]=a
ADDAN={'Wu Hu':'Wuhu','Tg. Sorong':'Sorong','Moulmein Harbor':'Mawlamyine','Senbong':'Sonbong','Porto De Mucuripe':'Fortaleza (Mucuripe)','Port Du Havre-Antifer':'Le Havre-Antifer','Dnipro-Buzkyy':'Dnipro-Buzkıy'}
KUCUK=re.compile(r"(?<=\w) (De|Di|Do|Du|Del|Dos|Das|La|Le|Upon|In|Of|Au|Aux|Na)(?= )")
def duzgun(kod,ad):
    if kod in AD: return AD[kod]
    if ad in ADDAN: return ADDAN[ad]
    a=re.sub(r'\s+',' ',ad).strip()
    if kod[:2]=='JP': a=re.sub(r' (Ko|Wan)$','',a)
    if kod[:2] in('KR','KP'): a=re.sub(r' Hang$','',a)
    if kod[:2] in('CN','TW'): a=re.sub(r' (Gang|Kang)$','',a)
    if a!='Dutch Harbor': a=re.sub(r' (Harbor|Harbour)$','',a)
    a=re.sub(r'^(Port Of|Porto Di|Porto De|Puerto De|Rada De|Rade De|Bahia De) (?=[A-Z])','',a) if a not in('Porto De Haina',) else a
    return KUCUK.sub(lambda m:' '+m[1].lower(),a)
