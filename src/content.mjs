export const services = [
  { slug:'ai-agents', name:'AI Agentic Automation', icon:'agent', category:'Intelligent operations', blurb:'Context-aware AI agents that move work across your tools and bring people in when a decision needs review.', intro:'Connect the emails, documents and business systems your team already uses. Configure agents to handle routine tasks and route exceptions to the right people.', features:[
    ['Document and email intake','Extract structured records from supplier emails, PDFs, WhatsApp orders and forms.'],
    ['Contextual customer support','Handle routine enquiries across WhatsApp, web and app channels, with human escalation.'],
    ['Cross-tool coordination','Keep ERP, CRM, Google Sheets, billing and logistics records in step.'],
    ['Exception alerts','Flag delayed shipments, low stock and unusual records for review.']
  ] },
  { slug:'business-automation', name:'Business Automation Suite', icon:'stack', category:'Connected workflows', blurb:'Explore 10 automations for sales, calls, onboarding and payments, plus nine modules for wider operations.', intro:'Choose workflows that solve a bottleneck today. Use the suite modules to connect the tools, records and approvals behind them.' },
  { slug:'enterprise-it', name:'Enterprise IT & Engineering', icon:'code', category:'Software and systems', blurb:'Custom software, web and mobile engineering, cloud infrastructure and system integration.', intro:'Design, build and maintain the software your operations depend on, from customer-facing apps to the internal systems behind them.' }
];

export const products = [
  { slug:'ct', name:'CT • Career Upskilling AI Platform', category:'Education & careers', blurb:'A unified learner profile and AI-guided career development from early education to the workplace.', intro:'Give learners and institutions one place to track progress, identify skill gaps and plan the next step.', features:[
    ['Unified learner passport','Keep achievements, skills and milestones connected across education stages.'],
    ['Multi-stakeholder portals','Give learners, families, educators and institutions views suited to their role.'],
    ['AI career and skill compass','Explore pathways and turn skill gaps into a practical learning plan.'],
    ['Real-world upskilling','Support progression from early childhood to higher education and industry.']
  ] },
  { slug:'book-your-food', name:'Book Your Food', category:'Reservations & pre-orders', blurb:'Help diners reserve a table and order ahead while restaurants plan capacity and prep.', intro:'Connect a diner’s arrival, table and food order so the restaurant has time to prepare.', features:[
    ['For diners','Browse the menu, request a reservation and select dishes ahead of arrival.'],
    ['For restaurant teams','Coordinate table availability, incoming orders and kitchen preparation windows.'],
    ['Guest updates','Keep diners informed as their reservation or order changes.']
  ] },
  { slug:'dine-mate', name:'Dine Mate', category:'In-venue dining', blurb:'A digital table concierge for menus, orders and service requests.', intro:'Give guests an easy way to make requests from their table and give staff one place to track them.', features:[
    ['QR table access','Open a table-specific digital menu from a guest’s phone.'],
    ['Order coordination','Route orders and updates between front-of-house and the kitchen.'],
    ['Service requests','Give guests a way to request assistance or the bill from their table.']
  ] }
];

export const plans = [
  { name:'Pilot Automation Sprint', price:'₹15,000', timing:'Starting price · 1–2 weeks', desc:'For teams starting with a single workflow or operational bottleneck.', perks:['One tailored AI agent or workflow','WhatsApp or email integration','Invoice OCR','Team approval actions','Two weeks of hypercare'] },
  { name:'Business Automation Suite', price:'₹45K – ₹1.8L', timing:'Department rollout · 2–4 weeks', desc:'For growing teams connecting ERP, CRM, messaging and billing.', perks:['Up to five multi-step workflows','Omnichannel customer support','ERP, CRM and spreadsheet sync','Exception alerts','Scheduled executive reports'], featured:true },
  { name:'Enterprise Agent Swarm', price:'₹3.5L – ₹10L', timing:'Multi-location rollout · 4–8 weeks', desc:'For distributed operations and multi-system deployments.', perks:['Multi-agent orchestration','SAP, Oracle or custom ERP integration','Tailored AI workflows','Security hardening','Dedicated architecture and support scope'] }
];

export const pages = [
  ['', 'Home', 'AI agents that move as one'],
  ['services', 'Services', 'AI automation, business workflows and enterprise engineering'],
  ...services.map(v=>['services/'+v.slug, v.name, v.blurb]),
  ['products', 'Products', 'Career upskilling and hospitality platforms'],
  ...products.map(v=>['products/'+v.slug, v.name, v.blurb]),
  ['pricing', 'Pricing', 'Indicative pricing and written quotes'],
  ['billing', 'Billing', 'Invoice requests and payment milestones'],
  ['about', 'About', 'About Arfentra Private Limited'],
  ['booking', 'Booking', 'Request a free systems architecture consultation']
];
export function isCatalogRoute(route) {
  const section = route.split('/')[0];
  return section === 'services' || section === 'products';
}
export const email = 'arfentra@gmail.com';
export const cin = 'U62013TZ2026PTC041310';
export const gstin = '33ABHCA0498F1ZS';
