const $=id=>document.getElementById(id), r1=x=>Math.round((x+1e-9)*10)/10, D={};
const EL=['Địa lí','GD Kinh tế và PL','Vật lí','Hóa học','Sinh học','Công nghệ','Tin học'];
let tc=['Vật lí','Hóa học','Sinh học','Tin học'];
for(let i=6;i<=12;i++)$('lop').add(new Option('Lớp '+i,i));
$('lop').value=10;
const subjects=()=>+$('lop').value<10?['Toán','Ngữ văn','Tiếng Anh','GD công dân','Lịch sử và Địa lí','Khoa học tự nhiên','Công nghệ','Tin học']:['Toán','Ngữ văn','Tiếng Anh','Lịch sử','GD Quốc phòng',...tc];
const get=s=>(D[$('lop').value+s]??=[{tx:'',gk:'',ck:''},{tx:'',gk:'',ck:''}]);
const num=v=>{const n=Number(String(v).replace(',','.'));return String(v).trim()!==''&&n>=0&&n<=10?n:null};
function sem(h,ck){
  const tx=h.tx.trim().split(/[\s;]+/).map(num),g=num(h.gk),c=ck??num(h.ck);
  if(tx.includes(null)||g===null||c===null)return null;
  return r1((tx.reduce((a,b)=>a+b,0)+2*g+3*c)/(tx.length+5));
}
const year=(a,b)=>a===null||b===null?null:r1((a+2*b)/3);
function rank(v){
  const n=x=>v.filter(y=>y>=x).length, all=x=>v.every(y=>y>=x), ok=$('nx').checked;
  if(ok&&all(6.5)&&n(8)>=6)return'Tốt';
  if(ok&&all(5)&&n(6.5)>=6)return'Khá';
  if(n(5)>=6&&all(3.5))return'Đạt';
  return'Chưa đạt';
}
function draw(){
  const L=+$('lop').value,h=+$('hk').value;
  $('chon').innerHTML=L>9?'<b>Chọn đúng 4 môn:</b>'+EL.map(s=>`<label><input type="checkbox" value="${s}" ${tc.includes(s)?'checked':''}>${s}</label>`).join(''):'';
  $('bang').innerHTML=subjects().map(s=>{const d=get(s)[h];return`<tr data-s="${s}"><th>${s}</th>${['tx','gk','ck'].map(k=>`<td><input class="${k}" data-k="${k}" value="${d[k]}" inputmode="decimal" aria-label="${s} ${k}"></td>`).join('')}<td class="mm"><input data-k="mt" value="${d.mt??''}" inputmode="decimal" placeholder="VD: 8" aria-label="${s} điểm trung bình mong muốn"></td><td></td><td></td><td></td></tr>`}).join('');
  calc();
}
function goal(tr,h){
  const g=tr.querySelector('.gk'),c=tr.querySelector('.ck'),t=num(h.mt??'');
  [g,c].forEach(e=>{e.placeholder='';e.title=''});
  const empty=[g,c].filter(e=>!e.value.trim());
  if(t===null||!empty.length||!h.tx.trim())return;
  let i=0,v=null;
  for(;i<=100;i++){const x=String(i/10);v=sem({tx:h.tx,gk:h.gk.trim()||x,ck:h.ck.trim()||x});if(v===null)return;if(v>=t)break}
  empty.forEach(e=>{e.placeholder=i>100?'Khó đạt':'≈ '+(i/10).toFixed(1);e.title=i>100?'Điểm 10 vẫn chưa đạt mục tiêu':'Điểm cần đạt'});
}
function calc(){
  const S=subjects(),a=[],b=[],y=[];
  [...$('bang').rows].forEach(tr=>{
    const d=get(tr.dataset.s),p=sem(d[0]),q=sem(d[1]),c=year(p,q);
    [p,q,c].forEach((v,i)=>tr.cells[5+i].textContent=v===null?'–':v.toFixed(1));
    goal(tr,d[+$('hk').value]);
    if(p!==null)a.push(p); if(q!==null)b.push(q); if(c!==null)y.push(c);
  });
  const full=v=>v.length==S.length, out=[];
  if(S.length!=(+$('lop').value<10?8:9))out.push('Hãy chọn đúng 4 môn tự chọn.');
  else{
    if(full(a))out.push('HK1: '+rank(a));
    if(full(b))out.push('HK2: '+rank(b));
    if(full(y)){const hl=rank(y),g=hl=='Tốt'&&$('rl').value=='Tốt';
      out.push('Cả năm: '+hl+(g?(y.filter(v=>v>=9).length>=6?' 🏆 Học sinh Xuất sắc':' 🌟 Học sinh Giỏi'):''));}
  }
  $('kq').textContent=out.join(' | ')||'Nhập đủ điểm các môn để xem xếp loại.';
  assess();
}
function assess(){
  const m=$('mt').value,T={k:6.5,g:8,x:9}[m],floor={k:5,g:6.5,x:6.5}[m];
  const list=subjects().map(s=>{const d=get(s),p=sem(d[0]),q=sem(d[1]);return{s,d,p,q,now:year(p,q)??q??p}}).filter(o=>o.now!==null).sort((x,y)=>x.now-y.now);
  const need=(o,t)=>{for(let i=0;i<=100;i++){const q=sem(o.d[1],i/10);if(q===null)return'nhập HK2 thường xuyên và giữa kì để tính';if(year(o.p,q)>=t)return'cần cuối kì 2 từ '+(i/10).toFixed(1)}return'không đạt được mốc này dù cuối kì 10'};
  $('dg').innerHTML=list.length?'<b>Ưu tiên ôn (thấp nhất trước):</b><ul>'+list.slice(0,4).map(o=>`<li>${o.s}: ${o.now.toFixed(1)}. Để đạt ${T}: ${o.p===null?'cần điểm HK1':need(o,T)}</li>`).join('')+`</ul><small>Mục tiêu này cần ít nhất 6 môn từ ${T}, mọi môn từ ${floor}${m=='k'?'':', học lực và rèn luyện Tốt'}${m=='x'?' (Tốt: mọi môn từ 6.5 và 6 môn từ 8)':''}.</small>`:'Chưa có điểm để đánh giá.';
}
let tm;
function fun(v){
  if(v===null)return;
  $('toast').textContent=v==10?'Tuyệt đối! Cho xin vía 🤩':v>=8?'Xịn quá, giữ phong độ nhé 🚀':v>=6.5?'Ổn áp! Thêm chút nữa là bứt phá 💪':v>=5?'Qua rồi, lần sau mình lên tiếp 🌱':'Không sao, biết chỗ yếu là bước đầu 🤝';
  $('toast').classList.add('on');clearTimeout(tm);tm=setTimeout(()=>$('toast').classList.remove('on'),2200);
  if(v>=9)for(let i=0;i<24;i++){const e=document.createElement('span');e.className='fx';e.textContent=['✨','🎉','🍀','💎'][i%4];e.style.left=Math.random()*96+'vw';e.style.animationDelay=Math.random()+'s';document.body.append(e);setTimeout(()=>e.remove(),3200)}
}
$('bang').addEventListener('input',e=>{get(e.target.closest('tr').dataset.s)[+$('hk').value][e.target.dataset.k]=e.target.value;calc()});
$('bang').addEventListener('change',e=>{if(!['tx','mt'].includes(e.target.dataset.k))fun(num(e.target.value))});
$('chon').addEventListener('change',e=>{if(e.target.checked&&tc.length>=4){e.target.checked=false;return}tc=e.target.checked?[...tc,e.target.value]:tc.filter(s=>s!=e.target.value);draw()});
['lop','hk'].forEach(i=>$(i).onchange=draw);
['rl','nx','mt'].forEach(i=>$(i).onchange=calc);
$('tim').onclick=()=>{$('tim').href='https://www.google.com/search?q='+encodeURIComponent(`đề thi và ma trận đề ${$('mon').value} ${$('tinhTP').value}`)};
draw();

function addTX(){const n=$('qTX').children.length+1,e=document.createElement('input');e.placeholder='TX '+n;e.setAttribute('aria-label','TX '+n);e.inputMode='decimal';$('qTX').append(e)}
for(let i=0;i<5;i++)addTX();
$('qThem').onclick=addTX;
$('qBot').onclick=()=>{if($('qTX').children.length>1)$('qTX').lastChild.remove()};
$('qLoai').onchange=()=>{const c=$('qLoai').value=='cn';$('qHK').hidden=c;$('qCN').hidden=!c};
const show=(so,tt,dn,tip)=>{$('qSo').textContent=so;$('qTT').textContent=tt;$('qDN').textContent=dn;$('qTip').textContent='💡 '+tip};
$('qTinh').onclick=()=>{
  const cn=$('qLoai').value=='cn',mt=num($('qMT').value);
  $('qM').textContent=mt===null?'—':mt.toFixed(1);
  let kq,dn;
  if(cn){const a=num($('q1').value),b=num($('q2').value);kq=year(a,b);dn='HK1, HK2'}
  else{
    const tx=[...$('qTX').children].map(e=>e.value.trim()).filter(Boolean),h={tx:tx.join(' '),gk:$('qGK').value,ck:$('qCK').value};
    if(tx.some(v=>num(v)===null))return show('—','Điểm chưa hợp lệ','—','Nhập số từ 0 đến 10.');
    if(!tx.length)return show('—','Thiếu điểm','—','Cần ít nhất một điểm thường xuyên.');
    kq=sem(h);dn=tx.length+' TX, giữa kỳ, cuối kỳ';
    if(!h.ck.trim()&&mt!==null&&num(h.gk)!==null){
      let i=0;while(i<=100&&sem(h,i/10)<mt)i++;
      return show('—','Chưa có điểm cuối kỳ',tx.length+' TX, giữa kỳ',i>100?'Cuối kỳ 10 vẫn chưa đạt mục tiêu này.':'Cần cuối kỳ từ '+(i/10).toFixed(1)+' để đạt mục tiêu.');
    }
  }
  if(kq===null)return show('—','Thiếu hoặc sai điểm','—','Kiểm tra lại các ô, điểm từ 0 đến 10.');
  show(kq.toFixed(1),($('qTen').value||'Môn học')+': '+(cn?'cả năm':'học kỳ'),dn,mt===null?'Đặt mục tiêu để biết còn cách bao xa.':kq>=mt?'Bạn đã đạt mục tiêu, giữ phong độ nhé!':'Còn thiếu '+(mt-kq).toFixed(1)+' điểm so với mục tiêu.');
  fun(kq);
};
$('qMoi').onclick=()=>{document.querySelectorAll('#nhanh input').forEach(e=>e.value='');show('—','Chưa có dữ liệu','—','Nhập điểm để nhận gợi ý học tập.');$('qM').textContent='—'};
$('qCopy').onclick=async()=>{let m='Đã sao chép kết quả';try{await navigator.clipboard.writeText($('qTT').textContent+' - '+$('qSo').textContent)}catch{m='Trình duyệt không cho sao chép'}$('toast').textContent=m;$('toast').classList.add('on');setTimeout(()=>$('toast').classList.remove('on'),2000)};

// Khung Green AI: chỉ mở và đóng, chưa kết nối AI
(()=>{
const toggle=open=>{$('gai').hidden=!open;$('gaiBtn').setAttribute('aria-expanded',open)};
$('gaiBtn').onclick=()=>toggle($('gai').hidden);
$('gaiClose').onclick=()=>toggle(false);
$('gaiForm').onsubmit=e=>e.preventDefault();
$('gai').onkeydown=e=>{if(e.key=='Escape')toggle(false)};
document.querySelector('nav a[href="#ai"]').onclick=e=>{e.preventDefault();toggle(true)};
})();
