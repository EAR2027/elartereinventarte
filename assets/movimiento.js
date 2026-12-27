/* Movimiento del sitio. Sin él (o con "reducir movimiento" activado) todo se lee igual. */
(function(){
'use strict';
var raiz=document.documentElement, mov=raiz.classList.contains('mov');
function $(s,c){return (c||document).querySelector(s)}
function $$(s,c){return [].slice.call((c||document).querySelectorAll(s))}
var ancho=matchMedia('(min-width:62.01rem)');

/* vídeo de portada: versión según pantalla; se detiene fuera de vista */
var peli=$('#pelicula'), pausa=$('.pausa');
if(peli){
  var ahorro=navigator.connection&&navigator.connection.saveData, parado=!mov||ahorro, visible=true;
  if(!parado){
    var vertical=matchMedia('(max-width:62rem) and (orientation:portrait)').matches;
    var red=navigator.connection, cuatroK=innerWidth*devicePixelRatio>=2500&&!(red&&red.downlink&&red.downlink<9);   // 4K solo si la pantalla lo muestra y la conexión da
    var hevc=peli.canPlayType('video/mp4; codecs="hvc1.1.6.L153.B0"')==='probably';
    var versiones=vertical?(hevc?['inicio-movil-hevc.mp4']:[]).concat('inicio-movil.mp4'):(hevc&&cuatroK?['inicio-grande.mp4']:[]).concat('inicio-1080.mp4');
    peli.src='assets/video/'+versiones.shift();
    peli.style.opacity=0; peli.style.transition='opacity 1.2s';
    peli.addEventListener('playing',function(){peli.style.opacity=1;pausa.hidden=false},{once:true});
    peli.addEventListener('error',function(){if(versiones.length){peli.src='assets/video/'+versiones.shift();sigue();return}peli.remove();pausa.hidden=true});   // si una versión falla, prueba la siguiente; si no, queda la foto
    var sigue=function(){if(!parado&&visible){var p=peli.play();if(p)p.catch(function(){})}else peli.pause()};
    sigue();
    new IntersectionObserver(function(e){visible=e[0].isIntersecting;sigue()}).observe(peli);
    pausa.addEventListener('click',function(){parado=!parado;sigue();pausa.textContent=parado?'Seguir':'Pausar';pausa.setAttribute('aria-label',parado?'Reproducir el vídeo de fondo':'Pausar el vídeo de fondo')});
  }
}
/* clips cortos: cargan y se mueven solo cuando se ven */
var grande=matchMedia('(min-width:62.01rem)').matches;
if(mov&&!(navigator.connection&&navigator.connection.saveData)&&window.IntersectionObserver)$$('.clip').forEach(function(c){
  var v=$('video',c),b=$('.para',c),quieto=false,ve=false;
  function va(){if(ve&&!quieto){if(!v.src)v.src=(grande&&v.dataset.ancho)||v.dataset.clip;v.muted=true;var p=v.play();if(p)p.catch(function(){})}else v.pause()}
  v.addEventListener('playing',function(){c.classList.add('corre');b.hidden=false},{once:true});
  v.addEventListener('error',function(){v.remove();b.hidden=true});
  b.addEventListener('click',function(){quieto=!quieto;va();b.textContent=quieto?'Seguir':'Pausar';b.setAttribute('aria-label',b.getAttribute('aria-label').replace(/^\S+/,quieto?'Reproducir':'Pausar'))});
  new IntersectionObserver(function(e){ve=e[e.length-1].isIntersecting;va()},{threshold:.15}).observe(c)});
/* vídeo del retiro: un toque y empieza; al terminar vuelve la foto */
$$('.tocar,button.ver-peli').forEach(function(b){var c=b.closest('.pantalla,.t-hero'),v=$('video',c);b.hidden=false;c.classList.add('espera');
  b.addEventListener('click',function(){if(!v.src&&ancho.matches){v.src=v.dataset.grande;v.load()}c.classList.remove('espera');c.classList.add('viendo');raiz.classList.add('oculta');v.play();v.focus({preventScroll:true})});
  v.addEventListener('ended',function(){if(document.fullscreenElement)document.exitFullscreen();c.classList.remove('viendo');c.classList.add('espera')})});
/* galería que se arrastra con el ratón */
$$('.arrastra').forEach(function(g){var x=null,s,m=false;
  g.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'&&e.button===0){x=e.clientX;s=g.scrollLeft;m=false}});
  addEventListener('pointermove',function(e){if(x===null)return;var d=e.clientX-x;if(Math.abs(d)>5){m=true;g.classList.add('tira')}if(m)g.scrollLeft=s-d});
  addEventListener('pointerup',function(){x=null;g.classList.remove('tira')});
  g.addEventListener('click',function(e){if(m){e.preventDefault();e.stopPropagation();m=false}},true);
  g.addEventListener('dragstart',function(e){e.preventDefault()});
});
/* cabecera: se aparta al bajar y vuelve al subir */
var antes=scrollY;
function cabecera(){var y=scrollY;raiz.classList.toggle('solida',y>60);if(Math.abs(y-antes)>4){raiz.classList.toggle('oculta',y>antes&&y>140);antes=y}}
addEventListener('scroll',cabecera,{passive:true});cabecera();

if(!mov||!window.gsap||!window.ScrollTrigger||!window.SplitText){raiz.classList.remove('mov','con-telon');return}
gsap.registerPlugin(ScrollTrigger,SplitText);
ScrollTrigger.config({ignoreMobileResize:true});
var lenis;
if(window.Lenis&&matchMedia('(pointer:fine)').matches){
  lenis=new Lenis({lerp:.105,anchors:true});lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
}
addEventListener('menu-abierto',function(){if(lenis)lenis.stop();document.body.style.overflow='hidden'});
addEventListener('menu-cerrado',function(){if(lenis)lenis.start();document.body.style.overflow=''});

var mm=gsap.matchMedia(), suave='expo.out';
function listo(){
  /* apertura */
  var letras=$$('.apertura h1 span'), telon=$('.telon'), con=raiz.classList.contains('con-telon');
  if(letras.length){
    var tl=gsap.timeline();
    if(con){
      tl.fromTo('.telon path',{opacity:0,y:14},{opacity:1,y:0,duration:.9,ease:'power2.out',stagger:.035},.1)
        .to('.telon svg',{opacity:0,duration:.5,ease:'power1.in'},2)
        .to(telon,{clipPath:'inset(0 0 100% 0)',duration:1.15,ease:'expo.inOut'},2.1)
        .fromTo('.lente img,.lente video',{scale:1.16},{scale:1,duration:2.4,ease:'expo.out',clearProps:'transform'},2.3)
        .add(function(){raiz.classList.remove('con-telon')},3.3);
    }
    letras.forEach(function(s,i){var p=SplitText.create(s,{type:'lines',linesClass:'linea',mask:'lines',aria:'none'});tl.from(p.lines,{yPercent:112,duration:1.5,ease:suave,stagger:.12,onComplete:function(){p.revert()}},(con?2.75:.15)+i*.16)});
    tl.from('.apertura .base',{opacity:0,y:24,duration:1.3,ease:'power3.out',clearProps:'all'},con?3.25:.7);
  }
  /* títulos y frases, línea a línea */
  $$('[data-lineas]').forEach(function(el){
    var frase=el.classList.contains('frase');
    SplitText.create(el,{type:'lines',linesClass:'linea',mask:'lines',autoSplit:true,aria:'none',onSplit:function(p){
      return gsap.from(p.lines,{yPercent:frase?60:112,opacity:frase?0:1,duration:frase?1.1:1.35,ease:suave,stagger:frase?.09:.12,scrollTrigger:{trigger:el,start:'top 88%',toggleActions:'play none none none'}})}});
  });
  /* cada foto entra con su propio gesto */
  $$('.mancheta:not(.clara)').forEach(function(t){gsap.from(t,{opacity:0,duration:1.6,ease:'power2.out',scrollTrigger:{trigger:t,start:'top 85%',toggleActions:'play none none none'}})});
  $$('.gestos li').forEach(function(l){gsap.timeline({scrollTrigger:{trigger:l,start:'top 90%',end:'top 45%',scrub:.6}}).from($('h2',l),{xPercent:-7,opacity:.12,ease:'none'},0).from($('p',l),{opacity:0,ease:'none'},.4)});
  var G={telon:'inset(0% 0% 100% 0%)',sube:'inset(100% 0% 0% 0%)',lado:'inset(0% 100% 0% 0%)',abre:'inset(18% 14% 18% 14%)'};
  $$('[data-gesto]').forEach(function(m){var g=m.dataset.gesto,i=$('img',m);
    if(G[g])gsap.timeline({scrollTrigger:{trigger:m,start:'top 84%',toggleActions:'play none none none'}})
      .fromTo(m,{clipPath:G[g]},{clipPath:'inset(0% 0% 0% 0%)',duration:g==='abre'?1.8:1.4,ease:'expo.inOut',clearProps:'clipPath'},0)
      .from(i,{scale:1.22,duration:2,ease:'power3.out',clearProps:'transform'},.1);
    if(g==='crece')gsap.fromTo(m,{clipPath:'inset(22% 26% 22% 26%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:m,start:'top 95%',end:'top 15%',scrub:.6}});
  });
  /* portadas de letras */
  $$('.pastel').forEach(function(p){gsap.from(p.children,{yPercent:60,rotation:function(i){return i===1?-14:0},opacity:0,duration:1.5,ease:suave,stagger:.14,scrollTrigger:{trigger:p,start:'top 85%',toggleActions:'play none none none'}})});
  $$('.titular').forEach(function(p){gsap.from($$('b',p),{yPercent:105,duration:1.5,ease:suave,stagger:.055,delay:.15,scrollTrigger:{trigger:p,start:'top 95%',toggleActions:'play none none none'}})});
  /* RESET CLUB: entra despacio, como quien suelta el aire */
  $$('.calma').forEach(function(p){gsap.from(p.children,{letterSpacing:'.12em',opacity:0,duration:2.6,ease:'power2.out',stagger:.35,scrollTrigger:{trigger:p,start:'top 80%',toggleActions:'play none none none'}})});
  $$('.brillo').forEach(function(p){gsap.from($$('b',p),{yPercent:70,opacity:0,duration:1.4,ease:suave,stagger:.1,scrollTrigger:{trigger:p,start:'top 85%',toggleActions:'play none none none'}});
    gsap.fromTo($('.fiesta',p),{xPercent:9},{xPercent:-3,ease:'none',scrollTrigger:{trigger:p,start:'top bottom',end:'bottom top',scrub:.6}})});
  /* profundidad dentro de la foto */
  $$('[data-hondo] img').forEach(function(i){gsap.fromTo(i,{yPercent:-5,scale:1.12},{yPercent:5,scale:1.12,ease:'none',scrollTrigger:{trigger:i.closest('.marco'),start:'top bottom',end:'bottom top',scrub:true}})});
  /* el fondo cambia de color al llegar */
  $$('.llamada,.revista:not(.primera)').forEach(function(s){gsap.from(s,{backgroundColor:'#FAF8F4',ease:'none',scrollTrigger:{trigger:s,start:'top 85%',end:'top 35%',scrub:true}})});
  if($('.pie .logo'))gsap.from('.pie .logo path',{yPercent:60,opacity:0,duration:1,ease:'power3.out',stagger:.02,scrollTrigger:{trigger:'.pie',start:'top 75%',toggleActions:'play none none none'}});

  mm.add({ancho:'(min-width:62.01rem)',movil:'(max-width:62rem)'},function(c){
    var A=c.conditions.ancho;
    /* la portada se recoge en una ventana y deja ver la pregunta */
    if($('.apertura')){
      gsap.timeline({scrollTrigger:{trigger:'.apertura',start:'top top',end:'bottom bottom',scrub:.5}})
        .to('.apertura .letras',{autoAlpha:0,yPercent:-12,duration:.28,ease:'power1.in'},0)
        .fromTo('.lente',{clipPath:'inset(0% 0% 0% 0%)'},{clipPath:A?'inset(13% 4.4% 13% 46%)':'inset(10% 5% 43% 22%)',duration:.6,ease:'power2.inOut'},.08)
        .fromTo('.manifiesto',{opacity:0,y:50},{opacity:1,y:0,duration:.26,ease:'power2.out'},.46)
        .to({},{duration:.28});
    }
    /* capas a distinta velocidad */
    $$('[data-plano]').forEach(function(m){var d=+m.dataset.plano*(A?1:.45);gsap.fromTo(m,{yPercent:-d},{yPercent:d,ease:'none',scrollTrigger:{trigger:m.parentNode,start:'top bottom',end:'bottom top',scrub:true}})});
    /* recorrido horizontal */
    if(A&&$('.pista')){
      var p=$('.pista'),va=function(){return Math.max(0,p.scrollWidth-innerWidth)};
      var h=gsap.to(p,{x:function(){return -va()},ease:'none',scrollTrigger:{trigger:'.recorrido',start:'top top',end:function(){return '+='+va()},pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1}});
      $$('.pista .marco img').forEach(function(i,k){gsap.fromTo(i,{scale:1.18,xPercent:-6},{scale:1.18,xPercent:6,ease:'none',scrollTrigger:{trigger:i.closest('.marco'),containerAnimation:h,start:'left right',end:'right left',scrub:true}})});
    }
    /* paseo por el jardín */
    if($('.ver')){
      var f=$('.ver .plano .marco');
      gsap.to(f,{x:function(){return -Math.max(0,f.scrollWidth-innerWidth)},ease:'none',scrollTrigger:{trigger:'.ver',start:'top top',end:'bottom bottom',scrub:.5,invalidateOnRefresh:true}});
    }
  });
  ScrollTrigger.sort();ScrollTrigger.refresh();
}
var ya=false;function una(){if(!ya){ya=true;listo()}}
document.fonts.ready.then(una);setTimeout(una,1500);
addEventListener('load',function(){ScrollTrigger.refresh()});
})();
