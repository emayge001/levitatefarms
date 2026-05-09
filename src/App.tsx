import { useState, useRef, useEffect, CSSProperties } from "react";

type Product = { name: string; forms: string; desc: string; animals: string[]; symptoms: string[] };

type NavPage = "home" | "products" | "about" | "contact";

const PRODUCTS: Product[] = [
  { name: "Organic Anti-Biotics", forms: "Liquid (₦3,000/1L) · Powder (₦4,000/100g, ₦7,500/200g)", desc: "Combats bacterial diseases including CRD, Sinusitis, Fowl Cholera, Necrotic Enteritis, Quail Disease, Pullorum Disease, and Botulism. Enhances digestive enzyme production and strengthens immunity.", animals: ["poultry","chicken","turkey","livestock","ruminant","cow","goat","sheep"], symptoms: ["cough","coughing","diarrhea","cholera","sinusitis","respiratory","bacterial","infection","fever","loss of appetite","sneezing","necrotic","pullorum","botulism"] },
  { name: "Organic Egg Booster", forms: "Liquid (₦3,000/1L) · Powder (₦5,000/100g, ₦9,500/200g)", desc: "Enhances laying capacity in layer birds, promotes larger egg production, and effectively addresses Egg Drop Syndrome. Boosts immunity and improves digestibility.", animals: ["poultry","chicken","layer","birds","catfish","fish"], symptoms: ["egg drop","low egg","poor laying","egg quality","few eggs","not laying","reduced production","hatchability"] },
  { name: "Calcium & Immunity Booster", forms: "Liquid (₦4,500/1L)", desc: "Prevents leg paralysis caused by excessive weight in broiler birds. Alternative calcium source for poultry, supports bone health, aids bone-related disease treatment, and strengthens farm animal immunity.", animals: ["poultry","chicken","broiler","livestock"], symptoms: ["leg paralysis","weak legs","bone","calcium deficiency","lameness","can't walk","weak bones","immunity","low immunity"] },
  { name: "Organic Anti-CRD", forms: "Liquid (₦4,500/1L)", desc: "Formulated to treat Chronic Respiratory Disease (CRD), sneezing, coughing, infectious sinusitis, and Mycoplasma gallisepticum infections in poultry and livestock.", animals: ["poultry","chicken","turkey","livestock","ruminant"], symptoms: ["crd","chronic respiratory","mycoplasma","sneezing","coughing","respiratory disease","breathing difficulty","gasping","nasal discharge","wheezing"] },
  { name: "Organic Multivitamin", forms: "Liquid (₦3,000/1L) · Powder (₦4,000/100g, ₦7,500/200g)", desc: "Strengthens farm animal immunity, supports healthy weight gain, improves digestibility, and enhances nutrient absorption. Alternative source of Vitamin C, Riboflavin, Vitamin B6, and Iron.", animals: ["poultry","chicken","livestock","ruminant","cow","goat","sheep","pig","fish","catfish"], symptoms: ["weak","stunted growth","poor growth","weight loss","vitamin deficiency","poor appetite","lethargy","slow growth","malnutrition","pale","anemia"] },
  { name: "Organic Anti-Coccidiosis", forms: "Liquid (₦4,500/1L) · Powder (₦8,000/100g, ₦15,000/200g)", desc: "Effectively eradicates coccidiosis and eliminates oocyst microorganisms. Highly effective against Newcastle Disease. Enhances chicken immunity, helping birds resist infections and thrive.", animals: ["poultry","chicken","turkey","birds"], symptoms: ["coccidiosis","bloody stool","bloody droppings","newcastle","drooping wings","huddling","diarrhea with blood","cocci","listless","depression"] },
  { name: "Feed Toxin Binder & Immunity Booster", forms: "Powder (₦1,500/100g, ₦2,500/200g)", desc: "Binds feed-borne toxins, protecting livestock from harmful aflatoxins, fumonisins, and other mycotoxins. Strengthens immune system, enhances gut health, boosts metabolism, and improves disease resistance.", animals: ["poultry","livestock","chicken","cow","goat","pig","fish"], symptoms: ["mycotoxin","aflatoxin","toxin","poisoning","feed poisoning","poor immunity","gut health","bad feed","mold","fungal"] },
  { name: "Anti-Viral / Anti-Coccidiosis", forms: "Powder (₦8,000/100g, ₦15,000/200g)", desc: "Enhances health and immunity of livestock, reducing the risk of viral infection and coccidiosis in poultry farming. Made from African roots, spices, vegetables, and herbs.", animals: ["poultry","chicken","turkey","livestock"], symptoms: ["viral","virus","newcastle","gumboro","ibd","mareks","avian influenza","bird flu","coccidiosis","outbreak","mass death","sudden death"] },
];

const WHATSAPP = "2348105325804";
const buildWA = (p: Product, animal: string, symptoms: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hello Levitate Farms! I'd like to order:\n\n*Product:* ${p.name}\n*Available as:* ${p.forms}\n\n*My animal:* ${animal}\n*Symptoms:* ${symptoms}\n\nPlease confirm availability and delivery. Thank you!`)}`;

function matchProducts(text: string) {
  const inp = text.toLowerCase();
  return PRODUCTS.map(p => { let s=0; p.animals.forEach(a=>{if(inp.includes(a))s+=3}); p.symptoms.forEach(x=>{if(inp.includes(x))s+=2}); return {...p,s}; }).filter(p=>p.s>0).sort((a,b)=>b.s-a.s).slice(0,2);
}

// SVG-based animal illustrations for the livestock strip
type AnimalCardProps = { emoji: string; label: string; bg1: string; bg2: string };

const AnimalCard = ({ emoji, label, bg1, bg2 }: AnimalCardProps) => (
  <div style={{flexShrink:0,width:180,height:150,borderRadius:16,overflow:"hidden",position:"relative",background:`linear-gradient(135deg,${bg1},${bg2})`,boxShadow:"0 4px 20px rgba(0,0,0,0.12)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8}}>
    <span style={{fontSize:56,filter:"drop-shadow(0 2px 4px rgba(0,0,0,0.2))"}}>{emoji}</span>
    <div style={{position:"absolute",bottom:0,left:0,right:0,background:"linear-gradient(transparent,rgba(0,0,0,0.55))",padding:"10px 12px",color:"#fff",fontSize:12,fontWeight:600,textAlign:"center",fontFamily:"'DM Sans',sans-serif"}}>{label}</div>
  </div>
);

// Reliable farm image using picsum with seeds
type FarmImgProps = { seed: string; style: CSSProperties; alt: string; fallbackEmoji?: string; fallbackBg?: string };

const FarmImg = ({ seed, style, alt, fallbackEmoji = "🌾", fallbackBg = "linear-gradient(135deg,#2d6a4f,#52b788)" }: FarmImgProps) => {
  const [err, setErr] = useState(false);
  return err ? (
    <div style={{...style,background:fallbackBg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:60}}>{fallbackEmoji}</div>
  ) : (
    <img
      src={`https://picsum.photos/seed/${seed}/600/500`}
      alt={alt}
      style={style}
      onError={()=>setErr(true)}
      crossOrigin="anonymous"
    />
  );
};

const Logo = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="100" cy="100" r="95" fill="white" stroke="#e8f5e9" strokeWidth="2"/>
    <ellipse cx="100" cy="128" rx="68" ry="38" fill="#2d6a4f"/>
    <path d="M32 128 Q65 88 100 98 Q135 108 168 128" fill="#40916c"/>
    <path d="M32 133 Q60 113 100 120 Q140 127 168 133 L168 158 Q136 153 100 156 Q64 159 32 158Z" fill="#52b788"/>
    <path d="M58 128 Q78 110 100 114 Q122 118 142 128" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    <path d="M44 136 Q72 124 100 127 Q128 130 156 136" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.55"/>
    <path d="M57 83 Q82 22 147 36" stroke="#8bc34a" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
    {[0,1,2,3,4,5,6,7].map(i => {
      const t=i/7, x=57+t*90, y=83-Math.sin(t*Math.PI)*52+t*(-47);
      return <ellipse key={i} cx={x} cy={y} rx="8.5" ry="4.5" fill="#8bc34a" transform={`rotate(${-58+i*14} ${x} ${y})`}/>;
    })}
    <path d="M62 113 Q76 97 90 107 Q100 97 115 110 Q125 100 140 112" fill="#1b4332" opacity="0.65"/>
  </svg>
);

const Leaves = () => (
  <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:0}}>
    {[...Array(8)].map((_,i)=>(
      <div key={i} style={{position:"absolute",left:`${8+i*11}%`,top:"-30px",animation:`fall ${4.5+i*0.6}s linear ${i*0.6}s infinite`,opacity:0.12}}>
        <svg width="20" height="20" viewBox="0 0 24 24"><path d="M17 8C8 10 5.9 16.17 3.82 19.82c-.18.32.26.68.52.45C5.54 19.22 8.09 17.85 11 17c3-1 6-3.5 8-9 0 0-1.5 1-2 0z" fill="#fff"/></svg>
      </div>
    ))}
    <style>{`@keyframes fall{0%{transform:translateY(-30px) rotate(0deg);opacity:0.15}100%{transform:translateY(105vh) rotate(380deg);opacity:0}}`}</style>
  </div>
);

const WAIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const GREETING = { role:"ai", text:"Hello! 🌿 I'm the Levitate Farms AI Health Assistant.\n\nTell me about your livestock — what type of animal do you have, and what symptoms are they showing? I'll suggest the best organic product for them." };

export default function App() {
  const [page, setPage] = useState("home");
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); },[messages,loading]);
  useEffect(()=>{ if(chatOpen) setTimeout(()=>inputRef.current?.focus(),120); },[chatOpen]);

  async function send() {
    const text = input.trim(); if(!text||loading) return;
    setInput(""); setMessages(m=>[...m,{role:"user",text}]); setLoading(true);
    try {
      const ctx = PRODUCTS.map(p=>`- ${p.name}: ${p.symptoms.join(", ")}; for ${p.animals.join(", ")}; ${p.forms}`).join("\n");
      const hist = [...messages,{role:"user",text}].map(m=>({role:m.role==="ai"?"assistant":"user",content:m.text}));
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:`You are Levitate Farms AI Health Assistant. Help African farmers find the right organic ethnoveterinary products.\n\nProducts:\n${ctx}\n\nRules:\n- Ask for animal type and symptoms if not given\n- Recommend 1-2 products from the list only\n- Be warm, concise, practical\n- End with: ⚠️ Consult a veterinarian for confirmation.\n- Don't recommend outside the catalogue`,messages:hist})});
      const data = await res.json();
      const aiText = data.content?.map((c: any) => c.text || "").join("") || "I couldn't process that. Please try again.";
      const matched = matchProducts(text);
      setMessages(m=>[...m,{role:"ai",text:aiText,products:matched.length?matched:null,userInput:text}]);
    } catch(e) {
      setMessages(m=>[...m,{role:"ai",text:"Sorry, connection issue. Please try again or reach us on WhatsApp."}]);
    }
    setLoading(false);
  }

  const navTo = (p: NavPage) => { setPage(p); setMenuOpen(false); window.scrollTo(0,0); };

  const LIVESTOCK = [
    {emoji:"🐄",label:"Cattle & Cows",bg1:"#5c4033",bg2:"#8d6e63"},
    {emoji:"🐔",label:"Poultry & Chickens",bg1:"#e65100",bg2:"#ff8f00"},
    {emoji:"🐐",label:"Goats",bg1:"#33691e",bg2:"#558b2f"},
    {emoji:"🐑",label:"Sheep",bg1:"#455a64",bg2:"#78909c"},
    {emoji:"🦆",label:"Ducks & Turkeys",bg1:"#00695c",bg2:"#26a69a"},
    {emoji:"🐟",label:"Fish & Catfish",bg1:"#0277bd",bg2:"#039be5"},
    {emoji:"🐖",label:"Pigs",bg1:"#ad1457",bg2:"#e91e8c"},
    {emoji:"🐓",label:"Broilers & Layers",bg1:"#6a1b9a",bg2:"#ab47bc"},
  ];

  return (
    <div style={{fontFamily:"'DM Sans',sans-serif",background:"#f7faf5",minHeight:"100vh",overflowX:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        :root{--g1:#1b4332;--g2:#2d6a4f;--g3:#40916c;--g4:#52b788;--lime:#8bc34a;--light:#f7faf5;--dark:#1a2e1a;--text:#2c3e2c;--muted:#5a7a5a}
        .nav{background:rgba(255,255,255,0.97);backdrop-filter:blur(12px);border-bottom:1px solid #e0edd8;padding:0 5vw;display:flex;align-items:center;justify-content:space-between;height:68px;position:sticky;top:0;z-index:200;box-shadow:0 2px 20px rgba(45,106,79,0.08)}
        .nav-logo{display:flex;align-items:center;gap:10px;cursor:pointer}
        .nav-brand-name{font-family:'Playfair Display',serif;font-size:15px;font-weight:700;color:var(--dark);letter-spacing:0.3px}
        .nav-brand-sub{font-size:9px;color:var(--muted);letter-spacing:1.2px;text-transform:uppercase;font-style:italic}
        .nav-links{display:flex;gap:24px;align-items:center}
        .nl{background:none;border:none;font-size:14px;color:var(--text);cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:400;padding:4px 0;border-bottom:2px solid transparent;transition:all 0.2s}
        .nl:hover,.nl.act{color:var(--g2);border-bottom-color:var(--g2)}
        .nl-cta{background:var(--g2)!important;color:#fff!important;padding:9px 20px!important;border-radius:24px!important;border:none!important;font-weight:600!important;font-size:13px!important;cursor:pointer;transition:all 0.2s!important;font-family:'DM Sans',sans-serif}
        .nl-cta:hover{background:var(--g1)!important;transform:translateY(-1px);box-shadow:0 6px 20px rgba(45,106,79,0.35)!important}
        .burger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:6px;background:none;border:none}
        .burger span{display:block;width:22px;height:2px;background:var(--dark);border-radius:2px}
        .mob-menu{display:none;position:fixed;top:68px;left:0;right:0;background:#fff;border-bottom:1px solid #e0edd8;padding:12px 5vw;flex-direction:column;z-index:199;box-shadow:0 8px 32px rgba(0,0,0,0.1)}
        .mob-menu.open{display:flex}
        .mob-nl{background:none;border:none;font-size:15px;color:var(--text);cursor:pointer;font-family:'DM Sans',sans-serif;padding:13px 0;text-align:left;border-bottom:1px solid #f0f5ee;width:100%}
        @media(max-width:640px){.nav-links{display:none}.burger{display:flex}}

        /* HERO */
        .hero{position:relative;overflow:hidden;background:linear-gradient(135deg,var(--g1) 0%,var(--g2) 45%,var(--g3) 100%);padding:56px 5vw 48px;min-height:88vh;display:flex;align-items:center}
        .hero-inner{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;max-width:1100px;margin:0 auto;position:relative;z-index:2;width:100%}
        .hero-tag{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.12);color:#b7e4c7;font-size:11px;letter-spacing:2px;text-transform:uppercase;padding:6px 16px;border-radius:20px;margin-bottom:20px;border:1px solid rgba(255,255,255,0.18);backdrop-filter:blur(8px)}
        .hero-title{font-family:'Playfair Display',serif;font-size:clamp(30px,4vw,52px);font-weight:700;color:#fff;line-height:1.12;margin-bottom:18px}
        .hero-title em{font-style:italic;color:#b7e4c7}
        .hero-sub{font-size:15px;color:rgba(255,255,255,0.76);line-height:1.8;margin-bottom:32px}
        .hbtns{display:flex;gap:12px;flex-wrap:wrap}
        .hbtn{display:inline-flex;align-items:center;gap:8px;padding:13px 24px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;border:none;font-family:'DM Sans',sans-serif;transition:all 0.25s}
        .hbtn-w{background:#fff;color:var(--g2)}
        .hbtn-w:hover{background:#f0fff4;transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,0.2)}
        .hbtn-o{background:rgba(255,255,255,0.1);color:#fff;border:1.5px solid rgba(255,255,255,0.28)!important;backdrop-filter:blur(8px)}
        .hbtn-o:hover{background:rgba(255,255,255,0.2)}
        .hero-stats{display:flex;gap:16px;margin-top:36px;flex-wrap:wrap}
        .hstat{background:rgba(255,255,255,0.08);backdrop-filter:blur(8px);padding:12px 18px;border-radius:12px;border:1px solid rgba(255,255,255,0.12);text-align:center;flex:1;min-width:80px}
        .hstat-n{font-family:'Playfair Display',serif;font-size:22px;font-weight:700;color:#b7e4c7}
        .hstat-l{font-size:10px;color:rgba(255,255,255,0.55);text-transform:uppercase;letter-spacing:1px;margin-top:2px}
        /* Hero image panel */
        .hero-img-panel{position:relative}
        .hero-main-img{width:100%;aspect-ratio:3/4;border-radius:20px;object-fit:cover;display:block;box-shadow:0 32px 80px rgba(0,0,0,0.4)}
        .hero-main-fallback{width:100%;aspect-ratio:3/4;border-radius:20px;background:linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03));border:1px solid rgba(255,255,255,0.15);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
        .hero-float-img{position:absolute;bottom:-18px;left:-18px;width:46%;aspect-ratio:1;border-radius:14px;object-fit:cover;border:3px solid #fff;box-shadow:0 12px 40px rgba(0,0,0,0.28)}
        .hero-badge{position:absolute;top:18px;right:-10px;background:rgba(255,255,255,0.96);backdrop-filter:blur(12px);padding:12px 16px;border-radius:12px;border-left:4px solid var(--lime);box-shadow:0 8px 32px rgba(0,0,0,0.15);max-width:160px;z-index:3}
        .hero-badge-t{font-size:10px;font-weight:700;color:var(--g2);text-transform:uppercase;letter-spacing:1px}
        .hero-badge-s{font-size:12px;color:#333;margin-top:3px;line-height:1.4}
        @media(max-width:768px){.hero-inner{grid-template-columns:1fr}.hero{min-height:auto;padding:36px 5vw 56px}.hero-float-img{display:none}.hero-badge{right:10px}}

        .hero-lean{background:linear-gradient(135deg,var(--g1) 0%,#153c28 40%,var(--g2) 100%);min-height:82vh;padding:72px 5vw 56px}
        .hero-inner-center{display:flex;align-items:center;justify-content:space-between;gap:40px;max-width:1100px;margin:0 auto;width:100%}
        .hero-copy{max-width:520px}
        .hero-icon{display:inline-flex;width:60px;height:60px;border-radius:24px;background:rgba(255,255,255,0.14);color:#fff;align-items:center;justify-content:center;font-size:24px;margin-bottom:20px;box-shadow:0 18px 50px rgba(0,0,0,0.18)}
        .hero-stats-alt{display:grid;grid-template-columns:repeat(3,minmax(120px,1fr));gap:16px;margin-top:30px}
        .hero-visual{flex:1;display:flex;align-items:center;justify-content:center}
        .hero-visual img{border-radius:24px;box-shadow:0 32px 74px rgba(0,0,0,0.22)}
        .hero-title{font-family:'Playfair Display',serif;font-size:clamp(36px,4vw,56px);font-weight:700;color:#fff;line-height:1.04;margin-bottom:18px}
        .hero-sub{color:rgba(255,255,255,0.82);font-size:16px;line-height:1.8;max-width:520px}
        .hbtns{margin-top:32px;display:flex;gap:16px;flex-wrap:wrap}
        .hbtn-w{background:#fff;color:var(--g2)}
        .hbtn-o{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,0.3)}
        .hbtn-o:hover{background:rgba(255,255,255,0.08)}
        .contact-grid{display:grid;grid-template-columns:1.2fr 0.8fr;gap:28px;max-width:1100px;margin:0 auto;align-items:start}
        .contact-card,.contact-action-card{background:#fff;border:1px solid #e4f0e8;border-radius:24px;padding:32px;box-shadow:0 24px 50px rgba(0,0,0,0.08)}
        .contact-card h3,.contact-action-card h3{font-size:22px;margin-bottom:20px}
        .contact-line{display:flex;align-items:flex-start;gap:14px;padding:16px 0;border-bottom:1px solid #edf4f0}
        .contact-line:last-child{border-bottom:none}
        .contact-line span{font-size:18px;line-height:1.2;min-width:28px}
        .contact-line strong{display:block;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--g2);margin-bottom:4px}
        .contact-line p{margin:0;color:var(--text);font-size:14px;line-height:1.7}
        .contact-action{display:flex;align-items:center;justify-content:center}
        .contact-action-card{display:flex;flex-direction:column;gap:18px;align-items:flex-start;text-align:left;background:linear-gradient(135deg,#235f3e,#1f492f);color:#fff;border:none}
        .contact-action-icon{width:50px;height:50px;border-radius:18px;background:rgba(255,255,255,0.18);display:flex;align-items:center;justify-content:center;font-size:24px}
        .contact-action-card p{color:rgba(255,255,255,0.92);font-size:15px;line-height:1.8}
        .contact-action-card .wa-btn{width:auto;padding:12px 24px}
        @media(max-width:900px){.hero-inner-center{flex-direction:column;align-items:flex-start}.hero-visual{width:100%}.contact-grid{grid-template-columns:1fr}}
        @media(max-width:640px){.hero{padding:46px 5vw 40px}.hero-tag{font-size:12px}.hero-title{font-size:32px}.hbtns{flex-direction:column}.hero-stats-alt{grid-template-columns:1fr}.contact-card,.contact-action-card{padding:22px}}

        .about-sec{background:#f9fdf8;padding:0}
        .about-header{font-family:'Playfair Display',serif;font-size:clamp(32px,5vw,48px);font-weight:700;color:var(--dark);text-align:center;padding:48px 5vw 40px}
        .about-container{display:grid;grid-template-columns:1fr 1.1fr;gap:60px;max-width:1200px;margin:0 auto;padding:40px 5vw 80px;align-items:center}
        .about-visual{position:relative;height:420px;display:flex;align-items:center;justify-content:center}
        .organic-card{position:absolute;left:0;width:320px;height:300px;background:linear-gradient(135deg,#1b4332,#235f3e);border-radius:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;color:#fff;box-shadow:0 20px 60px rgba(27,67,50,0.3);z-index:2}
        .organic-animals{display:flex;align-items:center;justify-content:center;gap:16px;position:relative;height:80px}
        .animal-icon{font-size:48px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.2))}
        .organic-badge{text-align:center;font-size:18px;font-weight:700;line-height:1.1}
        .organic-text{font-size:13px;color:rgba(255,255,255,0.85);text-align:center;letter-spacing:0.5px}
        .herbs-card{position:absolute;right:0;bottom:20px;width:260px;height:200px;background:linear-gradient(135deg,#7bc34a,#8bc34a);border-radius:20px;border:3px solid #fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;box-shadow:0 16px 40px rgba(123,195,74,0.25);z-index:3}
        .herbs-icon{font-size:56px;opacity:0.9}
        .herbs-label{font-size:16px;font-weight:600;text-align:center;letter-spacing:0.3px}
        .about-content{}
        .about-title{font-family:'Playfair Display',serif;font-size:clamp(28px,3.5vw,36px);font-weight:700;color:var(--dark);margin-bottom:24px}
        .about-text{display:flex;flex-direction:column;gap:16px;margin-bottom:40px}
        .about-text p{font-size:15px;color:var(--muted);line-height:1.8}
        .about-stats{display:grid;grid-template-columns:1fr 1fr;gap:28px 32px}
        .stat-item{position:relative;padding-left:20px;border-left:3px solid var(--g3);margin:8px 0}
        .stat-number{font-family:'Playfair Display',serif;font-size:32px;font-weight:700;color:var(--g2);line-height:1;display:block;margin-bottom:4px}
        .stat-label{font-size:14px;color:var(--muted);line-height:1.4}
        @media(max-width:1024px){.about-container{grid-template-columns:1fr;gap:40px}.about-visual{height:350px}.organic-card{position:relative}.herbs-card{position:relative;bottom:auto}}
        @media(max-width:640px){.about-header{padding:36px 5vw 28px}.about-container{padding:28px 5vw 56px;gap:32px}.about-visual{height:300px}.organic-card{width:280px;height:260px}.herbs-card{width:220px;height:160px}.about-stats{gap:16px 24px}}

        /* SECTIONS */
        .sec{max-width:1100px;margin:0 auto;padding:56px 5vw}
        .sec-hd{text-align:center;margin-bottom:40px}
        .sec-tag{display:inline-block;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--g2);background:#e8f5ee;padding:5px 14px;border-radius:20px;font-weight:600;margin-bottom:12px}
        .sec-title{font-family:'Playfair Display',serif;font-size:clamp(24px,3.5vw,36px);font-weight:700;color:var(--dark);margin-bottom:10px}
        .sec-sub{font-size:14px;color:var(--muted);line-height:1.7;max-width:540px;margin:0 auto}
        .divider{height:1px;background:linear-gradient(90deg,transparent,#d4ead8,transparent);margin:0 5vw}

        /* ANIMAL STRIP */
        .strip{background:linear-gradient(180deg,#fff 0%,#f0f7ed 100%);padding:36px 0;overflow:hidden}
        .strip-track{display:flex;gap:16px;animation:scroll 22s linear infinite;width:max-content;padding:0 8px}
        .strip-track:hover{animation-play-state:paused}
        @keyframes scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}

        /* PRODUCTS */
        .pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(272px,1fr));gap:20px}
        .pcard{background:#fff;border:1px solid #e0edd8;border-radius:16px;padding:22px;transition:all 0.3s;position:relative;overflow:hidden}
        .pcard::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,var(--g2),var(--lime));transform:scaleX(0);transition:transform 0.3s;transform-origin:left}
        .pcard:hover{box-shadow:0 12px 40px rgba(45,106,79,0.12);transform:translateY(-3px)}
        .pcard:hover::before{transform:scaleX(1)}
        .pcard-icon{width:42px;height:42px;background:linear-gradient(135deg,#e8f5ee,#c8e6d4);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:21px;margin-bottom:14px}
        .pcard-name{font-family:'Playfair Display',serif;font-size:17px;font-weight:600;color:var(--dark);margin-bottom:8px}
        .pcard-desc{font-size:13px;color:var(--muted);line-height:1.65;margin-bottom:12px}
        .pcard-price{font-size:12px;color:var(--g2);font-weight:600;background:#f0fff4;padding:6px 10px;border-radius:8px;display:inline-block;margin-bottom:14px}
        .wa-btn{display:inline-flex;align-items:center;gap:7px;background:#25d366;color:#fff;border:none;padding:10px 18px;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;font-family:'DM Sans',sans-serif;transition:all 0.2s;width:100%;justify-content:center}
        .wa-btn:hover{background:#1da851;transform:translateY(-1px);box-shadow:0 6px 18px rgba(37,211,102,0.3)}

        /* CHAT */
        .chat-btn{position:fixed;bottom:20px;right:20px;width:56px;height:56px;background:var(--g2);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:24px;cursor:pointer;z-index:1000;box-shadow:0 6px 24px rgba(45,106,79,0.4);transition:all 0.3s}
        .chat-btn:hover{background:var(--g1);transform:scale(1.05)}
        .chat-modal{position:fixed;bottom:90px;right:20px;width:360px;max-height:70vh;background:#fff;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.25);z-index:1000;overflow:hidden;display:flex;flex-direction:column}
        .chat-header{background:var(--g2);color:#fff;padding:16px 20px;display:flex;align-items:center;gap:12px}
        .chat-header-icon{width:32px;height:32px;background:#fff;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:16px}
        .chat-header-text{font-size:14px;font-weight:600}
        .chat-body{flex:1;padding:16px;overflow-y:auto;max-height:400px}
        .msg{display:flex;margin-bottom:12px}
        .msg-ai{justify-content:flex-start}
        .msg-user{justify-content:flex-end}
        .msg-bubble{max-width:80%;padding:10px 14px;border-radius:18px;font-size:13px;line-height:1.5}
        .msg-ai .msg-bubble{background:#f0f5f0;color:var(--text);border-bottom-left-radius:4px}
        .msg-user .msg-bubble{background:var(--g2);color:#fff;border-bottom-right-radius:4px}
        .chat-input-container{display:flex;gap:8px;padding:12px 16px;background:#f9f9f9;border-top:1px solid #e0e0e0}
        .chat-input{flex:1;padding:10px 14px;border:1px solid #ddd;border-radius:20px;font-size:13px;outline:none}
        .chat-send{background:var(--g2);color:#fff;border:none;padding:10px 16px;border-radius:20px;font-size:13px;font-weight:600;cursor:pointer}
        .chat-send:hover{background:var(--g1)}
        .chat-send:disabled{background:#ccc;cursor:not-allowed}
        .typing{display:flex;gap:4px;padding:8px 16px}
        .typing-dot{width:6px;height:6px;background:var(--g2);border-radius:50%;animation:typing 1.4s infinite}
        .typing-dot:nth-child(2){animation-delay:0.2s}
        .typing-dot:nth-child(3){animation-delay:0.4s}
        @keyframes typing{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-8px)}}

        /* FOOTER */
        .footer{background:var(--dark);color:#fff;padding:48px 5vw 24px;text-align:center}
        .footer-logo{margin-bottom:16px}
        .footer-links{display:flex;gap:24px;justify-content:center;margin-bottom:24px;flex-wrap:wrap}
        .fl{background:none;border:none;color:#b7e4c7;font-size:14px;cursor:pointer;text-decoration:underline;text-underline-offset:4px}
        .footer-copy{font-size:12px;color:#7a9b8a}
        @media(max-width:640px){.footer-links{flex-direction:column;gap:12px}}
      `}</style>

      {/* NAV */}
      <nav className="nav">
        <div className="nav-logo" onClick={()=>navTo("home")}>
          <Logo />
          <div>
            <div className="nav-brand-name">Levitate Farms</div>
            <div className="nav-brand-sub">Organic Solutions</div>
          </div>
        </div>
        <div className="nav-links">
          <button className={`nl ${page==="home"?"act":""}`} onClick={()=>navTo("home")}>Home</button>
          <button className={`nl ${page==="products"?"act":""}`} onClick={()=>navTo("products")}>Products</button>
          <button className={`nl ${page==="about"?"act":""}`} onClick={()=>navTo("about")}>About</button>
          <button className={`nl ${page==="contact"?"act":""}`} onClick={()=>navTo("contact")}>Contact</button>
          <button className="nl-cta" onClick={()=>setChatOpen(true)}>Ask Levitate AI</button>
        </div>
        <button className="burger" onClick={()=>setMenuOpen(!menuOpen)}>
          <span></span><span></span><span></span>
        </button>
      </nav>
      <div className={`mob-menu ${menuOpen?"open":""}`}>
        <button className="mob-nl" onClick={()=>navTo("home")}>Home</button>
        <button className="mob-nl" onClick={()=>navTo("products")}>Products</button>
        <button className="mob-nl" onClick={()=>navTo("about")}>About</button>
        <button className="mob-nl" onClick={()=>navTo("contact")}>Contact</button>
      </div>

      {/* PAGES */}
      {page === "home" && (
        <>
          {/* HERO */}
          <section className="hero hero-lean">
            <Leaves />
            <div className="hero-inner hero-inner-center">
              <div className="hero-copy">
                <div className="hero-icon">🤖</div>
                <div className="hero-tag">🌿 100% Organic Ethnoveterinary</div>
                <h1 className="hero-title">Not Sure What Your Animal Needs?</h1>
                <p className="hero-sub">Describe the symptoms to our AI assistant and get an instant organic product recommendation tailored for your livestock.</p>
                <div className="hbtns">
                  <button className="hbtn hbtn-w" onClick={()=>setChatOpen(true)}>Chat with Levitate AI Now</button>
                  <button className="hbtn hbtn-o" onClick={()=>navTo("products")}>View Products</button>
                </div>
                <div className="hero-stats hero-stats-alt">
                  <div className="hstat"><div className="hstat-n">8+</div><div className="hstat-l">Products</div></div>
                  <div className="hstat"><div className="hstat-n">100%</div><div className="hstat-l">Organic</div></div>
                  <div className="hstat"><div className="hstat-n">NG</div><div className="hstat-l">Nationwide</div></div>
                </div>
              </div>
              <div className="hero-visual">
                <FarmImg seed="farm1" alt="Organic livestock care" style={{width:"100%",aspectRatio:"4/3",borderRadius:"24px",objectFit:"cover",display:"block"}} />
              </div>
            </div>
          </section>

          {/* ANIMAL STRIP */}
          <section className="strip">
            <div className="strip-track">
              {[...LIVESTOCK, ...LIVESTOCK].map((animal, i) => (
                <AnimalCard key={i} emoji={animal.emoji} label={animal.label} bg1={animal.bg1} bg2={animal.bg2} />
              ))}
            </div>
          </section>

          {/* PRODUCTS PREVIEW */}
          <section className="sec">
            <div className="sec-hd">
              <div className="sec-tag">Our Products</div>
              <h2 className="sec-title">Organic Solutions for Every Animal</h2>
              <p className="sec-sub">From poultry to livestock, our plant-based formulations address common health challenges naturally and effectively.</p>
            </div>
            <div className="pgrid">
              {PRODUCTS.slice(0, 6).map((p, i) => (
                <div key={i} className="pcard">
                  <div className="pcard-icon">🌿</div>
                  <div className="pcard-name">{p.name}</div>
                  <div className="pcard-desc">{p.desc}</div>
                  <div className="pcard-price">{p.forms}</div>
                  <a href={buildWA(p, "chicken", "coughing")} className="wa-btn" target="_blank" rel="noopener noreferrer">
                    <WAIcon /> Order on WhatsApp
                  </a>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {page === "products" && (
        <section className="sec">
          <div className="sec-hd">
            <div className="sec-tag">Full Catalog</div>
            <h2 className="sec-title">All Our Organic Products</h2>
            <p className="sec-sub">Browse our complete range of ethnoveterinary solutions, each formulated with natural ingredients for optimal animal health.</p>
          </div>
          <div className="pgrid">
            {PRODUCTS.map((p, i) => (
              <div key={i} className="pcard">
                <div className="pcard-icon">🌿</div>
                <div className="pcard-name">{p.name}</div>
                <div className="pcard-desc">{p.desc}</div>
                <div className="pcard-price">{p.forms}</div>
                <a href={buildWA(p, "chicken", "coughing")} className="wa-btn" target="_blank" rel="noopener noreferrer">
                  <WAIcon /> Order on WhatsApp
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {page === "about" && (
        <section className="about-sec">
          <div className="about-header">Sustaining African Pride</div>
          <div className="about-container">
            <div className="about-visual">
              <div className="organic-card">
                <div className="organic-animals">
                  <span className="animal-icon">🐐</span>
                  <span className="organic-badge">100%<br/>ORGANIC</span>
                  <span className="animal-icon">🐔</span>
                </div>
                <div className="organic-text">Poultry · Ruminants · Aqua</div>
              </div>
              <div className="herbs-card">
                <div className="herbs-icon">🌿</div>
                <div className="herbs-label">African Herbs & Roots</div>
              </div>
            </div>
            <div className="about-content">
              <h2 className="about-title">Our Mission</h2>
              <div className="about-text">
                <p>Levitate Organic Drugs harnesses the power of carefully selected African spices, herbs, and roots to provide natural, affordable alternatives in animal production.</p>
                <p>By eliminating synthetic additives, we prioritize human health, enhance farm animal productivity, and safeguard animal welfare — ensuring a sustainable approach to food security.</p>
                <p>Our cost-effective products support ethical farming practices without compromising the well-being of animals or exposing humans to harmful consequences.</p>
              </div>
              <div className="about-stats">
                <div className="stat-item">
                  <div className="stat-number">8+</div>
                  <div className="stat-label">Product lines</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">3</div>
                  <div className="stat-label">Animal categories</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">100%</div>
                  <div className="stat-label">No synthetics</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">NG</div>
                  <div className="stat-label">Pan-Nigeria</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {page === "contact" && (
        <section className="sec contact-page">
          <div className="sec-hd">
            <div className="sec-tag">Get in Touch</div>
            <h2 className="sec-title">Contact Levitate Farms</h2>
            <p className="sec-sub">We deliver across Nigeria. Reach us on WhatsApp for the fastest response.</p>
          </div>
          <div className="contact-grid">
            <div className="contact-card">
              <h3>Contact Details</h3>
              <div className="contact-line"><span>📍</span><div><strong>ADDRESS</strong><p>GRA, Ijebu Ode, Ogun State, Nigeria</p></div></div>
              <div className="contact-line"><span>📞</span><div><strong>PHONE</strong><p>+234 810 532 5804</p></div></div>
              <div className="contact-line"><span>✉️</span><div><strong>EMAIL</strong><p>ewetola4us@gmail.com</p></div></div>
              <div className="contact-line"><span>🔗</span><div><strong>SOCIAL</strong><p>Levitate Farms on Facebook</p></div></div>
              <div className="contact-line"><span>🏛️</span><div><strong>RCN</strong><p>3423844</p></div></div>
            </div>
            <div className="contact-action">
              <div className="contact-action-card">
                <div className="contact-action-icon">💬</div>
                <h3>Chat on WhatsApp</h3>
                <p>For orders, bulk purchases, and product queries — WhatsApp is our fastest channel.</p>
                <button className="wa-btn" onClick={()=>window.open(`https://wa.me/${WHATSAPP}?text=Hello%20Levitate%20Farms!%20I'd%20like%20to%20order%20some%20products.`, '_blank')}>
                  <WAIcon /> Open WhatsApp
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-logo">
          <Logo size={48} />
          <div style={{fontSize:"18px",fontWeight:700,marginTop:"8px"}}>Levitate Farms</div>
        </div>
        <div className="footer-links">
          <button className="fl" onClick={()=>navTo("home")}>Home</button>
          <button className="fl" onClick={()=>navTo("products")}>Products</button>
          <button className="fl" onClick={()=>navTo("about")}>About</button>
          <button className="fl" onClick={()=>window.open(`https://wa.me/${WHATSAPP}?text=Hello%20Levitate%20Farms!%20I'd%20like%20to%20learn%20more%20about%20your%20organic%20products.`, '_blank')}>Contact</button>
        </div>
        <div className="footer-copy">© 2024 Levitate Farms. All rights reserved. Natural health for your animals.</div>
      </footer>

      {/* CHAT MODAL */}
      {chatOpen && (
        <div className="chat-modal">
          <div className="chat-header">
            <div className="chat-header-icon">🤖</div>
            <div className="chat-header-text">AI Health Assistant</div>
            <button style={{marginLeft:"auto",background:"none",border:"none",color:"#fff",fontSize:"18px",cursor:"pointer"}} onClick={()=>setChatOpen(false)}>×</button>
          </div>
          <div className="chat-body">
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.role === "ai" ? "msg-ai" : "msg-user"}`}>
                <div className="msg-bubble">{m.text.split('\n').map((line, j) => <div key={j}>{line || <br />}</div>)}</div>
              </div>
            ))}
            {loading && (
              <div className="msg msg-ai">
                <div className="msg-bubble">
                  <div className="typing">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef}></div>
          </div>
          <div className="chat-input-container">
            <input
              ref={inputRef}
              className="chat-input"
              placeholder="Describe your animal and symptoms..."
              value={input}
              onChange={(e)=>setInput(e.target.value)}
              onKeyPress={(e)=>e.key==="Enter"&&send()}
            />
            <button className="chat-send" onClick={send} disabled={loading || !input.trim()}>
              Send
            </button>
          </div>
        </div>
      )}

      {/* CHAT BUTTON */}
      <button className="chat-btn" onClick={()=>setChatOpen(true)}>
        💬
      </button>
    </div>
  );
}