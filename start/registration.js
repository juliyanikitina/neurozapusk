const form=document.querySelector('#webinar-form'),error=document.querySelector('#form-error');
const query=new URLSearchParams(location.search),isTest=query.get('test')==='1';
let requestId=sessionStorage.getItem('webinar-request-id');
if(!requestId){requestId=crypto.randomUUID();sessionStorage.setItem('webinar-request-id',requestId)}
form.addEventListener('submit',async e=>{
 e.preventDefault();error.textContent='';const fd=new FormData(form),goals=fd.getAll('goals');
 if(!goals.length){error.textContent='Выбери, для чего тебе ИИ-агенты';return}
 const button=form.querySelector('button');button.disabled=true;button.textContent='Регистрируем…';
 try{
  const response=await fetch('https://aitutor369.ru/team/api/webinar-register',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json','X-Ministry-Intent':'webinar-registration'},body:JSON.stringify({name:fd.get('name'),telegram:fd.get('telegram'),phone:fd.get('phone'),role:fd.get('role'),goals,processing_consent:fd.get('processing_consent')==='on',company:fd.get('company'),source:query.get('source')||'web',request_id:requestId,is_test:isTest}),signal:AbortSignal.timeout(20000)});
  const data=await response.json();if(!response.ok||!data.ok)throw Error(data.error||'Не удалось зарегистрироваться. Попробуй ещё раз');
  if(typeof data.group_url!=='string'||!data.group_url.startsWith('https://t.me/'))throw Error('Не удалось получить ссылку группы. Напиши нам');
  document.querySelector('#group-link').href=data.group_url;document.querySelector('#registration-id').textContent=(data.is_test?'Служебная проверка · ':'Регистрация ')+data.registration_id;
  form.hidden=true;document.querySelector('.form-intro').hidden=true;document.querySelector('#success').hidden=false;document.querySelector('#form-title').hidden=true;document.querySelector('#success').scrollIntoView({behavior:'smooth',block:'center'});
 }catch(e){error.textContent=e.name==='TimeoutError'?'Сервер не ответил вовремя. Попробуй ещё раз':e.message;button.disabled=false;button.innerHTML='Зарегистрироваться бесплатно <span>↗</span>'}
});
