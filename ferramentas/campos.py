"""Campos habituais dos clubes: base/campos.json -> campos.json (por sigla de equipa).
Cada clube: [campo, localidade, relvado ou null, [siglas que lá jogam], [siglas do mesmo clube noutros escalões]].
As segundas aparecem na página como "campo principal do clube", com aviso para confirmar."""
import json,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A=lambda f:json.load(open(os.path.join(R,f)))
T=set()
for f in 'dados nacional feminino femjovem sub23 sub19 sub19b sub17 sub17b sub15 sub15b'.split():
    for p in A(f+'.json')['provas']:T|=set(p['equipas'])
o={}
for c,l,r,a,b in A('base/campos.json')['clubes']:
    for n,L in((0,a),(1,b)):
        for t in L:
            assert t in T,'sigla desconhecida: '+t
            assert t not in o,'sigla repetida: '+t
            o[t]=[c if not l or l in c else c+', '+l,r,n]
json.dump(o,open(os.path.join(R,'campos.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(o),'equipas com campo')
