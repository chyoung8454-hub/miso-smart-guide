'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const cats={s:['갤럭시 S 시리즈','플래그십 스마트폰'],a:['갤럭시 A 시리즈','합리적인 실속형 스마트폰'],z:['갤럭시 Z 시리즈','접고 펼치는 새로운 경험'],i:['APPLE 아이폰','iPhone 라인업'],net:['인터넷 · TV 지원금','우리 집 통신비 상담'],sale:['이달의 특가','매장 특별 혜택']};
let state={page:'home',id:'',color:0,storage:0,view:'back',carrier:'미정',speed:'미정',tv:'미정'};
const icons={net:'<svg viewBox="0 0 180 100" aria-hidden="true"><rect x="22" y="10" width="110" height="66" rx="7" fill="#263f66"/><rect x="28" y="16" width="98" height="54" rx="3" fill="#bad6fa"/><path d="M77 76v12m-23 0h46" stroke="#263f66" stroke-width="5" stroke-linecap="round"/><rect x="110" y="61" width="55" height="23" rx="6" fill="#fff" stroke="#6b91c3"/><circle cx="151" cy="72" r="3" fill="#32ae85"/><path d="M137 49q9-9 18 0m-14 5q5-5 10 0" fill="none" stroke="#346ed3" stroke-width="3" stroke-linecap="round"/></svg>',sale:'<svg viewBox="0 0 180 100" aria-hidden="true"><path d="M48 36h85v52H48z" fill="#d89053"/><rect x="40" y="26" width="101" height="16" rx="5" fill="#edb274"/><path d="M84 26v62h13V26" fill="#fff2d5"/><path d="M90 27C48 24 64-5 80 10L90 27c40-3 25-32 10-17z" fill="none" stroke="#b76a35" stroke-width="6"/><path d="M150 12v18m-9-9h18M31 50v14m-7-7h14" stroke="#ca8652" stroke-width="3" stroke-linecap="round"/></svg>'};
let selectedIds=[], diffOnly=false, compareFilter='all';

// V0.3: transparent, local rule-based recommendations (no personal data).
const USES=[
 {id:'value',title:'가성비 중시',desc:'가격 부담을 줄이고 싶어요',icon:'wallet'},
 {id:'photo',title:'사진·동영상 촬영',desc:'여행, 가족, 일상 촬영',icon:'camera'},
 {id:'game',title:'모바일 게임',desc:'부드러운 화면과 성능',icon:'game'},
 {id:'video',title:'유튜브·영상 시청',desc:'큰 화면으로 편하게 감상',icon:'play'},
 {id:'basic',title:'전화·카카오톡',desc:'일상에 필요한 기본 기능',icon:'chat'},
 {id:'work',title:'업무용 휴대폰',desc:'문서, 메일, 메모, 연락',icon:'case'}
];
const usePaths={wallet:'<rect x="4" y="6" width="24" height="21" rx="4"/><path d="M5 8V5l18-3v4M28 13h-8a4 4 0 0 0 0 8h8"/><circle cx="21" cy="17" r=".8"/>',camera:'<path d="M4 10h6l3-5h7l3 5h5v17H4z"/><circle cx="16" cy="18" r="6"/>',game:'<path d="M9 9h14c4 0 7 4 7 12 0 5-3 7-6 3l-4-4h-8l-4 4c-3 4-6 2-6-3 0-8 3-12 7-12zM7 15h8m-4-4v8"/><circle cx="23" cy="14" r="1"/><circle cx="26" cy="18" r="1"/>',play:'<rect x="3" y="6" width="26" height="20" rx="5"/><path d="m13 11 9 5-9 5z"/>',chat:'<path d="M28 14c0 7-6 11-13 11H8l-5 4 2-8a12 12 0 1 1 23-7z"/><path d="M10 14h12m-12 5h7"/>',case:'<rect x="3" y="10" width="26" height="18" rx="4"/><path d="M11 10V5h10v5M3 17h26m-15-1v4h4v-4"/>'};
function useIcon(key){return `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${usePaths[key]||usePaths.chat}</svg>`}
let useSelected=new Set(), detailOrigin='', saleCarrier='SK';
const useNames=()=>USES.filter(u=>useSelected.has(u.id)).map(u=>u.title);
function recommendPlan(ids=useSelected){const has=k=>ids.has(k),value=has('value'),photo=has('photo'),game=has('game'),performance=photo||game;let main,extra=[],title,description;
 if(value){main=performance||has('video')||has('work')?['a37','a17']:['a17','a37'];title='가성비를 우선한 갤럭시 A 시리즈';description='실속형 모델부터 추천합니다. 실제 구매 가격은 직원 상담에서 확인해 주세요.';if(performance){extra=photo?['s26-ultra','s26-plus','s26']:['s26-plus','s26-ultra','s26'];description+=' 사진·게임 성능도 중요하므로 S 시리즈를 별도 대안으로 보여드립니다.'}}
 else if(performance){main=photo?['s26-ultra','s26-plus','s26']:['s26-plus','s26-ultra','s26'];title='성능을 우선한 갤럭시 S 시리즈';description=photo&&game?'사진·동영상 촬영과 게임을 함께 고려한 프리미엄 모델입니다.':photo?'사진·동영상 촬영에 중점을 둔 프리미엄 모델입니다.':'모바일 게임과 화면 활용을 고려한 프리미엄 모델입니다.'}
 else if(has('work')){main=has('video')?['s26-plus','s26','a37']:['s26','s26-plus','a37'];title='업무와 일상에 어울리는 휴대폰';description='휴대성, 화면 크기와 실속형 선택지를 함께 고려했습니다.'}
 else if(has('video')){main=['a37','s26-plus','a17'];title='영상 감상에 어울리는 휴대폰';description='넓은 화면을 중심으로 실속형과 프리미엄 모델을 골랐습니다.'}
 else if(has('basic')){main=['a17','a37','s26'];title='일상 사용에 어울리는 휴대폰';description='전화와 카카오톡 중심의 기본 사용을 고려했습니다.'}
 else {main=[];title='사용 목적을 선택해 주세요';description=''}
 return {main,extra,title,description};
}
function recommendReason(p){const ids=useSelected, perf=ids.has('photo')||ids.has('game');switch(p.id){case'a17':return perf?'가격 부담을 줄이는 기본형 · 고사양 게임과 전문 촬영에는 한계가 있을 수 있어요.':'전화·카카오톡 등 기본 기능을 위한 실속형 선택지.';case'a37':return perf?'가성비를 우선하면서 촬영과 화면 활용도 함께 고려한 실속형. 고사양 게임은 S 시리즈와 비교해 보세요.':'실속형 라인업에서 넓고 부드러운 화면과 일상 활용을 고려한 선택지.';case's26-ultra':return ids.has('photo')?'카메라와 고성능 작업을 중시할 때 살펴볼 프리미엄 모델.':'고성능 작업과 큰 화면을 중시하는 분께 추천.';case's26-plus':return '큰 화면으로 게임·영상·문서를 편하게 보고 싶은 분께 추천.';case's26':return '프리미엄 성능과 휴대성을 함께 고려하는 분께 추천.';default:return p.desc}}
function recommendBanner(){return `<button class="recommend-banner" data-go="recommend"><span class="rec-banner-icon">${useIcon('camera')}<span>✦</span></span><span class="rec-banner-copy"><small>SMART PICK · 나만의 맞춤 추천</small><strong>나에게 맞는 휴대폰 찾기</strong><span>평소 사용 목적을 선택하면 알맞은 기종을 추천해 드려요.</span></span><span class="rec-banner-cta">추천받기 <b>›</b></span></button>`}
function recommendation(){return head('휴대폰을 주로 어떻게 사용하시나요?','해당되는 항목을 모두 선택해 주세요. 여러 개를 선택할 수 있습니다.')+`<section class="panel rec-panel"><div class="rec-step"><span class="tag">SMART PICK · STEP 01</span><span>복수 선택 가능</span></div><div class="use-grid">${USES.map(u=>`<button class="use-card ${useSelected.has(u.id)?'chosen':''}" data-use="${u.id}" aria-pressed="${useSelected.has(u.id)}"><span class="use-check">${useSelected.has(u.id)?'✓':'＋'}</span><span class="use-icon">${useIcon(u.icon)}</span><strong>${u.title}</strong><small>${u.desc}</small></button>`).join('')}</div><div class="rec-rule"><b>추천 기준</b> 가성비를 선택하면 A 시리즈를 먼저, 사진·게임 성능도 선택하면 S 시리즈를 대안으로 안내합니다.</div><div class="rec-bottom"><div><b>${useSelected.size}개 선택</b><p>${useSelected.size?useNames().join(' · '):'원하는 항목을 1개 이상 선택해 주세요.'}</p></div><button class="secondary" data-use-reset ${useSelected.size?'':'disabled'}>초기화</button><button class="primary" data-go="recommend-results" ${useSelected.size?'':'disabled'}>맞춤 추천 보기 ›</button></div></section>`}
function recCards(ids,alternate=false){return `<div class="rec-products ${ids.length===2?'two':''}">${ids.map((id,i)=>{const p=PRODUCTS.find(x=>x.id===id);return `<article class="rec-product ${i===0&&!alternate?'top-pick':''}" data-rec-model="${p.id}"><span class="rec-rank">${alternate?'성능 대안':i===0?'01 · 우선 추천':String(i+1).padStart(2,'0')+' · 함께 보기'}</span>${preview(p,p.colors.find(c=>c.image)||p.colors[0])}<h3>${p.name}</h3><p>${recommendReason(p)}</p><div class="rec-spec">${p.screen} · ${p.weight}</div><button class="primary" data-detail="${p.id}">색상 · 상세 스펙 보기 ›</button>${compareButton(p)}</article>`}).join('')}</div>`}
function recommendationResults(){if(!useSelected.size)return recommendation();const r=recommendPlan();return head('고객님을 위한 맞춤 추천','선택하신 사용 목적을 기준으로 추천한 모델입니다.','recommend')+`<section class="rec-result-head"><div class="rec-step"><span class="tag">SMART PICK · STEP 02</span><button class="secondary" data-go="recommend">선택 수정 ›</button></div><div class="rec-chips">${useNames().map(n=>`<span>${n}</span>`).join('')}</div><h2>${r.title}</h2><p>${r.description}</p></section>${recCards(r.main)}${r.extra.length?`<div class="sectionbar rec-alt-head"><h2>사진·게임 성능도 중요하다면?</h2><span>별도 성능 대안</span></div>${recCards(r.extra,true)}`:''}<section class="panel rec-actions"><div><h2>추천 모델을 비교해 보세요</h2><p>비교 버튼은 현재 비교 목록을 우선 추천 모델로 교체합니다.</p></div><button class="secondary" data-rec-compare>추천 기종으로 비교 ›</button><button class="primary" data-consult="recommend">추천 결과로 상담하기 ›</button></section><p class="fine">사용 목적에 따른 매장 설정 추천입니다. 실제 가격·재고·게임별 성능은 확인이 필요합니다. 아이폰과 Z 시리즈는 메인 상품 메뉴에서 별도로 확인할 수 있습니다.</p>`}

let svgCounter=0;
function phone(p,c,view='back'){
 const k=p.kind,fold=k==='fold',flip=k==='flip',apple=k.startsWith('apple'),ultra=k==='ultra',front=view==='front';
 const w=fold?180:flip?106:ultra?101:94,h=fold?151:flip?196:202,x=(260-w)/2,y=(240-h)/2,r=ultra?10:fold?13:17;
 const uid=++svgCounter;
 const g=`<defs><linearGradient id="shell${uid}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="${c.hex}"/><stop offset="1" stop-color="#111" stop-opacity=".35"/></linearGradient><linearGradient id="wall${uid}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#111d38"/><stop offset=".5" stop-color="${c.hex}"/><stop offset="1" stop-color="#526da3"/></linearGradient></defs>`;
 let inner=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c.hex}" stroke="#858b95" stroke-width="1.4"/><rect x="${x+1.5}" y="${y+1.5}" width="${w-3}" height="${h-3}" rx="${r-1}" fill="url(#shell${uid})" opacity=".48"/>`;
 const lens=(cx,cy,rr=10)=>`<circle cx="${cx}" cy="${cy}" r="${rr}" fill="#222630" stroke="#989ca8" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${rr-3}" fill="#0a0e16"/><circle cx="${cx-2}" cy="${cy-2}" r="${rr*.28}" fill="#4c6790" opacity=".85"/>`;
 if(front||fold){inner+=`<rect x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" rx="${r-4}" fill="#10141b"/><rect x="${x+7}" y="${y+7}" width="${w-14}" height="${h-14}" rx="${r-6}" fill="url(#wall${uid})"/><path d="M${x+9} ${y+h-20} Q${x+w*.75} ${y+h*.34} ${x+w-8} ${y+15} L${x+w-8} ${y+h-15} Q${x+w*.5} ${y+h-5} ${x+9} ${y+h-20}" fill="#fff" opacity=".17"/>${fold?`<path d="M130 ${y+6}V${y+h-6}" stroke="#111" opacity=".24"/>`:apple?`<rect x="118" y="${y+12}" width="24" height="7" rx="4" fill="#111"/>`:`<circle cx="130" cy="${y+13}" r="3" fill="#111"/>`}`;
 if(fold&& !front){inner+=`<rect x="${x+w-53}" y="${y+8}" width="45" height="${h-16}" rx="9" fill="${c.hex}"/>${lens(x+w-39,y+23,8)}${lens(x+w-39,y+44,8)}${p.id==='fold8u'?lens(x+w-39,y+65,8):''}`;}
 }else if(flip){inner+=`<rect x="${x+6}" y="${y+7}" width="${w-12}" height="80" rx="13" fill="#161e2b"/><rect x="${x+12}" y="${y+13}" width="${w-24}" height="65" rx="9" fill="url(#wall${uid})"/>${lens(x+18,y+23,8)}${lens(x+38,y+23,8)}<path d="M${x} ${y+h/2}h${w}" stroke="#6d7380"/>`;
 }else if(apple){inner+=`<rect x="${x+6}" y="${y+7}" width="${k==='apple3'?w-12:34}" height="${k==='apple3'?56:60}" rx="12" fill="${c.hex}" stroke="#fff" stroke-opacity=".4"/>${lens(x+21,y+22,12)}${lens(x+21,y+49,12)}${k==='apple3'?lens(x+47,y+35,12):''}<circle cx="${x+w-15}" cy="${y+21}" r="4" fill="#f4e8bd"/>`;
 }else{inner+=`<rect x="${x+6}" y="${y+7}" width="29" height="82" rx="14" fill="#000" opacity=".16"/>${(k==='edge'?[0,1]:[0,1,2]).map(i=>lens(x+20,y+21+i*26,10)).join('')}<circle cx="${x+44}" cy="${y+21}" r="3" fill="#f3e5be"/>${ultra?lens(x+47,y+46,7)+lens(x+47,y+68,7):''}`;}
 return `<svg viewBox="0 0 260 240" role="img" aria-label="${p.name} 색상 예시">${g}${inner}</svg>`;
}
function visual(p,c,view='back',remote=true){const url=remote&&view==='back'?c.image:'';return `<div class="visual" data-visual>${phone(p,c,view)}${url?`<img src="${url}" alt="${p.name} ${c.name} 제조사 이미지" referrerpolicy="no-referrer">`:''}<span class="image-status">외형 예시</span></div>`}
function bindImages(){document.querySelectorAll('[data-visual] img').forEach(img=>{const done=()=>{if(img.naturalWidth){img.parentElement.classList.add('loaded');const badge=img.parentElement.querySelector('.image-status');if(badge)badge.textContent=img.parentElement.hasAttribute('data-reference')?'공식 대표 이미지':'공식 이미지';const n=img.parentElement.parentElement.querySelector('.visual-note');if(n)n.textContent='제조사 공식 제품 이미지 · 실제 색상과 차이가 있을 수 있습니다.';}};img.addEventListener('load',done);img.addEventListener('error',()=>img.remove());if(img.complete){if(img.naturalWidth)done();else img.remove();}})}
function preview(p,c){return !c.image&&p.referenceImage?visual(p,{...c,image:p.referenceImage,name:p.referenceCaption},'back').replace('data-visual','data-visual data-reference'):visual(p,c,'back')}
function compareButton(p){const active=selectedIds.includes(p.id);return `<button class="secondary compare-add ${active?'selected':''}" data-pick="${p.id}" aria-pressed="${active}">${active?'✓ 비교에 추가됨':'＋ 비교에 담기'}</button>`}
function notify(msg){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=msg;clearTimeout(window.misoToast);window.misoToast=setTimeout(()=>t.remove(),2300)}
function togglePick(id){if(!PRODUCTS.some(p=>p.id===id))return;if(selectedIds.includes(id))selectedIds=selectedIds.filter(x=>x!==id);else if(selectedIds.length>=3){notify('최대 3개까지 비교할 수 있습니다. 다른 기종을 먼저 빼주세요.');return}else selectedIds.push(id);render()}
function compareToolbar(){return `<div class="compare-toolbar"><div><b>기종 비교</b><span>최대 3개까지 · 다른 시리즈도 비교 가능</span></div><button class="primary" data-go="compare">비교하기 (${selectedIds.length}/3) ›</button></div>`}
function comparison(){const picked=selectedIds.map(id=>PRODUCTS.find(p=>p.id===id)).filter(Boolean), rows=[['화면 크기','screen'],['무게','weight'],['배터리 / 재생 시간','battery'],['메인 카메라','camera'],['프로세서','chip'],['저장 용량','storage'],['통신 방식','network'],['형태','form'],['주요 특징','tag']];const val=(p,k)=>Array.isArray(p[k])?p[k].join(' / '):p[k]||'확인 필요';const filtered=PRODUCTS.filter(p=>compareFilter==='all'||p.cat===compareFilter);return head('스마트폰 한눈에 비교','원하는 기종을 최대 3개까지 선택해 주세요.')+`<section class="panel compare-panel"><div class="compare-intro"><div><span class="tag">SMART COMPARE</span><h2>어떤 차이가 있을까요?</h2><p>갤럭시와 아이폰도 함께 비교할 수 있습니다.</p></div><button class="secondary" data-clear>선택 초기화</button></div><div class="presets"><button data-preset="s26,s26-plus,s26-ultra">S26 시리즈</button><button data-preset="a17,a37">A 시리즈</button><button data-preset="fold8,fold8u,flip8">Z 시리즈</button><button data-preset="ip17,ip18p,ip18pm">아이폰</button></div><div class="slot-grid">${[0,1,2].map(i=>picked[i]?`<div class="slot"><button class="remove" data-pick="${picked[i].id}" aria-label="${picked[i].name} 비교 제외">×</button>${preview(picked[i],picked[i].colors.find(c=>c.image)||picked[i].colors[0])}<b>${picked[i].name}</b><button class="slot-link" data-detail="${picked[i].id}">상세 보기 ›</button></div>`:`<div class="slot vacant"><span>＋</span><b>기종 ${i+1} 선택</b><small>아래에서 모델을 담아주세요</small></div>`).join('')}</div><div class="compare-controls"><b>상세 사양</b><button class="secondary ${diffOnly?'selected':''}" aria-pressed="${diffOnly}" data-diff ${picked.length<2?'disabled':''}>${diffOnly?'✓ ':''}차이점만 보기</button></div>${picked.length>=2?`<div class="table-wrap"><table class="compare-table"><thead><tr><th scope="col">비교 항목</th>${picked.map(p=>`<th scope="col">${p.name}</th>`).join('')}</tr></thead><tbody>${rows.filter(([l,k])=>!diffOnly||new Set(picked.map(p=>val(p,k))).size>1).map(([l,k])=>`<tr><th scope="row">${l}</th>${picked.map(p=>`<td>${val(p,k)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="fine">배터리 용량(mAh)과 제조사 측정 동영상 재생 시간은 직접 비교할 수 없습니다. 화소 수만으로 실제 사진 품질을 판단할 수 없으며 화면 크기는 대각선 기준입니다.</p><button class="primary" data-consult="compare">선택한 기종으로 상담하기 ›</button>`:`<div class="compare-empty">기종을 2개 이상 담으면 상세 비교표가 나타납니다.</div>`}</section><section class="panel pick-panel"><h2>비교할 휴대폰 선택</h2><div class="presets filters">${[['all','전체'],['s','갤럭시 S'],['a','갤럭시 A'],['z','갤럭시 Z'],['i','아이폰']].map(([k,l])=>`<button data-filter="${k}" class="${compareFilter===k?'selected':''}" aria-pressed="${compareFilter===k}">${l}</button>`).join('')}</div><div class="pick-grid">${filtered.map(p=>`<button class="pick-item ${selectedIds.includes(p.id)?'selected':''}" data-pick="${p.id}" aria-pressed="${selectedIds.includes(p.id)}"><span class="pick-mark">${selectedIds.includes(p.id)?'✓':'＋'}</span><span><b>${p.name}</b><small>${p.tag}</small></span></button>`).join('')}</div></section>`}
function go(page,id=''){if(page==='home'){useSelected.clear();detailOrigin='';saleCarrier='SK'}if(page==='detail'){detailOrigin=['recommend-results','sale','compare'].includes(state.page)?state.page:'';}if(page==='detail'){state={...state,page,id,color:0,storage:0,view:'back'}}else{state={...state,page,id:'',carrier:'미정',speed:'미정',tv:'미정'}}const hash=page==='detail'?'detail/'+id:page;if(location.hash!=='#'+hash)location.hash=hash;render();window.scrollTo(0,0)}
function route(){let [page,id]=location.hash.slice(1).split('/');if(page==='detail'&&PRODUCTS.some(p=>p.id===id)){if(state.page!==page||state.id!==id)state={...state,page,id,color:0,storage:0,view:'back'}}else if(page==='home'||page==='compare'||page==='recommend'||page==='recommend-results'||page==='trade'||cats[page])state={...state,page,id:''};else state={...state,page:'home',id:''};render();window.scrollTo(0,0)}
function head(title,subtitle,back='home'){return `<div class="page-head"><button class="back" data-go="${back}" aria-label="이전 화면">‹ 이전</button><div><h1>${title}</h1><p>${subtitle}</p></div></div>`}
function home(){const featured={s:'s26-ultra',a:'a37',z:'fold8',i:'ip18p'};return `<section class="hero"><div><p class="eyebrow">WELCOME TO MISO</p><h1>어떤 상품을<br>찾고 계신가요?</h1><p>원하는 상품을 터치하고 편하게 둘러보세요.</p></div><div class="hero-art">${phone(PRODUCTS[0],PRODUCTS[0].colors[1],'front')}</div></section>${recommendBanner()}<button class="trade-banner" data-go="trade"><span class="trade-emblem">↔</span><span><small>MISO TRADE · 중고폰 매입</small><strong>중고폰 간편 감정</strong><span>내 휴대폰 예상 매입가를 확인해 보세요.</span></span><b aria-hidden="true">›</b></button><div class="sectionbar"><h2>상품 카테고리</h2><span>터치하여 자세히 보기</span></div><div class="menu-grid">${Object.entries(cats).map(([id,c],i)=>`<button class="tile" data-go="${id}"><span class="num">0${i+1} / ${id==='net'?'INTERNET':id==='sale'?'BENEFITS':'MOBILE'}</span><div class="tile-art">${featured[id]?preview(PRODUCTS.find(p=>p.id===featured[id]),PRODUCTS.find(p=>p.id===featured[id]).colors[0]):icons[id]}</div><div class="copy"><h3>${c[0]}</h3><p>${c[1]}</p></div><span class="arrow">›</span></button>`).join('')}</div>${compareToolbar()}<div class="consultbar"><div><b>상품 선택이 어려우신가요?</b><br><span>미소통신 직원에게 편하게 문의해 주세요.</span></div><button class="primary" data-consult="general">직원 상담 안내 ›</button></div>`}
function listing(cat){const list=PRODUCTS.filter(p=>p.cat===cat);return head(cats[cat][0],cats[cat][1]+' · 원하는 모델을 선택해 주세요.')+compareToolbar()+`<div class="products">${list.map(p=>`<article class="product-wrap"><button class="product" data-detail="${p.id}"><span class="tag">${p.tag}</span>${preview(p,p.colors.find(c=>c.image)||p.colors[0])}<div><h3>${p.name}</h3><p>${p.screen} · ${p.weight}</p>${colorSummary(p)}${shortSpecs(p)}</div><span class="arrow">›</span></button>${compareButton(p)}</article>`).join('')}</div><p class="fine">등록 모델은 상품 안내용입니다. 실제 매장 재고 및 개통 가능 여부는 직원에게 문의해 주세요.</p>`}
function detail(p){const c=p.colors[state.color]||p.colors[0];return head(p.name,'색상과 용량을 선택하고 상세 정보를 확인해 보세요.',detailOrigin||p.cat)+`<div class="detail"><section class="gallery">${visual(p,c,state.view)}<div class="visual-note">색상·외형 참고 일러스트 · 실제 제품과 차이가 있을 수 있습니다.</div>${p.referenceImage?`<button class="secondary reference-btn" data-photo="${p.id}">제조사 대표 사진 보기 (${p.referenceCaption}) ›</button>`:""}<button class="secondary reference-btn" data-zoom="${p.id}">현재 이미지 크게 보기 ⛶</button><div class="view-toggle"><button data-view="back" class="${state.view==='back'?'selected':''}" aria-pressed="${state.view==='back'}">제품 / 색상</button><button data-view="front" class="${state.view==='front'?'selected':''}" aria-pressed="${state.view==='front'}">화면 예시</button></div><div class="label">색상 · ${c.name}</div><div class="swatches">${p.colors.map((col,i)=>`<button data-color="${i}" class="swatch ${i===state.color?'selected':''}" aria-pressed="${i===state.color}"><i style="background:${col.hex}"></i>${col.name}</button>`).join('')}</div><p class="fine">색상은 국내 일반 출시 기준이며 매장 재고와 다를 수 있습니다.</p></section><section class="detail-info"><span class="tag">${p.tag}</span><h1>${p.name}</h1><p class="desc">${p.desc}</p>${detailOrigin==='sale'?saleConditions(saleItems(saleCarrier).find(x=>x.id===p.id)):''}<div class="label">저장 용량 선택</div><div class="storage">${p.storage.map((s,i)=>`<button data-storage="${i}" class="${i===state.storage?'selected':''}" aria-pressed="${i===state.storage}">${s}</button>`).join('')}</div><div class="specs">${[['화면 크기',p.screen],['배터리 / 재생 시간',p.battery],['메인 카메라',p.camera],['무게',p.weight],['프로세서',p.chip],['선택 용량',p.storage[state.storage]]].map(([k,v])=>`<div class="spec"><small>${k}</small><b>${v}</b></div>`).join('')}</div>${p.extraSpecs?`<div class="extra-specs"><h2>추가 상세 스펙</h2>${p.extraSpecs.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`:''}<div class="price"><small>출고가 · 매장 구매 혜택</small><strong>직원에게 문의해 주세요</strong><p>통신사, 요금제, 개통 유형, 재고에 따라 달라집니다.</p></div><button class="primary" data-consult="product">이 모델로 상담하기 ›</button><div class="detail-actions">${compareButton(p)}<button class="secondary" data-go="compare">비교 화면 (${selectedIds.length}/3) ›</button></div><a class="source" href="${p.source}" target="_blank" rel="noopener noreferrer">제조사 공식 상세 스펙 ↗</a></section></div>`}
function opts(key,values){return `<div class="options">${values.map(v=>`<button data-opt="${key}" data-value="${v}" class="${state[key]===v?'selected':''}" aria-pressed="${state[key]===v}">${v}</button>`).join('')}</div>`}
const NET_SPEEDS=['100Mbps','500Mbps','1Gbps'];
const money=n=>Number(n).toLocaleString('ko-KR')+'원';
function netQuote(){const d=INTERNET_PLANS[state.carrier],i=NET_SPEEDS.indexOf(state.speed);if(!d||i<0)return null;const no=state.tv==='인터넷만',t=d.tv.find(t=>t[0]===state.tv);if(!no&&!t)return null;const internet=(no?d.solo:d.bundle)[i],tv=no?0:t[1],rent=no?0:d.rent;const adjustment=!no&&i===1?d.store500Basic-(d.bundle[i]+d.tv[0][1]+d.rent):0;const extra=!no&&!(i===1&&state.tv===d.tv[0][0]);return {d,internet,tv,rent,adjustment,total:internet+tv+rent+adjustment,reward:d.rewards[state.speed]?.[state.tv]??null,extra,no};}
function netOption(key,value,title,sub,amount=''){const selected=state[key]===value;return `<button class="net-choice ${selected?'selected':''}" data-opt="${key}" data-value="${value}" aria-pressed="${selected}"><span class="net-check">${selected?'✓':'○'}</span><b>${title}</b><small>${sub}</small>${amount?`<strong>${amount}</strong>`:''}</button>`;}
function rewardLabel(q){return q.no?'인터넷 단독 별도 혜택':q.reward===null?'지원금 별도 안내':`현금 ${q.reward/10000}만원${q.extra?' + 미소통신 추가지원금':''}`;}
function netSummary(q){return `${state.carrier} · ${state.speed} · ${state.tv}<br>예상 월 이용료 <b>${money(q.total)}</b><br>가입 지원금 <b>${rewardLabel(q)}</b>`;}
function net(){const d=INTERNET_PLANS[state.carrier],q=netQuote(),i=NET_SPEEDS.indexOf(state.speed);return head(cats.net[0],'인터넷과 TV 상품을 골라 예상 월 요금과 가입 혜택을 확인하세요.')+`<div class="net-intro"><span>INTERNET + TV</span><b>우리 집에 맞는 상품 찾기</b><small>3년 약정 · 부가세 포함 · 매장 기준 및 참고 요금</small></div><div class="net-layout"><section class="panel net-panel"><div class="net-step"><span>01</span><div><h2>통신사 선택</h2><p>가입하고 싶은 통신사를 선택하세요.</p></div></div><div class="net-choices carriers">${Object.entries(INTERNET_PLANS).map(([key,c])=>netOption('carrier',key,`<span style="color:${c.tone}">${c.short}</span>`,c.brand)).join('')}</div><div class="net-step"><span>02</span><div><h2>인터넷 속도 선택</h2><p>가정에서 사용하는 인터넷 최대 속도입니다.</p></div></div>${d?`<div class="net-choices">${NET_SPEEDS.map((s,j)=>netOption('speed',s,['100 메가','500 메가','1 기가'][j],d.internet[j]+' · '+['웹·영상','여러 기기 동시 사용','대용량·고화질'][j],money(d.solo[j])+' / 단독')).join('')}</div>`:'<div class="net-wait">먼저 통신사를 선택해 주세요.</div>'}<div class="net-step"><span>03</span><div><h2>TV 요금제 선택</h2><p>원하는 채널 구성 또는 인터넷만 이용을 선택하세요.</p></div></div>${d&&i>=0?`<div class="net-choices tv-choices">${netOption('tv','인터넷만','인터넷만 이용','TV 없이 인터넷 가입','TV 요금 없음')}${d.tv.map(t=>netOption('tv',t[0],t[0],t[2]+' · '+t[3],money(t[1])+' / 월')).join('')}</div><p class="fine">TV 상품 기본료는 인터넷 결합 기준이며 셋톱박스 임대료는 오른쪽 합계에 포함됩니다.</p>`:'<div class="net-wait">인터넷 속도를 선택하면 TV 상품이 표시됩니다.</div>'}</section><aside class="net-result"><div class="net-result-top"><span>MY INTERNET PLAN</span><h2>선택 상품 안내</h2><small>${q?'선택하신 상품의 예상 이용료입니다.':'3단계 선택 후 요금이 표시됩니다.'}</small></div>${q?`<div class="net-result-body"><p class="net-selected">${d.brand} · ${state.speed}<br>${state.tv}</p><div class="net-fee"><small>예상 월 이용료</small><strong>${money(q.total)}</strong><span>부가세 포함 / 월</span></div><dl class="net-breakdown"><div><dt>인터넷 ${q.no?'단독':'TV 결합'}</dt><dd>${money(q.internet)}</dd></div><div><dt>TV 기본료</dt><dd>${money(q.tv)}</dd></div><div><dt>${q.no?'셋톱박스 없음':d.box+' 임대료'}</dt><dd>${money(q.rent)}</dd></div>${q.adjustment?`<div><dt>매장 기준 요금 조정</dt><dd>−${money(Math.abs(q.adjustment))}</dd></div>`:''}</dl><div class="net-reward"><small>가입 시 받는 지원금</small><strong>${rewardLabel(q)}</strong><span>${q.no?'인터넷 단독 가입 혜택은 별도 안내됩니다.':q.extra?'현금 47만원 + 상품별 미소통신 추가지원 혜택 · 신규가입 조건 적용':'현금 지원 · 신규가입 및 지급 조건 적용'}</span></div><button class="primary" data-consult="net">이 상품으로 상담하기 ›</button></div>`:`<div class="net-result-body net-placeholder"><b>월 이용료 + 가입 지원금</b><p>통신사, 인터넷, TV를 모두 선택하면 상세 내역이 표시됩니다.</p></div>`}<div class="net-disclaimer">500M+기본 TV는 매장 제공 기준 요금이며, 500M 상위 TV는 기존 요금제 차액을 적용한 예상 요금입니다. 다른 속도 및 인터넷 단독은 기존 참고 요금입니다. 가정용 신규 3년 약정 · TV 1대. 설치비, SK/KT 추가 공유기, 휴대폰 결합, 제휴카드 및 온라인 전용 할인 제외. 실제 가입 가능 상품, 지원금 지급 조건 및 추가지원 금액은 가입 시 확인됩니다.</div>${d?`<div class="net-links">${d.sources.map((url,j)=>`<a class="source" href="${url}" target="_blank" rel="noopener noreferrer">요금 참고 자료 ${j+1} ↗</a>`).join('')}</div>`:''}<button class="secondary net-reset" data-net-reset>선택 초기화</button></aside></div>`;}
// V0.5: store-provided monthly promotions, independent of the general catalog.
const SALE_COMMON=[{id:'s26'},{id:'s26-ultra'},{id:'fold8'},{id:'flip8'}];
const SALE_CARRIERS=[{id:'SK',label:'SK',sub:'SK텔레콤'},{id:'KT',label:'KT',sub:'KT'},{id:'LG',label:'LG U+',sub:'LG유플러스'}];
const SALE_EXTRA={SK:[{id:'wide9',name:'Galaxy Wide9',conditions:['번호이동']},{id:'s25edge',name:'Galaxy S25 Edge',conditions:['기기변경']}],KT:[{id:'s25',name:'Galaxy S25',conditions:['번호이동','기기변경']}],LG:[]};
function saleItems(carrier){return [...SALE_COMMON,...(SALE_EXTRA[carrier]||[])];}
function colorSummary(p){return `<div class="model-color-summary" aria-label="출시 색상">${p.colors.map(c=>`<span><i style="background:${c.hex}"></i>${c.name}</span>`).join('')}</div>`}
function shortSpecs(p){return `<div class="model-spec-summary"><span>${p.screen}</span><span>${p.battery}</span><span>${p.camera}</span></div>`}
function saleConditions(item){return item?.conditions?`<div class="sale-conditions" aria-label="가입 조건">${item.conditions.map(c=>`<span class="sale-condition ${c==='번호이동'?'move':'change'}">${c}</span>`).join('')}${item.conditions.length===2?'<small>둘 다 가능</small>':''}</div>`:''}
function saleCard(item){const p=PRODUCTS.find(x=>x.id===item.id);return `<article class="sale-product" data-sale-model="${p.id}"><div class="sale-art">${preview(p,p.colors[0])}</div><div class="sale-info"><h3>${p.name}</h3>${saleConditions(item)}${colorSummary(p)}${shortSpecs(p)}<button class="secondary sale-detail" data-detail="${p.id}">색상 · 상세 스펙 보기 ›</button></div></article>`}
function sale(){const carrier=SALE_CARRIERS.find(c=>c.id===saleCarrier)||SALE_CARRIERS[0],items=saleItems(carrier.id);return head('이달의 특가','원하는 통신사를 선택하고 특가 기종을 확인해 보세요.')+`<section class="sale-hero"><div><p class="eyebrow">MISO SPECIAL · 2026.12</p><h2>12월 스마트폰 특가</h2><p>미소통신 상계점에서 준비한 이달의 추천 상품</p></div><div class="sale-gift">${icons.sale}</div></section><section class="panel sale-panel"><div class="sectionbar sale-select-head"><h2>통신사 선택</h2><span>터치하여 상품 보기</span></div><div class="sale-carriers" role="group" aria-label="특가 통신사 선택">${SALE_CARRIERS.map(c=>`<button data-sale-carrier="${c.id}" class="sale-tab ${carrier.id===c.id?'selected':''}" aria-pressed="${carrier.id===c.id}"><strong>${c.label}</strong><small>${c.sub}</small></button>`).join('')}</div><div class="sectionbar sale-list-head"><h2>${carrier.label} 특가 상품</h2><span>${items.length}개 기종</span></div><div class="sale-grid">${items.map(saleCard).join('')}</div><p class="fine sale-fine">특가 상품 및 가입 조건은 재고와 정책에 따라 달라질 수 있습니다. 상세 구매 혜택은 매장에서 안내드립니다.</p></section>`}
function render(){if(state.page==='trade'){document.body.classList.add('trade-open');if(!document.querySelector('#miso-trade-frame'))app.innerHTML='<iframe id="miso-trade-frame" title="중고폰 간편 감정" src="./trade.html?v=065"></iframe>';setTimeout(armAd,0);return}const wasTrade=document.body.classList.contains('trade-open');document.body.classList.remove('trade-open');if(wasTrade)setTimeout(armAd,0);const p=PRODUCTS.find(p=>p.id===state.id);app.innerHTML=state.page==='home'?home():state.page==='detail'&&p?detail(p):state.page==='recommend'?recommendation():state.page==='recommend-results'?recommendationResults():state.page==='compare'?comparison():state.page==='net'?net():state.page==='sale'?sale():cats[state.page]?listing(state.page):home();bindImages();const cb=$('#compare-nav');if(cb)cb.textContent=`비교 ${selectedIds.length}/3`;}
function consult(type){const p=PRODUCTS.find(p=>p.id===state.id);const message=type==='product'&&p?`${p.name}<br>${p.colors[state.color].name} · ${p.storage[state.storage]}`:type==='compare'?selectedIds.map(id=>PRODUCTS.find(p=>p.id===id).name).join('<br>'):type==='recommend'?`사용 목적: ${useNames().join(' · ')}<br>우선 추천: ${recommendPlan().main.map(id=>PRODUCTS.find(p=>p.id===id).name).join(' / ')}`:type==='net'?(netQuote()?netSummary(netQuote()):'인터넷·TV 상품 상담'):'상품 및 구매 혜택 상담';const el=document.createElement('div');el.className='modal';el.innerHTML=`<section class="modal-content" role="dialog" aria-modal="true" aria-labelledby="modal-title"><span class="tag">MISO SMART CONSULT</span><h2 id="modal-title">직원에게 이 화면을 보여주세요.</h2><div class="summary">${message}</div><p>직원 호출 메시지는 자동 발송되지 않습니다.<br>가까운 직원에게 말씀해 주세요.</p><button class="primary" data-close>확인 · 계속 둘러보기</button><button class="secondary" data-go="home">처음 화면으로</button></section>`;document.body.append(el);el.querySelector('button').focus()}
function showPhoto(id,official){const p=PRODUCTS.find(x=>x.id===id);if(!p)return;const c=p.colors[state.color]||p.colors[0];const el=document.createElement('div');el.className='modal photo-modal';el.innerHTML=`<section class="modal-content" role="dialog" aria-modal="true" aria-label="제품 이미지 확대"><h2>${p.name}</h2>${official?`<div class="official-large"><img src="${p.referenceImage}" alt="${p.referenceCaption} 제조사 대표 이미지" referrerpolicy="no-referrer"></div><p>제조사 대표 이미지 · ${p.referenceCaption} · 선택한 색상과 다를 수 있습니다.</p>`:visual(p,c,state.view)+`<p>${c.name} · 공식 이미지 로드 실패 시 참고 그림 표시</p>`}<button class="primary" data-close>닫기</button></section>`;document.body.append(el);if(official){let im=el.querySelector('img');const fail=()=>{im.parentElement.textContent='제조사 이미지를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.'};im.addEventListener('error',fail);if(im.complete&&!im.naturalWidth)fail()}else bindImages();el.querySelector('button').focus()}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b){const card=e.target.closest('[data-sale-model]');if(card){go('detail',card.dataset.saleModel);return}if(e.target.classList.contains('modal'))e.target.remove();return}const d=b.dataset;if(d.saleCarrier&&SALE_CARRIERS.some(c=>c.id===d.saleCarrier)){saleCarrier=d.saleCarrier;render();document.querySelector(`[data-sale-carrier="${saleCarrier}"]`)?.focus({preventScroll:true})}else if(d.use){if(useSelected.has(d.use))useSelected.delete(d.use);else useSelected.add(d.use);render();document.querySelector(`[data-use="${d.use}"]`)?.focus({preventScroll:true})}else if(d.useReset!==undefined){useSelected.clear();render()}else if(d.recCompare!==undefined){selectedIds=recommendPlan().main.slice(0,3);diffOnly=false;compareFilter='all';go('compare');notify('우선 추천 기종을 비교 목록에 담았습니다.')}else if(d.go){document.querySelector('.modal')?.remove();go(d.go)}else if(d.detail)go('detail',d.detail);else if(d.pick)togglePick(d.pick);else if(d.preset){selectedIds=d.preset.split(',');diffOnly=false;render()}else if(d.clear!==undefined){selectedIds=[];diffOnly=false;render()}else if(d.diff!==undefined){diffOnly=!diffOnly;render()}else if(d.filter){compareFilter=d.filter;render()}else if(d.photo||d.zoom){showPhoto(d.photo||d.zoom,!!d.photo);}else if(d.color!==undefined){state.color=+d.color;state.view='back';render()}else if(d.storage!==undefined){state.storage=+d.storage;render()}else if(d.view){state.view=d.view;render()}else if(d.netReset!==undefined){state.carrier=state.speed=state.tv='미정';render()}else if(d.opt){if(d.opt==='carrier'&&state.carrier!==d.value){state.speed='미정';state.tv='미정'}state[d.opt]=d.value;render()}else if(d.consult)consult(d.consult);else if(d.close!==undefined)document.querySelector('.modal')?.remove()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.modal')?.remove()});window.addEventListener('hashchange',route);$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else alert('브라우저 메뉴에서 홈 화면에 추가해 전체 화면으로 이용하세요.')}catch{alert('이 브라우저에서는 전체 화면 전환이 제한됩니다.')}};
let installPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#install').hidden=false});$('#install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('#install').hidden=true}};window.addEventListener('appinstalled',()=>$('#install').hidden=true);
if('serviceWorker' in navigator && ['http:','https:'].includes(location.protocol))navigator.serviceWorker.register('./sw.js').catch(console.warn);route();



// V0.63: portrait display, original YouTube player, authorized local MP4 fit.
const AD_IDLE_MS=60000, AD_LOAD_MS=25000;
const AD_VIDEOS=[
  {
    "id": "U06iuI7tJyQ",
    "brand": "삼성전자",
    "title": "Galaxy S26 Ultra · 프라이버시 디스플레이 (숏폼)",
    "group": "S26",
    "portraitCandidate": true
  },
  {
    "id": "OsKK2cJX1RE",
    "brand": "삼성스토어",
    "title": "Galaxy Z Fold8 Ultra · 스포츠처럼 펼치는 순간 (숏폼 후보)",
    "group": "Fold8",
    "portraitCandidate": true
  },
  {
    "id": "wZ4SX8DmOPM",
    "brand": "삼성전자",
    "title": "Galaxy Z Flip8 · 듀얼 레코딩 (숏폼 후보)",
    "group": "Flip8",
    "portraitCandidate": true
  },
  {
    "id": "U7sNW10V8gw",
    "brand": "삼성전자",
    "title": "Galaxy S26 · The Next Big Thing Is You",
    "group": "S26",
    "mp4": "https://img.global.news.samsung.com/za/wp-content/uploads/2026/03/Samsung-Mobile-Galaxy-Unpacked-2026-Galaxy-S26-Series-A-First-Look_main8-2_1.mp4"
  },
  {
    "id": "t-k3gIzQTJg",
    "brand": "Samsung",
    "title": "Galaxy Z Fold8 · Max Power, Max Joy",
    "group": "Fold8",
    "mp4": "https://img.global.news.samsung.com/uk/wp-content/uploads/2026/07/Samsung-Mobile-Galaxy-Unpacked-July-2026-Galaxy-Z-Fold8-Ultra-Galaxy-Z-Fold8-Galaxy-Z-Flip8-A-First-Look_main8.mp4"
  },
  {
    "id": "2Di63XMuBO8",
    "brand": "Samsung",
    "title": "Galaxy Z Flip8 · 디자인",
    "group": "Flip8",
    "mp4": "https://img.global.news.samsung.com/ca/wp-content/uploads/2026/08/Samsung-Mobile-Galaxy-Unpacked-July-2026-Galaxy-Z-Fold8-Ultra-Galaxy-Z-Fold8-Galaxy-Z-Flip8-London-with-Foldables_main8-1.mp4"
  },
  {
    "id": "Q3zwkxqh1t0",
    "brand": "Apple",
    "title": "iPhone 18 Pro · 공식 소개",
    "group": "18 Pro"
  },
  {
    "id": "7iwEafRiM0M",
    "brand": "Apple 대한민국",
    "title": "iPhone Duo · 공식 소개",
    "group": "Duo"
  },
  {
    "id": "oO2i0yuEek8",
    "brand": "Samsung US",
    "title": "Galaxy S26 Ultra · 공식 소개",
    "group": "S26"
  },
  {
    "id": "PM7kv--qy_4",
    "brand": "삼성전자",
    "title": "Galaxy Z Fold8 / Ultra · 공식 소개",
    "group": "Fold8"
  },
  {
    "id": "w-DsT72nTMk",
    "brand": "Samsung",
    "title": "Galaxy Z Flip8 · 듀얼 레코딩",
    "group": "Flip8"
  },
  {
    "id": "DDnNc60onT4",
    "brand": "Apple",
    "title": "iPhone 18 Pro · 성능과 카메라",
    "group": "18 Pro"
  },
  {
    "id": "VmY9nPrxEY8",
    "brand": "Samsung",
    "title": "Galaxy S26 Ultra · Privacy Display",
    "group": "S26"
  },
  {
    "id": "53JaNvs56d4",
    "brand": "Samsung",
    "title": "Galaxy Z Fold8 · 카메라",
    "group": "Fold8"
  },
  {
    "id": "BwYx5qlO-rA",
    "brand": "Samsung",
    "title": "Galaxy Z Flip8 · FlexWindow",
    "group": "Flip8"
  },
  {
    "id": "1WLqGs7c_yA",
    "brand": "Apple",
    "title": "iPhone 18 Pro · Shot on iPhone: ROSÉ",
    "group": "18 Pro"
  },
  {
    "id": "aSzej7a_gUI",
    "brand": "Samsung",
    "title": "Galaxy S26 Ultra · Galaxy AI 기능 소개",
    "group": "S26"
  },
  {
    "id": "3vvJeRHe3sk",
    "brand": "Samsung",
    "title": "Galaxy Z Fold8 / Ultra · All-new Unfolds",
    "group": "Fold8"
  },
  {
    "id": "ClDyH-s3Gog",
    "brand": "Samsung Japan",
    "title": "Galaxy Z Flip8 · 함께 찍는 셀피",
    "group": "Flip8"
  },
  {
    "id": "K87v25BtHw4",
    "brand": "Apple",
    "title": "iPhone 18 Pro Max · 배터리 광고",
    "group": "18 Pro"
  },
  {
    "id": "44U6BDnqBko",
    "brand": "Apple",
    "title": "iPhone 18 Pro Max · 카메라와 배터리 광고",
    "group": "18 Pro"
  }
];
let adIdleTimer,adTimer,adIndex=0,adLayer=null,adPlayer=null,adToken=0,ytPromise=null,adHealthTimer=null,adNative=null,adFailures=0;
const adLocalFiles=new Map();
let adFitCover=true,adToolsOpen=false;
const AD_SOUND_KEY='miso-ad-sound';
let adSound=false,adSoundBlocked=false,adReady=false;
try{adSound=localStorage.getItem(AD_SOUND_KEY)==='on'}catch(e){}
function syncSoundButtons(){
 for(const b of document.querySelectorAll('.ad-sound,.ad-sound-home')){
  b.textContent=adSound?(adSoundBlocked&&b.classList.contains('ad-sound')?'🔇 소리 켜기 (터치)':'🔊 소리 켜짐'):'🔇 무음';
  b.setAttribute('aria-pressed',String(adSound));
  b.title=adSoundBlocked?'브라우저가 소리 자동 재생을 제한했습니다. 터치해서 소리를 켜세요.':'터치하여 광고 소리 켜기/무음 전환';
 }
}
function soundStatus(){return adSound?(adSoundBlocked?'무음 재생 · 소리 버튼 터치':'소리 켜짐'):'무음 재생'}
function applyAdSound(play=false){
 if(adNative){adNative.muted=!adSound;adNative.defaultMuted=!adSound;if(adSound&&adNative.volume===0)adNative.volume=0.75;if(play){const video=adNative;video.play().catch(()=>{if(adNative!==video)return;adSoundBlocked=adSound;video.muted=true;syncSoundButtons();statusAd('소리 자동 재생 제한 · 소리 버튼을 터치해 주세요');video.play().catch(()=>{})})}}
 if(adPlayer&&adReady){try{if(adSound){adPlayer.unMute();if(adPlayer.getVolume()===0)adPlayer.setVolume(75)}else adPlayer.mute();if(play)adPlayer.playVideo()}catch(e){}}
}
function toggleAdSound(){adSound=adSoundBlocked&&adSound?true:!adSound;adSoundBlocked=false;try{localStorage.setItem(AD_SOUND_KEY,adSound?'on':'off')}catch(e){}applyAdSound(!!adLayer);syncSoundButtons();if(adLayer)statusAd(soundStatus())}

function portraitMode(){return matchMedia('(orientation: portrait)').matches}
function syncAdFit(){if(!adLayer)return;const local=adLocalFiles.has(AD_VIDEOS[adIndex].id),fit=adLayer.querySelector('.ad-fit');if(fit){fit.hidden=!local;fit.textContent=adFitCover?'원본 비율':'화면 채우기';fit.setAttribute('aria-pressed',String(local&&adFitCover&&portraitMode()))}if(adNative)adNative.style.objectFit=local&&adFitCover&&portraitMode()?'cover':'contain'}
async function adFull(){try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else if(!document.fullscreenElement)statusAd('브라우저에서 전체 화면을 지원하지 않습니다.');}catch{statusAd('전체 화면 버튼을 다시 눌러 주세요.')}}
window.addEventListener('resize',syncAdFit);
const hosted=()=>['http:','https:'].includes(location.protocol);
function loadYT(){if(window.YT?.Player)return Promise.resolve();if(ytPromise)return ytPromise;ytPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timeout);if(ok)resolve();else{script.remove();reject(Error('YouTube API 연결 실패'))}};const timeout=setTimeout(()=>finish(false),15000);window.onYouTubeIframeAPIReady=()=>finish(true);script.onerror=()=>finish(false);document.head.append(script)}).catch(e=>{ytPromise=null;throw e});return ytPromise;}
function clearAdMedia(){adToken++;adReady=false;adSoundBlocked=false;clearTimeout(adTimer);clearInterval(adHealthTimer);if(adPlayer){try{adPlayer.destroy()}catch(e){}adPlayer=null}if(adNative){adNative.pause();adNative.removeAttribute('src');adNative.load();adNative=null}}
function armAd(){clearTimeout(adIdleTimer);if(adLayer||document.hidden)return;if(state.page==='trade'){adIdleTimer=setTimeout(()=>{go('home');armAd()},120000);return}adIdleTimer=setTimeout(startAd,AD_IDLE_MS)}
function nextAd(manual=false){if(!adLayer||document.hidden)return;if(manual)adFailures=0;adIndex=(adIndex+1)%AD_VIDEOS.length;drawAd()}
function statusAd(t){if(adLayer)adLayer.querySelector('.ad-status').textContent=t}
function stageAd(){return adLayer.querySelector('.ad-stage')}
function errorAd(reason){if(!adLayer||document.hidden)return;clearAdMedia();adFailures++;statusAd('영상 재생 오류');stageAd().innerHTML='<div class="ad-error"><h2>공식 영상을 재생하지 못했습니다</h2><p class="ad-reason"></p><p>다시 시도하거나 공식 영상 원본을 확인해 주세요.</p><div class="ad-error-actions"><button class="ad-retry">다시 재생</button><a target="_blank" rel="noopener" class="ad-link">YouTube 원본 보기 ↗</a></div><small class="ad-error-note"></small></div>';stageAd().querySelector('.ad-reason').textContent=reason;stageAd().querySelector('.ad-link').href='https://www.youtube.com/watch?v='+AD_VIDEOS[adIndex].id;stageAd().querySelector('.ad-retry').onclick=()=>{adFailures=0;drawAd()};stageAd().querySelector('.ad-error-note').textContent=adFailures>=AD_VIDEOS.length?'모든 영상 연결 실패 · 자동 전환을 멈췄습니다.':'10초 후 다음 공식 영상을 시도합니다.';if(adFailures<AD_VIDEOS.length)adTimer=setTimeout(nextAd,10000)}
function playNative(v,url,label,reason=''){if(!adLayer||document.hidden)return;clearAdMedia();const token=adToken,current=()=>adLayer&&adToken===token&&!document.hidden;const video=document.createElement('video');adNative=video;video.muted=!adSound;video.defaultMuted=!adSound;video.autoplay=true;video.playsInline=true;video.controls=true;video.preload='auto';stageAd().replaceChildren(video);syncAdFit();statusAd(label+' 연결 중');let started=false;const fail=why=>{if(current())errorAd([reason,why].filter(Boolean).join(' / '))};video.onplaying=()=>{if(!current())return;started=true;adFailures=0;clearTimeout(adTimer);statusAd(label+' · '+soundStatus());syncSoundButtons()};video.onended=()=>{if(current())nextAd()};video.onerror=()=>fail('MP4 연결 또는 형식 오류');video.onwaiting=()=>{if(current()){clearTimeout(adTimer);adTimer=setTimeout(()=>fail('영상 버퍼링 시간 초과'),AD_LOAD_MS)}};video.src=url;adTimer=setTimeout(()=>fail('영상 연결 시간 초과'),AD_LOAD_MS);video.play().catch(async()=>{if(!current())return;if(adSound){adSoundBlocked=true;video.muted=true;syncSoundButtons();try{await video.play();return}catch(e){}}if(current()){statusAd('영상의 ▶ 버튼을 눌러 재생해 주세요');clearTimeout(adTimer);adTimer=setTimeout(()=>{if(!started)fail('브라우저 자동 재생 제한')},45000)}})}
function useDirect(v,reason){if(v.mp4){playNative(v,v.mp4,'삼성 공식 뉴스룸 영상',reason)}else errorAd(reason)}
function drawAd(){if(!adLayer||document.hidden)return;clearAdMedia();const token=adToken,v=AD_VIDEOS[adIndex];adLayer.innerHTML=`<div class="ad-top"><span class="ad-brand">MISO <b>SMART GUIDE</b></span><span class="ad-status">공식 홍보영상 연결 중</span><button class="ad-full" type="button" aria-label="브라우저 전체 화면">⛶ 전체 화면</button></div><div class="ad-stage"><div class="ad-loading">${v.title}<small>공식 영상 연결 중…</small></div></div><div class="ad-bottom"><div class="ad-meta"><strong>${v.title}</strong><small>${v.brand} · ${adIndex+1} / ${AD_VIDEOS.length}</small></div><div class="ad-actions"><button class="ad-touch" type="button">상품 둘러보기 ›</button><button class="ad-sound" type="button" aria-pressed="false">🔇 무음</button><button class="ad-next" type="button">다음 ›</button><button class="ad-more" type="button" aria-expanded="false">설정</button></div><div class="ad-tools" hidden><select class="ad-select" aria-label="홍보영상 선택">${AD_VIDEOS.map((item,i)=>`<option value="${i}" ${i===adIndex?'selected':''}>${i+1}. ${item.title}</option>`).join('')}</select><button class="ad-file" type="button">허가된 MP4 선택</button><button class="ad-fit" type="button" hidden>원본 비율</button><input type="file" accept="video/mp4,video/webm,video/quicktime" hidden><small class="ad-fit-note">유튜브는 원본 비율 유지 · 직접 선택한 영상만 화면 채우기 가능</small></div></div>`;adLayer.querySelector('.ad-touch').onclick=endAd;adLayer.querySelector('.ad-sound').onclick=toggleAdSound;syncSoundButtons();adLayer.querySelector('.ad-next').onclick=()=>nextAd(true);adLayer.querySelector('.ad-select').onchange=e=>{adIndex=Number(e.target.value);adFailures=0;drawAd()};adLayer.querySelector('.ad-full').onclick=adFull;const more=adLayer.querySelector('.ad-more'),tools=adLayer.querySelector('.ad-tools');const updateTools=()=>{tools.hidden=!adToolsOpen;more.setAttribute('aria-expanded',String(adToolsOpen));more.textContent=adToolsOpen?'닫기':'설정'};more.onclick=()=>{adToolsOpen=!adToolsOpen;updateTools()};updateTools();adLayer.querySelector('.ad-fit').onclick=()=>{adFitCover=!adFitCover;syncAdFit()};syncAdFit();adLayer.querySelector('.ad-meta').onclick=endAd;const input=adLayer.querySelector('input');adLayer.querySelector('.ad-file').onclick=()=>input.click();input.onchange=()=>{const f=input.files[0];if(!f)return;if(adLocalFiles.has(v.id))URL.revokeObjectURL(adLocalFiles.get(v.id));adLocalFiles.set(v.id,URL.createObjectURL(f));drawAd()};
 if(adLocalFiles.has(v.id)){playNative(v,adLocalFiles.get(v.id),'선택한 MP4');return}
 if(!hosted()){useDirect(v,'HTML 직접 실행은 YouTube 삽입이 제한됩니다. ZIP의 START_VIDEO.bat 또는 GitHub Pages로 실행해 주세요.');return}
 const current=()=>adLayer&&adToken===token&&!document.hidden;const fail=reason=>{if(current())useDirect(v,reason)};
 if(!navigator.onLine){fail('인터넷 연결이 끊겼습니다.');return}
 adTimer=setTimeout(()=>fail('YouTube 영상 연결 시간 초과'),AD_LOAD_MS);
 loadYT().then(()=>{if(!current())return;const frame=document.createElement('iframe');frame.title=v.title+' 공식 홍보영상';frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.src='https://www.youtube.com/embed/'+v.id+'?enablejsapi=1&playsinline=1&autoplay=1&mute=1&rel=0&controls=1&origin='+encodeURIComponent(location.origin);stageAd().replaceChildren(frame);let started=false,lastTime=-1,stalls=0;adPlayer=new YT.Player(frame,{events:{onReady:e=>{if(!current())return;try{adReady=true;if(adSound){e.target.unMute();if(e.target.getVolume()===0)e.target.setVolume(75)}else e.target.mute();e.target.playVideo()}catch(err){fail('YouTube 재생 시작 실패')}},onStateChange:e=>{if(!current())return;if(e.data===1){clearTimeout(adTimer);adFailures=0;if(adSound&&!adSoundBlocked){try{if(e.target.isMuted())e.target.unMute()}catch(err){}}statusAd('공식 홍보영상 · '+soundStatus());syncSoundButtons();if(!started){started=true;adHealthTimer=setInterval(()=>{if(!current())return;try{const t=e.target.getCurrentTime();if(t>lastTime+.1){lastTime=t;stalls=0}else if(++stalls>=8)fail('YouTube 재생 정지')}catch(err){fail('YouTube 연결 끊김')}},5000)}}else if(e.data===0)nextAd();else if(e.data===2){statusAd('일시정지 · 영상의 ▶ 버튼으로 재생')}},onError:e=>fail('YouTube 오류 '+e.data+({153:' (웹 주소/Referer 필요)',101:' (삽입 재생 불허)',150:' (삽입 재생 불허)',100:' (영상 이용 불가)'}[e.data]||'')),onAutoplayBlocked:e=>{if(current()){if(adSound&&!adSoundBlocked){adSoundBlocked=true;syncSoundButtons();statusAd('소리 자동 재생 제한 · 무음으로 시작합니다');try{e.target.mute();e.target.playVideo();clearTimeout(adTimer);adTimer=setTimeout(()=>fail('무음 재생 연결 시간 초과'),AD_LOAD_MS);return}catch(err){}}statusAd('자동 재생 제한 · 영상의 ▶ 버튼을 눌러 주세요');clearTimeout(adTimer);adTimer=setTimeout(()=>fail('자동 재생 제한'),45000)}}}})}).catch(e=>fail(e.message));
}
function startAd(){if(adLayer||document.hidden||state.page==='trade')return;clearTimeout(adIdleTimer);adFailures=0;adToolsOpen=false;adLayer=document.createElement('section');adLayer.className='ad-screen';adLayer.setAttribute('role','dialog');adLayer.setAttribute('aria-modal','true');adLayer.setAttribute('aria-label','공식 홍보영상');document.body.append(adLayer);document.body.classList.add('ad-running');for(const el of document.querySelectorAll('header,main,footer,.modal'))el.inert=true;drawAd();adLayer.querySelector('.ad-touch')?.focus({preventScroll:true})}
function endAd(){if(!adLayer)return;adIndex=(adIndex+1)%AD_VIDEOS.length;clearAdMedia();adLayer.remove();adLayer=null;document.body.classList.remove('ad-running');for(const el of document.querySelectorAll('header,main,footer,.modal'))el.inert=false;document.querySelectorAll('.modal').forEach(el=>el.remove());selectedIds=[];diffOnly=false;compareFilter='all';go('home');document.querySelector('header .home')?.focus({preventScroll:true});armAd()}
for(const event of ['pointerdown','pointermove','touchstart','wheel','keydown','scroll'])document.addEventListener(event,()=>{if(!adLayer)armAd()},{capture:true,passive:true});
document.addEventListener('keydown',e=>{if(adLayer&&e.key==='Escape'){e.preventDefault();endAd()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(adIdleTimer);if(adLayer)clearAdMedia()}else if(adLayer)drawAd();else armAd()});
const adPreview=document.createElement('button');adPreview.type='button';adPreview.className='ad-preview';adPreview.textContent='광고 화면 미리보기';adPreview.onclick=()=>{if(portraitMode())adFull();startAd()};document.querySelector('footer').append(adPreview);const adSoundHome=document.createElement('button');adSoundHome.type='button';adSoundHome.className='ad-preview ad-sound-home';adSoundHome.onclick=toggleAdSound;document.querySelector('footer').append(adSoundHome);syncSoundButtons();armAd();

window.addEventListener('message',e=>{const frame=document.querySelector('#miso-trade-frame');if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow||state.page!=='trade')return;if(e.data?.type==='miso-trade-home'){go('home');armAd()}else if(e.data?.type==='miso-trade-active')armAd()});
