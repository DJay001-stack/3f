import {useEffect, useRef, useState} from 'react';
import {Link} from '@tanstack/react-router';
import {ArrowDown, ArrowUpRight, Snowflake, ShieldCheck, HeartHandshake} from 'lucide-react';
import {useStore} from './context';
import type {Section} from '@/lib/store.types';
import hero from '@/assets/fresh-seafood-hero.png.asset.json';

// Only URL metadata enters the bundle. Frames are fetched near the current position.
const assets = import.meta.glob<{default: {url: string}}>('../../assets/fresh-sequence/*.asset.json', {eager: true});
const frames = Object.entries(assets).sort(([a], [b]) => a.localeCompare(b)).map(([, asset]) => asset.default.url);

export function AnimatedWelcome({section}: {section: Section}) {
  const {settings} = useStore();
  const wrapper = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [calm, setCalm] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const still = calm || disabled;
  const whatsapp = `https://wa.me/${settings['whatsapp']}?text=${encodeURIComponent('Bonjour, je souhaite commander des produits frais.')}`;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setCalm(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const element = wrapper.current;
    const surface = canvas.current;
    if (!element || !surface || still) return;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    let disposed = false;
    let raf = 0;
    let target = 0;
    const images = new Map<number, HTMLImageElement>();
    const pending = new Set<number>();
    const draw = (image: HTMLImageElement) => {
      if (disposed) return;
      ctx.drawImage(image, 0, 0, surface.width, surface.height);
      surface.style.opacity = '1';
    };
    const load = (index: number) => {
      const url = frames[index];
      if (!url || pending.has(index) || images.has(index)) return;
      pending.add(index);
      const image = new Image();
      image.onload = () => {
        pending.delete(index);
        if (disposed) return;
        images.set(index, image);
        if (index === target) draw(image);
        for (const key of images.keys()) if (Math.abs(key - target) > 6) images.delete(key);
      };
      image.onerror = () => pending.delete(index);
      image.src = url;
    };
    const update = () => {
      raf = 0;
      const rect = element.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const distance = element.offsetHeight - surface.parentElement!.offsetHeight;
      const position = Math.min(1, Math.max(0, -rect.top / Math.max(1, distance)));
      setProgress(position);
      setStep(position < .32 ? 0 : position < .7 ? 1 : 2);
      target = Math.round(position * (frames.length - 1));
      const cached = images.get(target);
      if (cached) draw(cached);
      else load(target);
      // A bounded decoded cache avoids holding an entire film in phone memory.
      for (let offset = 1; offset <= 3; offset++) {load(target + offset); load(target - offset);}
    };
    const request = () => {if (!raf) raf = window.requestAnimationFrame(update);};
    update();
    window.addEventListener('scroll', request, {passive: true});
    window.addEventListener('resize', request);
    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      images.clear();
    };
  }, [still]);

  function goTo(index: number) {
    const element = wrapper.current;
    if (!element) return;
    const stage = element.querySelector<HTMLElement>('.welcome-stage');
    const distance = element.offsetHeight - (stage?.offsetHeight ?? 0);
    const position = index === 0 ? 0 : index === 1 ? .5 : .92;
    window.scrollTo({top: window.scrollY + element.getBoundingClientRect().top + distance * position, behavior: 'smooth'});
  }

  return <section ref={wrapper} className={`welcome-scroll${still ? ' welcome-still' : ''}`} aria-label="Découvrir Fish and Fresh Food">
    <div className="welcome-stage" data-testid="welcome-stage" data-step={still ? 0 : step}>
      <img className="welcome-photo" src={still ? section.image || hero.url : frames[0] || hero.url} width={1280} height={720} fetchPriority="high" alt="Sélection de poissons et fruits de mer sur glace"/>
      {!still && <canvas ref={canvas} width={768} height={432} className="welcome-film" aria-hidden="true"/>}
      <div className="welcome-shade"/>
      <div className="welcome-topline container"><span>FISH AND FRESH FOOD</span><span>DASSASGHO · OUAGADOUGOU</span></div>
      <div className="welcome-scenes container">
        <div className="welcome-scene" hidden={!still && step !== 0}>
          <span className="welcome-eyebrow"><span/>{section.subtitle || 'LE GOÛT DU FRAIS'}</span>
          <h1>{section.title || 'La fraîcheur, notre nature.'}</h1>
          <p>{section.body}</p>
          <div className="welcome-actions"><Link className="btn btn-primary" to="/produits">Découvrir le catalogue<ArrowUpRight size={18}/></Link><a className="btn btn-glass" href={whatsapp} target="_blank" rel="noreferrer">Commander sur WhatsApp<ArrowUpRight size={18}/></a></div>
        </div>
        <div className="welcome-scene" hidden={still || step !== 1}>
          <span className="welcome-eyebrow"><span/>LE MEILLEUR DE LA MER ET DE LA TERRE</span>
          <h2>Du frais.<br/><em>Tout simplement.</em></h2>
          <p>Des saveurs variées, une sélection soignée et une équipe à votre écoute.</p>
          <div className="welcome-promises"><span><Snowflake/>Fraîcheur</span><span><ShieldCheck/>Qualité</span><span><HeartHandshake/>Proximité</span></div>
        </div>
        <div className="welcome-scene" hidden={still || step !== 2}>
          <span className="welcome-eyebrow"><span/>VOTRE POISSONNERIE À DASSASGHO</span>
          <h2>Le frais vous attend.<br/><em>À Ouagadougou.</em></h2>
          <p>Découvrez notre sélection et contactez notre équipe pour les arrivages du jour.</p>
          <div className="welcome-actions"><Link className="btn btn-primary" to="/produits">Découvrir le catalogue<ArrowUpRight size={18}/></Link><a className="btn btn-glass" href={whatsapp} target="_blank" rel="noreferrer">Commander sur WhatsApp<ArrowUpRight size={18}/></a></div>
        </div>
      </div>
      <div className="welcome-bottom container">
        {!still && <><nav className="welcome-steps" aria-label="Étapes de l’accueil">{['La fraîcheur', 'Notre sélection', 'Commander'].map((label, index) => <button key={label} onClick={() => goTo(index)} aria-label={label} aria-current={step === index ? 'step' : undefined}><span>0{index + 1}</span><small>{label}</small></button>)}</nav><span className="welcome-hint">{step === 2 ? 'Découvrez la suite' : 'Faites défiler'}<ArrowDown size={16}/></span><div className="welcome-track" role="progressbar" aria-label="Progression de l’accueil" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}><span style={{transform: `scaleX(${progress})`}}/></div></>}
        {!calm && <button className="welcome-motion" onClick={() => setDisabled(!disabled)}>{disabled ? 'Activer les animations' : 'Désactiver les animations'}</button>}
      </div>
    </div>
  </section>;
}