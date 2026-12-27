/* El Arte de Reinventarte · comportamiento del sitio
   La configuración llega en <html data-*>: vista-previa, envio.
   En vista previa no se envían datos ni se carga el píxel de Meta. */
(function(){
'use strict';
var raiz=document.documentElement, PREVIA=raiz.dataset.vistaPrevia==='si';
function $(s,c){return (c||document).querySelector(s)}
function $$(s,c){return [].slice.call((c||document).querySelectorAll(s))}

/* ---- anclas de la web anterior ---- */
if(document.body.dataset.pagina==='inicio'){
  var viejas={'#villa':'toscana-2026.html#la-villa','#vivir':'toscana-2026.html','#incluye':'toscana-2026.html','#identificacion':'comunidad.html','#inversion':'proximas-experiencias.html'};
  if(viejas[location.hash]) location.replace(viejas[location.hash]);
}

/* ---- menú ---- */
var abre=$('.abre'), menu=$('.menu');
function cierraMenu(){raiz.classList.remove('con-menu');abre.setAttribute('aria-expanded','false');abre.textContent='Menú';window.dispatchEvent(new Event('menu-cerrado'))}
abre.addEventListener('click',function(){
  if(raiz.classList.contains('con-menu')){cierraMenu();return}
  raiz.classList.add('con-menu');abre.setAttribute('aria-expanded','true');abre.textContent='Cerrar';window.dispatchEvent(new Event('menu-abierto'));
});
menu.addEventListener('click',function(e){if(e.target.closest('a')&&raiz.classList.contains('con-menu'))cierraMenu()});
$('.cabecera').addEventListener('focusout',function(e){if(raiz.classList.contains('con-menu')&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))abre.focus()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&raiz.classList.contains('con-menu')){cierraMenu();abre.focus()}});

/* ---- medición: igual que en la web publicada, solo con permiso ---- */
var PIXEL='1052054824122515', cargado=false, pendientes=[];
function lee(){try{return localStorage.getItem('medicion-consentida')}catch(e){return undefined}}
function guarda(v){try{localStorage.setItem('medicion-consentida',v)}catch(e){}}
function cargaPixel(){
  if(PREVIA||cargado||lee()!=='si')return; cargado=true;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init',PIXEL);window.fbq('track','PageView');
  pendientes.splice(0).forEach(function(n){window.fbq('track',n)});
}
function mide(n){if(PREVIA)return; if(cargado){try{window.fbq('track',n)}catch(e){}}else pendientes.push(n)}
cargaPixel();

/* ---- cookies ---- */
var caja=$('#cookies');
function responde(v){var antes=lee();guarda(v);caja.hidden=true;if(v==='si')cargaPixel();else if(antes==='si'&&cargado)location.reload()}
if(lee()===null)setTimeout(function(){if(lee()===null)caja.hidden=false},raiz.classList.contains('con-telon')?3600:900);
$('#cookies-si').addEventListener('click',function(){responde('si')});
$('#cookies-no').addEventListener('click',function(){responde('no')});
$$('[data-cookies]').forEach(function(b){b.addEventListener('click',function(){caja.hidden=false;$('#cookies-no').focus()})});

/* ---- visor de fotos ---- */
var fotos=$$('.ampliar'), visor=$('.visor');
if(fotos.length&&visor&&visor.showModal){
  var img=$('img',visor),cuenta=$('.cuenta',visor),n=0;
  var pon=function(i){n=(i+fotos.length)%fotos.length;var o=$('img',fotos[n]);img.src=fotos[n].dataset.grande;img.alt=o.alt;cuenta.textContent=(n+1)+' de '+fotos.length};
  fotos.forEach(function(b,i){b.addEventListener('click',function(){pon(i);visor.showModal();window.dispatchEvent(new Event('menu-abierto'))})});
  $('.cerrar',visor).addEventListener('click',function(){visor.close()});
  $('.previa',visor).addEventListener('click',function(){pon(n-1)});
  $('.proxima',visor).addEventListener('click',function(){pon(n+1)});
  visor.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')pon(n-1);if(e.key==='ArrowRight')pon(n+1)});
  visor.addEventListener('close',function(){window.dispatchEvent(new Event('menu-cerrado'));fotos[n].focus()});
}

/* ---- venta: hoy solo como prueba en la vista previa, con ?ver=venta ---- */
var VENTA=PREVIA&&new URLSearchParams(location.search).get('ver')==='venta';
if(VENTA){
  $$('[data-venta]').forEach(function(b){b.textContent=b.dataset.venta});
  $$('a[href*="milano.html"],a[href*="madrid.html"],a[href*="bergamo.html"]').forEach(function(a){var p=a.getAttribute('href').split('#');a.href=p[0]+'?ver=venta'+(p[1]?'#'+p[1]:'')});
}

/* ---- formulario de Tally: se carga dentro de la página solo cuando ella lo abre ---- */
$$('.zona-tally').forEach(function(z){z.querySelector('.boton').addEventListener('click',function(e){
  e.preventDefault();
  var f=document.createElement('iframe'),s=document.createElement('script');
  f.className='tally';f.title=z.dataset.titulo;f.width='100%';f.height='1500';f.src=z.dataset.tally;
  s.src='https://tally.so/widgets/embed.js';s.async=true;
  var p=z.previousElementSibling;if(p&&p.matches('p:not(.frase)'))p.hidden=true;   // el formulario ya repite esa frase
  var l=z.closest('.f');l=l&&l.previousElementSibling;l=l&&l.querySelector('p');if(l)l.hidden=true;
  $$('[data-repite]').forEach(function(x){x.hidden=true});
  z.hidden=true;z.after(f);document.body.appendChild(s);f.focus();
})});
/* ---- formulario ---- */
var form=$('#form-comunidad'); if(!form)return;
var PAISES='Alemania,Andorra,Angola,Arabia Saudita,Argelia,Argentina,Australia,Austria,Bélgica,Bolivia,Brasil,Bulgaria,Canadá,Chile,China,Chipre,Colombia,Corea del Sur,Costa Rica,Croacia,Cuba,Dinamarca,Ecuador,Egipto,El Salvador,Emiratos Árabes Unidos,Eslovaquia,Eslovenia,España,Estados Unidos,Estonia,Filipinas,Finlandia,Francia,Grecia,Guatemala,Honduras,Hungría,India,Indonesia,Irlanda,Islandia,Israel,Italia,Japón,Letonia,Líbano,Lituania,Luxemburgo,Malta,Marruecos,México,Nicaragua,Noruega,Nueva Zelanda,Países Bajos,Panamá,Paraguay,Perú,Polonia,Portugal,Puerto Rico,Reino Unido,República Checa,República Dominicana,Rumanía,Rusia,Serbia,Singapur,Sudáfrica,Suecia,Suiza,Tailandia,Turquía,Ucrania,Uruguay,Venezuela,Otro'.split(',');
PAISES.forEach(function(p){var o=document.createElement('option');o.value=o.textContent=p;form.elements.pais.appendChild(o)});
var q=new URLSearchParams(location.search);
['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){form.elements[k].value=q.get(k)||''});
form.elements.url_entrada.value=location.href; form.elements.referrer.value=document.referrer||'';

var REGLAS={
  nombre:function(v){if(!v.trim())return'Escribe tu nombre.';if(v.trim().length<2)return'El nombre parece demasiado corto.'},
  apellido:function(v){if(!v.trim())return'Escribe tu apellido.';if(v.trim().length<2)return'El apellido parece demasiado corto.'},
  edad:function(v){if(!v.trim())return'Indica tu edad.';var x=Number(v);if(!Number.isInteger(x))return'Escribe tu edad solo con números.';if(x<18)return'La comunidad es para mayores de 18 años.';if(x>99)return'Revisa la edad, parece un error.'},
  ciudad:function(v){if(!v.trim())return'Escribe tu ciudad de residencia.'},
  pais:function(v){if(!v)return'Selecciona tu país de residencia.'},
  whatsapp:function(v){if(!v.trim())return'Escribe tu WhatsApp con el código del país.';if(!/^\+?\d{8,15}$/.test(v.replace(/[\s()\-.]/g,'')))return'Ese número no parece válido. Incluye el código del país, por ejemplo +34 600 000 000.'},
  email:function(v){if(!v.trim())return'Escribe tu correo electrónico.';if(!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(v.trim()))return'Ese correo no parece válido. Revisa que tenga la forma nombre@dominio.com.'}
};
$$('[data-eleccion]').forEach(function(c){REGLAS[c.name]=function(v){if(!v)return'Elige una respuesta.'}});
var permiso=form.elements.consentimiento, aviso=$('#aviso'), boton=$('#enviar');
function marca(nombre,m){
  var c=form.elements[nombre],h=$('#error-'+nombre);
  c.closest('.campo,.permiso').classList.toggle('mal',!!m); h.textContent=m||''; h.hidden=!m; c.setAttribute('aria-invalid',m?'true':'false');
}
function revisa(nombre){var m=REGLAS[nombre](form.elements[nombre].value)||'';marca(nombre,m);return m}
Object.keys(REGLAS).forEach(function(k){
  var c=form.elements[k];
  c.addEventListener('input',function(){if(c.getAttribute('aria-invalid')==='true')revisa(k)});
  c.addEventListener('blur',function(){if(c.value.trim())revisa(k)});
});
permiso.addEventListener('change',function(){if(permiso.checked)marca('consentimiento','')});

form.addEventListener('submit',function(e){
  e.preventDefault();
  var mal=Object.keys(REGLAS).filter(revisa);
  if(!permiso.checked){marca('consentimiento','Necesitamos tu permiso para poder contactarte.');mal.push('consentimiento')}
  aviso.classList.toggle('mal',mal.length>0);
  if(mal.length){aviso.textContent=mal.length===1?'Falta un dato, está señalado arriba.':'Faltan '+mal.length+' datos, están señalados arriba.';form.elements[mal[0]].focus();return}
  if(form.elements.apodo.value){gracias();return}   // trampa antispam: no se envía nada
  form.elements.fecha_registro.value=new Date().toISOString();
  var datos={}; new FormData(form).forEach(function(v,k){if(k!=='apodo')datos[k]=v});
  datos.consentimiento=permiso.checked;              // "origen" va como campo oculto de cada página
  boton.disabled=true; aviso.textContent='Enviando tus datos…';
  var destino=raiz.dataset.envio; if(PREVIA&&q.get('simular')==='error')destino+='?error=1';
  fetch(destino,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)})
    .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);gracias();mide('CompleteRegistration')})
    .catch(function(){boton.disabled=false;aviso.classList.add('mal');aviso.textContent='No pudimos enviar tus datos. Inténtalo de nuevo o escríbenos a info@elartereinventarte.com.'});
});
function muestra(id){form.hidden=true;var g=$(id);g.hidden=false;g.focus()}
function gracias(){muestra(VENTA&&$('#pago')?'#pago':'#gracias')}
/* pago simulado: la plaza solo se confirma si el servidor de prueba responde que el pago es correcto */
$$('[data-pago]').forEach(function(b){b.addEventListener('click',function(){
  var botones=$$('[data-pago]'),a=$('#aviso-pago');botones.forEach(function(x){x.disabled=true});a.classList.remove('mal');a.textContent='Verificando el pago…';
  fetch(raiz.dataset.envio+'?pago=prueba'+(b.dataset.pago==='no'?'&error=1':''),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pago:'prueba',evento:form.elements.evento.value})})
    .then(function(r){if(!r.ok)throw 0;$('#pago').hidden=true;muestra('#confirmada')})
    .catch(function(){botones.forEach(function(x){x.disabled=false});a.classList.add('mal');a.textContent='El pago no se completó. Tu plaza no está confirmada. Puedes intentarlo de nuevo.'});
})});
})();
