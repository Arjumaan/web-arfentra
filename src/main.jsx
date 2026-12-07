import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { services, products, plans, email, cin, gstin, isCatalogRoute } from './content.mjs';
import { mountIntro } from './intro.mjs';
import { SiriWave } from '@/components/ui/siri-wave';
import { LiquidMetalButton } from '@/components/ui/liquid-metal-button';
import { SpotlightCard, connectCardSpotlights } from '@/components/ui/spotlight-card';
import { guides } from './guide.mjs';
import catalog from './catalog.json';
import './style.css';

const root = document.getElementById('root');
const { page, base } = root.dataset;
const catalogPage = isCatalogRoute(page);
const url = (route = '') => base + (location.protocol === 'file:' ? (route ? route+'/' : '') + 'index.html' : (route ? route+'/' : ''));
const media = name => base+'media/'+name;
const consult = (topic = '') => url('booking') + (topic ? '?topic='+encodeURIComponent(topic) : '');
const nav = [['','Home'],['services','Services'],['products','Products'],['pricing','Pricing'],['billing','Billing'],['about','About']];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const paths = {
  agent:'M6 8h12v11H6zM12 4v4M9 12h.01M15 12h.01M3 12v4m18-4v4m-12 0h6',
  stack:'m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5',
  code:'m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16',
  calendar:'M4 6h16v15H4zM8 3v6m8-6v6M4 11h16',
  bubble:'M20 10a8 8 0 0 1-8 8H5l1-4a8 8 0 1 1 14-4Z',
  arrow:'M4 12h15m-6-6 6 6-6 6',
  play:'m9 5 11 7-11 7Z',
  check:'m5 12 4 4L19 6'
};
function Icon({ name }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
function Button({ href, children, light = false, className = '', ...props }) {
  return <LiquidMetalButton {...props} className={'button '+className} tone={light?'light':'dark'} href={href}>{children}</LiquidMetalButton>;
}
function Brand() {
  return <a className="brand" href={url()} aria-label="Arfentra home"><img src={media('arfentra-mark.png')} alt="" width="40" height="40"/><span>Arfentra</span></a>;
}
function Header() {
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState('');
  const header = useRef(null);
  const hoverTimer = useRef();
  useEffect(() => {
    const outside = event => {
      if (!header.current.contains(event.target)) {
        clearTimeout(hoverTimer.current);
        setMenu(''); setMobile(false);
      }
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      clearTimeout(hoverTimer.current);
      document.removeEventListener('pointerdown', outside);
    };
  }, []);
  return <header ref={header} className={'site-header'+(catalogPage?' over-accent-band':'')} onKeyDown={event => {
    if (event.key === 'Escape') {
      clearTimeout(hoverTimer.current);
      header.current.querySelector(menu ? '[aria-controls="catalog-'+menu+'"]' : '.nav-toggle')?.focus();
      setMenu(''); setMobile(false);
    }
  }}>
    <div className="header-inner">
      <Brand/>
      <LiquidMetalButton className="nav-toggle button" tone="light" aria-expanded={mobile} aria-controls="site-nav" onClick={()=>setMobile(!mobile)}>{mobile ? 'Close' : 'Menu'}</LiquidMetalButton>
      <nav id="site-nav" aria-label="Main navigation" className={mobile?'is-open':''}>
        {nav.map(([route, label]) => {
          const collection = route === 'services' ? services : route === 'products' ? products : null;
          return <div className={'nav-item'+(menu===route && collection?' nav-expanded':'')} key={route}
            onPointerEnter={event=>{
              if(event.pointerType!=='mouse'||!matchMedia('(min-width: 921px)').matches) return;
              clearTimeout(hoverTimer.current);
              setMenu(collection?route:'');
            }}
            onPointerLeave={event=>{
              if(event.pointerType!=='mouse'||!collection||!matchMedia('(min-width: 921px)').matches) return;
              if(event.currentTarget.contains(document.activeElement)) return;
              clearTimeout(hoverTimer.current);
              hoverTimer.current=setTimeout(()=>setMenu(current=>current===route?'':current),180);
            }}
            onBlur={event=>{
              if (collection && !event.currentTarget.contains(event.relatedTarget)) setMenu(current=>current===route?'':current);
            }}>
            <a className={page.split('/')[0]===route?'current':''} aria-current={page===route?'page':undefined} href={url(route)}>{label}</a>
            {collection && <><LiquidMetalButton className="disclose" viewMode="icon" tone="light" aria-label={'Show '+label.toLowerCase()+' menu'} aria-expanded={menu===route} aria-controls={'catalog-'+route} onClick={()=>{clearTimeout(hoverTimer.current);setMenu(menu===route?'':route);}}>⌄</LiquidMetalButton>
            <div className="mega" id={'catalog-'+route} hidden={menu!==route}>{collection.map(item=><a key={item.slug} href={url(route+'/'+item.slug)}><small>{item.category}</small><strong>{item.name}</strong><span>{item.blurb}</span></a>)}</div></>}
          </div>;
        })}
        <Button className="mobile-book" href={consult()}>Book a free call</Button>
      </nav>
      <Button className="header-book" href={consult()}>Book a free call <Icon name="arrow"/></Button>
    </div>
  </header>;
}
function Registries() {
  return <div className="registry-links">
    <a href="https://www.mca.gov.in/" aria-label="Ministry of Corporate Affairs official website"><img src={media('mca-wordmark.webp')} alt="" width="53" height="15"/> <span>↗</span></a>
    <a href="https://udyamregistration.gov.in/" aria-label="MSME Udyam official website"><img src={media('msme-wordmark.webp')} alt="" width="56" height="15"/> <span>↗</span></a>
  </div>;
}
function Footer({ replay }) {
  return <footer className="site-footer"><div className="wrap">
    <div className="footer-grid">
      <div><Brand/><p>AI agents that move as one.</p><a href={'mailto:'+email}>{email}</a></div>
      <div><h2>Services</h2>{services.map(item=><a key={item.slug} href={url('services/'+item.slug)}>{item.name}</a>)}</div>
      <div><h2>Products</h2>{products.map(item=><a key={item.slug} href={url('products/'+item.slug)}>{item.name}</a>)}</div>
      <div><h2>Company</h2>{nav.slice(3).map(([route,label])=><a key={route} href={url(route)}>{label}</a>)}<a href={consult()}>Booking & FAQ</a><LiquidMetalButton className="footer-replay" onClick={replay}>Replay intro</LiquidMetalButton></div>
    </div>
    <div className="footer-base"><small>© {new Date().getFullYear()} Arfentra Private Limited</small><Registries/></div>
  </div></footer>;
}
function Intro({ onClose }) {
  const canvas = useRef();
  const typeLayer = useRef();
  const wordmarkEl = useRef();
  const taglineEl = useRef();
  const progressBar = useRef();
  const skip = useRef();
  useEffect(() => {
    const prior = document.activeElement;
    document.body.classList.add('intro-open');
    skip.current.focus();
    const stop = mountIntro({
      canvas:canvas.current, typeLayer:typeLayer.current, wordmarkEl:wordmarkEl.current,
      taglineEl:taglineEl.current, progressBar:progressBar.current
    }, onClose);
    return () => {
      stop?.();
      document.body.classList.remove('intro-open');
      requestAnimationFrame(()=> { if (prior?.isConnected && prior !== document.body) prior.focus(); });
    };
  }, [onClose]);
  return <div className="intro" role="dialog" aria-modal="true" aria-label="Arfentra introduction" onKeyDown={e=>{
    if(e.key==='Escape') onClose();
    if(e.key==='Tab') e.preventDefault();
  }}>
    <canvas ref={canvas} aria-hidden="true"/>
    <div className="intro-type" ref={typeLayer}>
      <strong className="glass-wordmark" ref={wordmarkEl}>Arfentra</strong><span className="intro-tagline" ref={taglineEl}>AI agents that move as one</span>
    </div>
    <LiquidMetalButton className="button" tone="light" ref={skip} onClick={onClose}>Skip intro <Icon name="arrow"/></LiquidMetalButton>
    <div className="intro-progress" aria-hidden="true" ref={progressBar}/>
  </div>;
}
function HeroWave({ intro }) {
  const [paused,setPaused] = useState(false);
  return <div className="hero-wave">
    <SiriWave variant="wave" size={760} renderScale={.75} paused={paused||intro} className="rounded-none" style={{width:'100%',height:'100%'}} aria-hidden="true"/>
    <LiquidMetalButton className="wave-toggle" tone="light" onClick={()=>setPaused(!paused)}>{paused?'Resume wave':'Pause wave'}</LiquidMetalButton>
  </div>;
}
function SectionHead({ eyebrow, title, children }) {
  return <header className="section-head"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{children && <p className="lede">{children}</p>}</header>;
}
function Cards({ items, type }) {
  return <div className="cards">{items.map(item=><SpotlightCard className={'card '+(type==='products'?'product-card':'')} key={item.slug}>
    {type==='products' && <a className="card-image" tabIndex={-1} aria-hidden="true" href={url(type+'/'+item.slug)}><img src={media(item.slug+'.webp')} alt="" loading="lazy"/></a>}
    <div className="card-body">{item.icon && <span className="tile-icon"><Icon name={item.icon}/></span>}
      <p className="eyebrow">{item.category}</p><h2>{item.name}</h2><p>{item.blurb}</p>
      <a className="card-link" href={url(type+'/'+item.slug)} aria-label={'Explore '+item.name}>Explore {type==='services'?'service':'product'} <Icon name="arrow"/></a>
    </div>
  </SpotlightCard>)}</div>;
}
function Guide({ content }) {
  return <section className="guide">
    <div className="guide-copy"><h2>{content.title}</h2><p>{content.intro}</p></div>
    <ol className="guide-steps">{content.steps.map(([title,desc])=><li key={title}><h3>{title}</h3><p>{desc}</p></li>)}</ol>
    {content.groups.length > 0 && <div className="guide-groups"><h2>{content.groupTitle}</h2><div className="guide-grid">{content.groups.map(([title,desc])=><SpotlightCard key={title}><h3>{title}</h3><p>{desc}</p></SpotlightCard>)}</div></div>}
  </section>;
}
function ConsultationBand({ title, text, href = consult() }) {
  return <SpotlightCard as="section" className="consultation-band"><div><h2>{title}</h2><p>{text}</p></div><Button href={href}>Book a free call <Icon name="arrow"/></Button></SpotlightCard>;
}
function CompanyOverview() {
  return <section className="company-overview" id="company" aria-labelledby="company-heading">
    <div className="company-art" aria-hidden="true">
      <div className="glass-lens"><img src={media('arfentra-mark.png')} alt="" width="148" height="148"/></div>
    </div>
    <div className="company-copy">
      <p className="eyebrow">ABOUT THE COMPANY</p>
      <h2 id="company-heading">Meet Arfentra Private Limited</h2>
      <p>We build AI agents, business automation and enterprise software for organisations that rely on many teams and tools to get a single job done.</p>
      <p>Our work starts with the people who run the process. We map their handoffs, decide where AI can help, and build around the systems and approvals already in use.</p>
      <a className="card-link" href={url('about')}>About Arfentra <Icon name="arrow"/></a>
    </div>
  </section>;
}
function AutomationOverview() {
  return <section className="automation-overview" aria-labelledby="workload-heading">
    <p className="eyebrow"><i/> DRIVING AUTONOMOUS OPERATIONS THROUGH AI</p>
    <h2 id="workload-heading">Target <em>up to 40%</em> less repetitive work.</h2>
    <p className="lede">From autonomous AI agents and a nine-module Business Automation Suite to EdTech, hospitality platforms and full-stack IT engineering. Automation pilots start at <strong>{plans[0].price}</strong>.</p>
    <div className="actions"><Button href={url('booking')+'#estimate'}>Estimate your savings <Icon name="arrow"/></Button><a className="card-link" href={url('services/business-automation')+'#automation-workflows'}>Explore 10 automation workflows <Icon name="arrow"/></a><a className="card-link" href={url('pricing')}>View pricing <Icon name="arrow"/></a></div>
    <p className="workload-note">40% is the workload-reduction assumption used by the estimator. Actual results vary by workflow.</p>
  </section>;
}
function HomeServices() {
  return <section className="home-services wrap" aria-labelledby="home-services-heading">
    <div className="home-section-lead">
      <div><p className="eyebrow">SOLUTIONS</p><h2 id="home-services-heading">Connect the work behind your business.</h2></div>
      <div><p>From a single workflow to a wider rollout, choose where to start based on how your team works today.</p><a className="card-link" href={url('services')}>View all services <Icon name="arrow"/></a></div>
    </div>
    <Cards items={services} type="services"/>
  </section>;
}
const workflowExamples = [
  ['Capture a dispatch update from a form or message.','Match it to the shipment and current delivery status.','Notify dispatch or a supervisor when the delivery is at risk.','Record the outcome alongside proof of delivery.'],
  ['Collect a guest request at reception or through a booking channel.','Identify the reservation and the team responsible.','Route the request to the right colleague or department.','Update the guest record when the request is complete.'],
  ['Receive a pre-order or request tied to a table.','Check the menu items, table and expected timing.','Send the right information to the kitchen or floor team.','Record changes and close the request when it is handled.'],
  ['Receive a purchase request, invoice or service ticket.','Check the data against internal records and policies.','Send the request to the assigned approver or system.','Record the decision and report any unresolved exceptions.']
];
function HomeUseCases() {
  const [active,setActive] = useState(0);
  const useCases = guides.home.groups;
  return <section className="home-usecases wrap" aria-labelledby="usecases-heading">
    <div>
      <p className="eyebrow">INDUSTRIES</p>
      <h2 id="usecases-heading">See where automation fits.</h2>
      <div className="usecase-options">
        {useCases.map(([title,desc],i)=><div className="usecase-item" key={title}>
          <h3><LiquidMetalButton tone={active===i?'dark':'light'} aria-expanded={active===i} aria-controls={'usecase-'+i} onClick={()=>setActive(i)}>
            {title}<span aria-hidden="true">{active===i?'−':'+'}</span>
          </LiquidMetalButton></h3>
          <p id={'usecase-'+i} hidden={active!==i}>{desc}</p>
        </div>)}
      </div>
    </div>
    <SpotlightCard className="usecase-visual" as="div">
      <p className="eyebrow">WORKFLOW DESIGN</p>
      <h3>{useCases[active][0]}</h3>
      <ol>{guides.home.steps.map(([title],i)=><li key={title}><strong>{title}</strong><p>{workflowExamples[active][i]}</p></li>)}</ol>
      <a className="card-link" href={url('services/ai-agents')}>Explore AI Agentic Automation <Icon name="arrow"/></a>
    </SpotlightCard>
  </section>;
}
function Home({ replay, intro }) {
  useEffect(()=>{
    const header=document.querySelector('.site-header');
    let frame=0;
    const refresh=()=>{
      frame=0;
      const belowHeader=document.elementFromPoint(window.innerWidth/2,header.getBoundingClientRect().bottom+2);
      header.classList.toggle('over-accent-band',Boolean(belowHeader?.closest('.editorial-band')));
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(refresh);};
    refresh();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    return ()=>{
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      cancelAnimationFrame(frame);
      header.classList.remove('over-accent-band');
    };
  },[intro]);
  return <div className="editorial-home">
    <section className="home-opening editorial-band">
      <div className="hero wrap">
        <div className="hero-stage">
        <HeroWave intro={intro}/>
        <div className="hero-copy">
          <h1><span className="glass-wordmark">Arfentra</span><span className="hero-company-suffix">Private Limited</span></h1>
          <p className="hero-tagline">AI agents that move as one.</p>
          <p className="lede">Connect your tools, automate routine work, and give your teams more time for the decisions that need them.</p>
          <div className="actions"><Button href={consult()}>Book a free call <Icon name="arrow"/></Button><Button light href={url('services')}>Explore services</Button></div>
          <div className="hero-utility"><LiquidMetalButton className="replay" tone="light" onClick={replay}><Icon name="play"/> Play logo intro</LiquidMetalButton><a href="#home-solutions" className="text-button">Explore solutions ↓</a></div>
        </div>
        </div>
        <div className="hero-sectors"><span>BUILT FOR</span><ul><li>Logistics</li><li>Hospitality</li><li>Restaurants</li><li>Enterprise operations</li></ul></div>
      </div>
    </section>
    <div className="editorial-band" id="home-solutions">
      <div className="wrap"><AutomationOverview/></div>
      <HomeServices/>
    </div>
    <section className="home-products wrap" aria-labelledby="home-products-heading">
      <div className="home-section-lead"><div><p className="eyebrow">PRODUCTS</p><h2 id="home-products-heading">Platforms built for specific work.</h2></div><div><p>Explore learning, reservations, and in-venue service platforms.</p><a className="card-link" href={url('products')}>All products <Icon name="arrow"/></a></div></div>
      <Cards items={products} type="products"/>
    </section>
    <div className="editorial-band"><HomeUseCases/></div>
    <div className="wrap home-content">
      <CompanyOverview/>
      <ConsultationBand title="Start with one workflow" text="Bring an example of the work you want to improve. Together we can decide whether a pilot, product walkthrough or broader project makes sense."/>
    </div>
  </div>;
}
function Listing({ type }) {
  const isService = type === 'services';
  return <div className="wrap page"><SectionHead eyebrow={isService?'WHAT WE DO':'OUR PLATFORMS'} title={isService?'Services':'Products'}>{isService?'Automate a single workflow or connect operations across your business.':'Purpose-built platforms for learning, reservations and the dining experience.'}</SectionHead><Cards items={isService?services:products} type={type}/>
    <Guide content={guides[type]}/><ConsultationBand title={isService?'Discuss your workflow':'See a platform in context'} text={isService?'Tell us what the team handles today and where work slows down.':'We can walk through an example that fits your institution or restaurant.'}/>
  </div>;
}
function Detail({ item, type }) {
  const [selected, select] = useState([]);
  const suite = item.slug==='business-automation';
  const sections = suite
    ? [
        { id:'automation-workflows', name:'Automation workflows', cards:catalog.automations },
        { id:'suite-modules', name:'Suite modules', cards:catalog.modules },
      ]
    : [{ cards:item.features?.map(([title, desc])=>({title, desc})) || catalog.engineering }];
  const bookingHref = consult(item.name) + (selected.length?'&modules='+encodeURIComponent(selected.join(', ')):'');
  return <div className="wrap page"><a className="back" href={url(type)}>← All {type}</a>
    <div className={type==='products'?'detail-split':''}>
      <SectionHead eyebrow={item.category} title={item.name}>{item.intro}</SectionHead>
      {type==='products' && <img className="detail-image" src={media(item.slug+'.webp')} alt=""/>}
    </div>
    {sections.map(({id, name, cards})=><div className={suite?'suite-catalog':undefined} id={id} key={name || item.slug}>
      {suite && <><h2>{name}</h2><p className="muted">Choose {id==='automation-workflows'?'the workflows':'any additional modules'} you’d like to discuss in your consultation.</p></>}
      <div className="cards feature-grid">{cards.map(({title, desc, tag})=><SpotlightCard className="card feature" key={title}>
        {id==='automation-workflows' && <p className="eyebrow">{tag}</p>}
        {suite ? <h3>{title}</h3> : <h2>{title}</h2>}
        <p>{desc}</p>
        {suite && <label className="module"><input type="checkbox" aria-label={'Include '+title+' in consultation'} checked={selected.includes(title)} onChange={ev=>select(ev.target.checked?[...selected,title]:selected.filter(name=>name!==title))}/> Include in consultation</label>}
      </SpotlightCard>)}</div>
    </div>)}
    <div className="actions detail-actions"><Button href={bookingHref}>{type==='products'?'Request a product walkthrough':'Request consultation'} <Icon name="arrow"/></Button><Button light href={url('pricing')}>View pricing</Button></div>
    <Guide content={guides[item.slug]}/>
    <ConsultationBand title={type==='products'?'See it in a walkthrough':'Talk through your next step'} text={type==='products'?'Bring a real example that we can use to explore how the platform would fit.':'We can review your current systems, priorities and what a first engagement could include.'} href={bookingHref}/>
  </div>;
}
function Pricing() {
  return <div className="wrap page"><SectionHead eyebrow="PROJECT PRICING" title="Clear investment. Written scope.">Start with a pilot or plan a broader rollout. Every quote defines the deliverables, milestones and payment schedule.</SectionHead>
    <div className="cards">{plans.map(plan=><SpotlightCard className={'card plan'+(plan.featured?' featured':'')} key={plan.name}>
      <h2>{plan.name}</h2><div className="price">{plan.price}</div><p className="timing">{plan.timing}</p><p>{plan.desc}</p>
      <ul>{plan.perks.map(perk=><li key={perk}><Icon name="check"/>{perk}</li>)}</ul>
      <Button href={consult(plan.name)} light={!plan.featured}>Request written quote <Icon name="arrow"/></Button>
    </SpotlightCard>)}</div>
    <p className="page-note">Pricing and delivery windows are indicative. Your written quote confirms the scope and terms. <a href={url('billing')}>View billing details →</a></p>
    <Guide content={guides.pricing}/>
  </div>;
}
function About() {
  return <div className="wrap page"><SectionHead eyebrow="ABOUT THE COMPANY" title="Arfentra Private Limited">We build autonomous AI agents, workflow automation and enterprise software for teams in logistics, hospitality, restaurants and other business operations.</SectionHead>
    <div className="cards"><SpotlightCard className="card feature"><h2>Company identifiers</h2><dl><dt>CIN</dt><dd>{cin}</dd><dt>GSTIN</dt><dd>{gstin}</dd></dl><Registries/></SpotlightCard>
    <SpotlightCard className="card feature"><h2>How we work</h2><p>We begin by mapping the workflow and identifying where automation can help. A written scope defines milestones, how the work is verified and what support follows delivery.</p><a className="card-link" href={url('services')}>Explore services <Icon name="arrow"/></a></SpotlightCard>
    <SpotlightCard className="card feature"><h2>Talk to our team</h2><p>Tell us what your team is trying to improve.</p><p><a href={'mailto:'+email}>{email}</a></p><a className="card-link" href={consult()}>Book a free call <Icon name="arrow"/></a></SpotlightCard></div>
    <Guide content={guides.about}/>
  </div>;
}

const endpoint = process.env.ARFENTRA_REQUEST_ENDPOINT;
function useRequest(kind) {
  const [result,setResult] = useState(null);
  const [busy,setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const subject = 'Arfentra '+kind+' request'+(data.Topic?' — '+data.Topic:'');
    const body = Object.entries(data).filter(([,value])=>value).map(([key,value])=>key+': '+value).join('\n');
    const draft = 'mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    if (!endpoint) { setResult({draft}); return; }
    setBusy(true);
    setResult(null);
    try {
      const response = await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,data}),signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw Error('Request rejected');
      setResult({sent:true});
    } catch {
      setResult({draft, failed:true});
    } finally {
      setBusy(false);
    }
  }
  return [submit,result,busy,()=>setResult(null)];
}
function RequestResult({ result, booking }) {
  if (!result) return null;
  return <div className="request-result" role="status">
    <strong>{result.sent?'Request sent':result.failed?'The request could not be delivered':'Your email draft is ready'}</strong>
    <p>{result.sent?(booking?'The team will reply to confirm your consultation time.':'The billing team will follow up by email.'):(booking?'Open the draft and send it to Arfentra. The team will confirm your preferred time by email.':'Open the draft and send it to the billing team.')}</p>
    {result.draft && <Button href={result.draft}>Open email draft <Icon name="arrow"/></Button>}
  </div>;
}
function Billing() {
  const [submit,result,busy,clearResult] = useRequest('billing');
  return <div className="wrap page"><SectionHead eyebrow="ACCOUNTS & INVOICES" title="Billing">Review project payment milestones or contact the team about an invoice, receipt, or billing update.</SectionHead>
    <div className="billing-grid">
      <SpotlightCard className="card feature"><h2>Payment milestones</h2><ol className="steps"><li><strong>Written quote</strong><p>Confirm scope and payment terms before kickoff.</p></li><li><strong>Kickoff advance</strong><p>The standard pilot starts with 50% advance. Enterprise terms can follow project milestones.</p></li><li><strong>Final settlement</strong><p>Follow the agreed schedule after delivery checks. Request a GST tax invoice or receipt below.</p></li></ol><a className="card-link" href={url('pricing')}>View pricing <Icon name="arrow"/></a></SpotlightCard>
      <form className="form-panel" onSubmit={submit} onChange={clearResult}>
        <h2>Contact billing</h2><div className="field-grid"><label>Full name<input name="Name" autoComplete="name" required maxLength="100"/></label><label>Work email<input name="Email" type="email" autoComplete="email" required maxLength="150"/></label>
        <label>Request type<select name="Topic" required><option value="">Choose a request</option><option>Request GST invoice</option><option>Request payment receipt</option><option>Update billing details</option><option>Ask about a payment milestone</option></select></label><label>Invoice or quote reference <small>Optional</small><input name="Reference" maxLength="100"/></label></div>
        <label>Message<textarea name="Message" required maxLength="1500" rows="4"/></label><LiquidMetalButton className="button" type="submit" disabled={busy}>{endpoint?'Send billing request':'Prepare billing email'} <Icon name="arrow"/></LiquidMetalButton>
        <RequestResult result={result}/>
      </form>
    </div>
    <Guide content={guides.billing}/>
  </div>;
}
const indiaTime = 'Asia/Kolkata';
const istDate = new Intl.DateTimeFormat('en-CA',{timeZone:indiaTime,year:'numeric',month:'2-digit',day:'2-digit'});
const dateFormat = new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric',year:'numeric'});
const monthFormat = new Intl.DateTimeFormat('en-IN',{timeZone:'UTC',month:'long',year:'numeric'});
const times = ['10:00 AM','11:30 AM','1:00 PM','2:30 PM','4:00 PM'];
const numbers = new Intl.NumberFormat('en-IN');
const rupees = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
const sliders = [
  { key:'team', label:'Operational team size', min:1, max:60, step:1, display:n=>n===1?'1 person':n+' people' },
  { key:'hours', label:'Daily repetitive hours per person', min:1, max:8, step:.5, display:n=>n+' hrs/day' },
  { key:'cost', label:'Blended hourly cost', min:100, max:800, step:25, display:n=>rupees.format(n)+' / hr' }
];
function SavingsEstimator({ choosePlan }) {
  const [values, setValues] = useState({team:8,hours:3.5,cost:250});
  const {team,hours,cost} = values;
  const monthly = Math.round(team*hours*24*.4);
  const yearly = monthly*12;
  const savings = yearly*cost;
  const plan = plans[team>=15||yearly>10000?2:team>=5?1:0];
  return <section className="roi" id="estimate" aria-labelledby="roi-title">
    <header className="roi-head"><p className="eyebrow">WORKLOAD & ROI ESTIMATOR</p><h2 id="roi-title">How much time and money could automation save?</h2><p>Adjust your team size, repetitive hours, and hourly cost to estimate the labour time you could free up.</p></header>
    <div className="roi-grid">
      <div className="roi-inputs">
        {sliders.map(({key,label,min,max,step,display})=><label className="roi-slider" key={key}>
          <span>{label}<strong aria-hidden="true">{display(values[key])}</strong></span>
          <input type="range" min={min} max={max} step={step} value={values[key]} aria-label={label} aria-valuetext={display(values[key])}
            onChange={event=>setValues({...values,[key]:Number(event.target.value)})}
            style={{'--filled':(values[key]-min)/(max-min)*100+'%'}}/>
        </label>)}
        <p className="roi-note">Assumes 24 working days per month and a 40% reduction in repetitive work. Monthly hours are rounded before annualising. These projections represent labour value and exclude implementation costs.</p>
      </div>
      <div className="roi-results">
        <div className="roi-metrics" role="status">
          <SpotlightCard className="roi-metric"><h3>Monthly hours saved</h3><strong>{numbers.format(monthly)} hrs</strong><p>{numbers.format(yearly)} hrs / year</p></SpotlightCard>
          <SpotlightCard className="roi-metric roi-money"><h3>Estimated annual labour value</h3><strong>{rupees.format(savings)}</strong><p>{rupees.format(monthly*cost)} / month</p></SpotlightCard>
        </div>
        <SpotlightCard className="roi-recommend">
          <div><p className="eyebrow">SUGGESTED STARTING TIER</p><h3>{plan.name}</h3><p>{plan.price} · {plan.timing}</p></div>
          <p>Your written scope confirms the right tier, timeline and payment terms.</p>
          <Button href="#booking-form" onClick={()=>choosePlan(plan.name)}>Request written scope <Icon name="arrow"/></Button>
        </SpotlightCard>
      </div>
    </div>
  </section>;
}
function bookingOptions(now = Date.now()) {
  const { year,month,day } = Object.fromEntries(istDate.formatToParts(new Date(now)).map(({type,value})=>[type,value]));
  return Array.from({length:9},(_,i)=>new Date(Date.UTC(Number(year),Number(month)-1,Number(day)+i+1)))
    .filter(date=>date.getUTCDay()!==0 && date.getUTCDay()!==6).slice(0,5);
}
function BookingDatePicker({ clearResult }) {
  const [dates] = useState(bookingOptions);
  const [choice, setChoice] = useState(dates[0]);
  const [month, setMonth] = useState(0);
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const monthKeys = [...new Set(dates.map(date=>date.toISOString().slice(0,7)))];
  const first = new Date(monthKeys[month]+'-01T00:00:00Z');
  const count = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  const firstWeekday = (first.getUTCDay()+6)%7;
  const available = new Map(dates.filter(date=>date.toISOString().startsWith(monthKeys[month])).map(date=>[date.getUTCDate(),date]));
  const close = () => { setOpen(false); trigger.current.focus(); };
  return <fieldset className="booking-date" onKeyDown={event=>{
    if (event.key==='Escape' && open) { event.preventDefault(); close(); }
  }}>
    <legend>Preferred date</legend>
    <input type="hidden" name="Date" value={dateFormat.format(choice)}/>
    <LiquidMetalButton className="calendar-trigger" ref={trigger} aria-expanded={open} aria-controls="booking-calendar"
      onClick={()=>{
        if (!open) setMonth(monthKeys.indexOf(choice.toISOString().slice(0,7)));
        setOpen(!open);
      }}>
      <Icon name="calendar"/><span>{dateFormat.format(choice)}</span><span className="calendar-chevron" aria-hidden="true">⌄</span>
    </LiquidMetalButton>
    <div className="calendar-well" id="booking-calendar" hidden={!open}>
      <div className="calendar-top">
        <LiquidMetalButton viewMode="icon" aria-label="Previous month" disabled={month===0} onClick={()=>setMonth(month-1)}>‹</LiquidMetalButton>
        <strong aria-live="polite">{monthFormat.format(first)}</strong>
        <LiquidMetalButton viewMode="icon" aria-label="Next month" disabled={month===monthKeys.length-1} onClick={()=>setMonth(month+1)}>›</LiquidMetalButton>
      </div>
      <div className="calendar-grid" role="group" aria-label={'Dates in '+monthFormat.format(first)}>
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=><span className="calendar-weekday" aria-hidden="true" key={day}>{day}</span>)}
        {Array.from({length:firstWeekday},(_,i)=><span aria-hidden="true" key={'blank'+i}/>)}
        {Array.from({length:count},(_,i)=>{
          const day=i+1;
          const date=available.get(day);
          return date ? <LiquidMetalButton key={day} className="calendar-day" tone={date===choice?'light':'dark'} aria-pressed={date===choice}
            aria-label={dateFormat.format(date)} onClick={()=>{setChoice(date);clearResult();close();}}>{day}</LiquidMetalButton>
            : <span key={day} className="calendar-day unavailable" aria-hidden="true">{day}</span>;
        })}
      </div>
      <p>Choose one of the next five business days.</p>
    </div>
  </fieldset>;
}
const faqs = [
  ['What happens during the consultation?','We discuss your workflows, current tools and where automation could help. Bring one bottleneck or a short list of priorities.'],
  ['Does selecting a time confirm my booking?','Your selection is a preferred time in India Standard Time. The Arfentra team will confirm availability by email.'],
  ['How much does an automation project cost?','Pilot projects start at ₹15,000. Final pricing, taxes and milestones depend on the scope and are set out in your written quote.'],
  ['Can you connect to the tools we already use?','The team can scope integrations with tools such as Tally, Zoho, SAP, Salesforce and Google Sheets. Access depends on your setup.'],
  ['Can I request a product walkthrough?','Yes. Choose CT, Book Your Food or Dine Mate as your area of interest so we can tailor the conversation.'],
  ['Where can I ask for a GST invoice?','Visit the Billing page and select “Request GST invoice.” Include your invoice or quote reference if you have one.']
];
function Booking() {
  const [submit,result,busy,clearResult] = useRequest('consultation');
  const params = new URLSearchParams(location.search);
  const topics = [...services.map(v=>v.name),...products.map(v=>v.name),...plans.map(v=>v.name),'General consultation'];
  const [topic,setTopic] = useState(()=>topics.includes(params.get('topic'))?params.get('topic'):'');
  return <div className="wrap page booking-page"><SectionHead eyebrow="FREE CONSULTATION" title="Reserve your systems architecture session">Pick a preferred date and time to discuss your workflow and the systems behind it.</SectionHead>
    <a className="card-link estimate-jump" href="#estimate">Estimate potential savings <span aria-hidden="true">↓</span></a>
    <form className="form-panel booking-form" id="booking-form" tabIndex={-1} onSubmit={submit} onChange={clearResult}>
      <BookingDatePicker clearResult={clearResult}/>
      <fieldset><legend>Preferred time <small>India Standard Time</small></legend><div className="slot-grid">{times.map((time,i)=><label className="slot" key={time}><input type="radio" name="Time" value={time+' IST'} defaultChecked={i===0} required/><span>{time}</span></label>)}</div></fieldset>
      <div className="field-grid">
        <label>Full name<input name="Name" placeholder="Your name" autoComplete="name" required maxLength="100"/></label>
        <label>Work email<input name="Email" placeholder="you@company.com" type="email" autoComplete="email" required maxLength="150"/></label>
        <label>Company name<input name="Company" placeholder="Your company" autoComplete="organization" required maxLength="120"/></label>
        <label>Phone number <small>Optional</small><input name="Phone" type="tel" placeholder="+91" autoComplete="tel" pattern="[+0-9 .\-]{7,25}" maxLength="25"/></label>
        <label className="full">Area of interest<select name="Topic" required value={topic} onChange={event=>setTopic(event.target.value)}><option value="">Choose a service or product</option>{[...new Set(topics)].map(name=><option key={name}>{name}</option>)}</select></label>
      </div>
      <label>What would you like to automate? <small>Optional</small><textarea rows="4" name="Context" defaultValue={params.get('modules')?'Workflows and modules to discuss: '+params.get('modules').slice(0,800):''} maxLength="1500"/></label>
      <div className="request-actions"><p>Arfentra will confirm availability by email.</p><LiquidMetalButton className="button" type="submit" disabled={busy}>{endpoint?'Request consultation':'Prepare booking email'} <Icon name="arrow"/></LiquidMetalButton></div>
      <RequestResult result={result} booking/>
    </form>
    <SavingsEstimator choosePlan={plan=>{setTopic(plan);clearResult();}}/>
    <section className="faq" id="faq"><p className="eyebrow">BOOKING FAQ</p><h2>Frequently asked questions</h2>{faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}{q.startsWith('Where')&&<> <a href={url('billing')}>Open Billing →</a></>}</p></details>)}</section>
    <Guide content={guides.booking}/>
  </div>;
}

const commands = [
  ['1','AI','services',services[0]],['2','Suite','services',services[1]],['3','CT','products',products[0]],
  ['4','Food','products',products[1]],['5','Dine','products',products[2]],['6','IT','services',services[2]]
];
function Concierge() {
  const [open,toggle] = useState(false);
  const [message,setMessage] = useState('');
  const [history,update] = useState([]);
  const log = useRef();
  const trigger = useRef();
  const close = useRef();
  useEffect(()=>{ if(open) close.current.focus(); },[open]);
  useEffect(()=>{ if(log.current) log.current.scrollTop=log.current.scrollHeight; },[history,open]);
  function reply(input) {
    const command = input.trim().toUpperCase();
    if (!command) return;
    const item = commands.find(entry=>entry[0]===command || entry[1].toUpperCase()===command || entry[3].name.toUpperCase()===command);
    let answer = ['Choose a topic below, or type MENU, PRICE or DEMO.'];
    if (item) answer = [item[3].blurb, item[3].name, url(item[2]+'/'+item[3].slug)];
    if (['PRICE','PRICING'].includes(command)) answer = ['Pilot projects start at ₹15,000. Explore the three project tiers for indicative ranges.', 'View pricing',url('pricing')];
    if (['DEMO','BOOK','BOOKING'].includes(command)) answer = ['Choose a preferred date and time to talk to our team.', 'Open booking',consult()];
    if (command==='MENU') answer = ['1 AI Automation · 2 Business Suite · 3 CT · 4 Book Your Food · 5 Dine Mate · 6 Enterprise IT'];
    update([...history, [input, answer]]);
    setMessage('');
  }
  function dismiss() { toggle(false); requestAnimationFrame(()=>trigger.current.focus()); }
  return <aside className="concierge" aria-label="Arfentra Concierge" onKeyDown={event=>{ if(open && event.key==='Escape') dismiss(); }}>
    {open && <div className="chat" id="concierge-panel">
      <div className="chat-head"><img src={media('arfentra-mark.png')} width="35" height="35" alt=""/><div><strong>Arfentra Concierge</strong><small>Services, products and booking</small></div><LiquidMetalButton className="chat-menu" tone="light" onClick={()=>reply('MENU')}>Menu</LiquidMetalButton><LiquidMetalButton ref={close} className="close" viewMode="icon" tone="light" onClick={dismiss} aria-label="Close concierge">×</LiquidMetalButton></div>
      <div className="chat-log" role="log" ref={log}><p className="bubble">Hi, I can help you find an Arfentra service, product, price or consultation.</p>{history.map(([input,[text,label,href]],i)=><div key={i}><p className="bubble guest">{input}</p><p className="bubble">{text}{href&&<a href={href}>{label} →</a>}</p></div>)}</div>
      <div className="chat-chips">{commands.map(([n,label])=><LiquidMetalButton onClick={()=>reply(n)} key={n}>{n} · {label}</LiquidMetalButton>)}<LiquidMetalButton onClick={()=>reply('PRICE')}>Price</LiquidMetalButton><LiquidMetalButton onClick={()=>reply('DEMO')}>Demo</LiquidMetalButton></div>
      <form onSubmit={e=>{e.preventDefault();reply(message);}}><input value={message} onChange={e=>setMessage(e.target.value)} maxLength="100" aria-label="Concierge message" placeholder="Type 1–6, PRICE, or DEMO"/><LiquidMetalButton className="button" type="submit">Send</LiquidMetalButton></form>
    </div>}
    <LiquidMetalButton ref={trigger} className="concierge-trigger" aria-expanded={open} aria-controls={open?'concierge-panel':undefined} onClick={()=>open?dismiss():toggle(true)}><Icon name="bubble"/> <span>Arfentra Concierge</span></LiquidMetalButton>
  </aside>;
}
function shouldShowIntro() {
  const navigation = performance.getEntriesByType('navigation')[0];
  return !page && !location.hash && !reducedMotion.matches && navigation?.type!=='back_forward';
}
function App() {
  const [intro,setIntro] = useState(shouldShowIntro);
  const closeIntro = useRef(()=>setIntro(false));
  const replay = ()=>setIntro(true);
  const main = useRef(null);
  useEffect(() => connectCardSpotlights(main.current), []);
  useEffect(() => {
    if (intro || reducedMotion.matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('has-entered');
        observer.unobserve(target);
      }
    }, {rootMargin:'0px 0px -5% 0px', threshold:0.12});
    // Keep content visible by default so skipped animations never hide navigation or forms.
    const sections = main.current.querySelectorAll('.section-head, .automation-overview, .company-overview, .home-section-lead, .usecase-visual, .cards > .card:not(:has(input)), .guide-copy, .guide-steps > li, .guide-grid > article, .faq > h2, .consultation-band');
    sections.forEach(section => {
      if (section.getBoundingClientRect().bottom >= 0) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [intro]);
  const [type, slug] = page.split('/');
  const routeItem = slug && (type==='services'?services:products).find(v=>v.slug===slug);
  const content = routeItem ? <Detail item={routeItem} type={type}/> : {
    '': <Home replay={replay} intro={intro}/>, services:<Listing type="services"/>, products:<Listing type="products"/>,
    pricing:<Pricing/>, billing:<Billing/>, about:<About/>, booking:<Booking/>
  }[page];
  return <><div className={catalogPage?'catalog-theme':!page&&!intro?'home-revealed':undefined} inert={intro||undefined}>
    <a className="skip-link" href="#main">Skip to content</a><Header/><main id="main" ref={main} tabIndex="-1">{content}</main><Footer replay={replay}/><Concierge/>
  </div>{intro&&<Intro onClose={closeIntro.current}/>}</>;
}

createRoot(root).render(<App/>);
