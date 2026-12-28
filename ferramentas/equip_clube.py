'''Equipamentos confirmados por clube: base/equipamentos_clube.json -> todas as equipas do clube, em todas as provas.
Corre no fim de tudo (campos.py chama-o) e vale mais do que os outros ficheiros de equipamentos. As equipas com "kit" já copiam de outra.'''
import json,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def aplica():
    C=json.load(open(os.path.join(R,'base/equipamentos_clube.json'),encoding='utf-8'));Q={}
    for c in C:
        for t in c['siglas']:
            assert t not in Q,'sigla repetida: '+t
            Q[t]=c
    n=set()
    for f in 'dados nacional feminino femjovem sub23 sub19 sub19b sub17 sub17b sub15 sub15b'.split():
        p=os.path.join(R,f+'.json');a=open(p,encoding='utf-8').read();d=json.loads(a)
        for q in d['provas']:
            for t,e in q['equipas'].items():
                if t in Q and not e.get('kit'):
                    n.add(t);e.update({k:Q[t][k] for k in('equipamentos','marca','equip_nota')})
        i=1 if '\n ' in a[:200] else None
        open(p,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=i,separators=None if i else (',',':'))+('\n' if a.endswith('\n') else ''))
    print(len(C),'clubes com equipamento confirmado,',len(n),'equipas; sem prova:',sorted(set(Q)-n))
if __name__=='__main__':aplica()
