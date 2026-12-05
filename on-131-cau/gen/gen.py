import sys,json,base64
sys.path.insert(0,'/home/claude/build/gen')
from meta import M
L=json.load(open('/tmp/all131.json'))
C={'rules':'Chương I · Quy định chung & quy tắc giao thông','culture':'Văn hóa & đạo đức người lái xe','drivingTechnique':'Kỹ thuật lái xe','structureRepair':'Cấu tạo & sửa chữa','signs':'Báo hiệu đường bộ','scenario':'Sa hình & xử lý tình huống'}
red={13,18,44,46,51,66,109,145,151,152,171,235,272,274,427,469,490,513,536,578}
out=[];imgs={}
for x in L:
    n=x['n']
    if n in red: continue
    why,tip,props,labs=M[n]
    ans=x['a']
    if n==301: x['o']=['Biển 1.','Biển 2.','Biển 1 và biển 3.','Cả ba biển.']
    if n==352: x['o']=['Biển 1.','Biển 2.','Cả hai biển.']
    at=' · '.join(f"{i+1}. {x['o'][i]}" if len(ans)>1 else x['o'][i] for i in ans)
    ch=C[x['cat']] if x['cat']!='signs' or n>=300 else C['structureRepair']
    if x['cat']=='signs' and n<300: ch='Cấu tạo & sửa chữa'
    q=dict(n=n,ch=ch,q=x['q'],opts=x['o'],ans=ans,ansText=at,why=why,tip=tip,spec=dict(props=props,labs=labs),img=bool(x['img']))
    if n in (303,304): q['note']='⚠ Ảnh trong bộ dữ liệu bên thứ ba có thể lệch với ảnh trong app. Nếu khác, tin ảnh trong app.'
    elif x['img']: q['note']='Ảnh câu hỏi là ảnh thật của bộ 600 câu, được dựng lên bảng 3D bên cạnh mô hình xe.'
    out.append(q)
    if x['img']: imgs[n]='data:image/jpeg;base64,'+base64.b64encode(open(f'/home/claude/build/img/{n}.jpg','rb').read()).decode()
open('/home/claude/build/src/data2.js','w').write('export const QS2 = '+json.dumps(out,ensure_ascii=False)+';\n')
open('/home/claude/build/imgs.js','w').write('window.__IMG='+json.dumps(imgs)+';')
print(len(out),len(imgs))
