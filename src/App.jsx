import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────
   THE CORE BUG FIX:
   1. ALL components defined at MODULE level (never inside another component)
   2. Input focus uses CSS class (not JS onFocus/onBlur state)
   3. Each form field has its own useState (not one big object)
   This prevents React from remounting inputs on every keystroke.
───────────────────────────────────────────── */

const GCSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html,body,#root{font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:#F8FAFC;color:#0F172A;height:100%;}
button,input,select,textarea{font-family:inherit;}
a{text-decoration:none;}
::-webkit-scrollbar{width:4px;}
::-webkit-scrollbar-thumb{background:#CBD5E1;border-radius:9px;}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes spin{to{transform:rotate(360deg)}}
.fu{animation:fadeUp .25s ease both;}
/* KEY FIX: CSS-only focus ring — no JS needed */
.inp{width:100%;padding:11px 14px;border-radius:10px;border:1.5px solid #E2E8F0;font-size:13px;color:#0F172A;background:#fff;display:block;box-sizing:border-box;transition:border-color .15s,box-shadow .15s;outline:none;}
.inp:focus{border-color:#16A34A !important;box-shadow:0 0 0 3px rgba(22,163,74,.12);}
.inp-pw{padding-right:44px;}
.nav-item{transition:background .12s,color .12s;}
.nav-item:hover{background:rgba(22,163,74,.07);color:#16A34A;}
.card-hov{transition:box-shadow .2s,transform .18s;}
.card-hov:hover{box-shadow:0 10px 30px rgba(0,0,0,.09);transform:translateY(-2px);}
`;

const T = {
  g:"#16A34A",g2:"#15803D",g3:"#BBF7D0",g4:"#DCFCE7",g5:"#F0FDF4",
  d:"#0F172A",d2:"#1E293B",d3:"#334155",
  sl:"#64748B",mu:"#94A3B8",bo:"#E2E8F0",bg:"#F8FAFC",w:"#FFFFFF",
  am:"#F59E0B",re:"#EF4444",bl:"#3B82F6",
};

/* ─── SVG wrapper ─── */
const Ic = ({s=16,fill="none",sw=1.8,children}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={fill!=="none"?"none":"currentColor"}
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
    style={{display:"inline-flex",flexShrink:0,verticalAlign:"middle"}}>
    {children}
  </svg>
);

/* Named icons — all at MODULE level */
const IGrid    = ({s=16})=><Ic s={s}><rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/></Ic>;
const ISensor  = ({s=16})=><Ic s={s}><circle cx="12" cy="12" r="2.5"/><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4"/></Ic>;
const ILeaf    = ({s=16})=><Ic s={s}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10zm0 0v-9"/></Ic>;
const ICloud   = ({s=16})=><Ic s={s}><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></Ic>;
const ITrend   = ({s=16})=><Ic s={s}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></Ic>;
const IUsers   = ({s=16})=><Ic s={s}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></Ic>;
const IWater   = ({s=16})=><Ic s={s}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></Ic>;
const IFile    = ({s=16})=><Ic s={s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></Ic>;
const IHome    = ({s=16})=><Ic s={s}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></Ic>;
const ICard    = ({s=16})=><Ic s={s}><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></Ic>;
const IPhone   = ({s=16})=><Ic s={s}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.41 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.71a16 16 0 0 0 6.29 6.29l.91-.91a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></Ic>;
const IWrench  = ({s=16})=><Ic s={s}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></Ic>;
const ITractor = ({s=16})=><Ic s={s}><circle cx="7" cy="17" r="3"/><circle cx="17" cy="18" r="2"/><path d="M5 17V7l4-4h8l1 9H5z"/></Ic>;
const IMic     = ({s=16})=><Ic s={s}><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/></Ic>;
const IBot     = ({s=16})=><Ic s={s}><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M12 11V7"/><circle cx="12" cy="5" r="2"/><line x1="8" y1="15" x2="8.01" y2="15" strokeWidth="2.5"/><line x1="16" y1="15" x2="16.01" y2="15" strokeWidth="2.5"/></Ic>;
const IConnect = ({s=16})=><Ic s={s}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/><line x1="20" y1="8" x2="20" y2="14"/></Ic>;
const IBond    = ({s=16})=><Ic s={s}><path d="M9 12l2 2 4-4M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7z"/></Ic>;
const IProfile = ({s=16})=><Ic s={s}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></Ic>;
const ICheck   = ({s=14})=><Ic s={s}><polyline points="20 6 9 17 4 12" strokeWidth="2.5"/></Ic>;
const IArrow   = ({s=14})=><Ic s={s}><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></Ic>;
const IDl      = ({s=16})=><Ic s={s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></Ic>;
const ILogout  = ({s=16})=><Ic s={s}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></Ic>;
const IMenu    = ({s=18})=><Ic s={s}><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></Ic>;
const IBell    = ({s=16})=><Ic s={s}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></Ic>;
const IGlobe   = ({s=16})=><Ic s={s}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></Ic>;
const ISearch  = ({s=16})=><Ic s={s}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></Ic>;
const ISend    = ({s=14})=><Ic s={s} fill="currentColor"><polygon points="22 2 15 22 11 13 2 9 22 2"/></Ic>;
const IEye     = ({s=16})=><Ic s={s}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></Ic>;
const IEyeOff  = ({s=16})=><Ic s={s}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22"/><circle cx="12" cy="12" r="3"/></Ic>;
const ILock    = ({s=16})=><Ic s={s}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></Ic>;
const IScheme  = ({s=16})=><Ic s={s}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></Ic>;
const IFilter  = ({s=14})=><Ic s={s}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></Ic>;
const IPlus    = ({s=14})=><Ic s={s}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></Ic>;
const IStar    = ({s=14,on=true})=><Ic s={s} fill={on?"#F59E0B":"none"} sw={on?0:1.5}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke={on?"none":"#E2E8F0"}/></Ic>;
const IWA      = ({s=16})=><svg width={s} height={s} viewBox="0 0 24 24" fill="#fff" style={{display:"inline-flex",flexShrink:0,verticalAlign:"middle"}}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>;

/* ─── PRIMITIVES — all at module level ─── */
const Card = ({children,style={},pad=22,hover,onClick}) => (
  <div onClick={onClick} className={hover?"card-hov":""}
    style={{background:T.w,borderRadius:16,border:`1px solid ${T.bo}`,boxShadow:"0 1px 4px rgba(0,0,0,.04)",padding:pad,cursor:hover&&onClick?"pointer":undefined,...style}}>
    {children}
  </div>
);

const Badge = ({children,v="green"}) => {
  const m={green:{bg:T.g5,c:T.g2},amber:{bg:"#FFFBEB",c:"#92400E"},red:{bg:"#FEF2F2",c:"#991B1B"},blue:{bg:"#EFF6FF",c:"#1D4ED8"},purple:{bg:"#F5F3FF",c:"#5B21B6"},gray:{bg:T.bg,c:T.sl},dark:{bg:T.d2,c:"#fff"},teal:{bg:"#F0FDFA",c:"#0F766E"}};
  const {bg,c}=m[v]||m.green;
  return <span style={{background:bg,color:c,padding:"3px 10px",borderRadius:99,fontSize:11,fontWeight:600,display:"inline-flex",alignItems:"center",gap:4}}>{children}</span>;
};

const Btn = ({children,v="primary",onClick,disabled,style={},sz="md",type="button"}) => {
  const sizes={sm:{p:"7px 14px",fs:12},md:{p:"10px 20px",fs:13},lg:{p:"13px 28px",fs:14}};
  const {p,fs}=sizes[sz]||sizes.md;
  const vs={
    primary:{bg:`linear-gradient(135deg,${T.g},${T.g2})`,c:"#fff",bo:"none",sh:`0 2px 8px ${T.g}33`},
    secondary:{bg:T.w,c:T.d2,bo:`1.5px solid ${T.bo}`,sh:"none"},
    ghost:{bg:"transparent",c:T.g,bo:`1.5px solid ${T.g3}`,sh:"none"},
    danger:{bg:"#FEF2F2",c:T.re,bo:"1.5px solid #FECACA",sh:"none"},
    wa:{bg:"#25D366",c:"#fff",bo:"none",sh:"0 2px 8px rgba(37,211,102,.3)"},
  };
  const {bg,c,bo,sh}=vs[v]||vs.primary;
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{padding:p,background:disabled?T.bo:bg,color:disabled?T.mu:c,border:bo||"none",fontSize:fs,borderRadius:10,fontWeight:600,cursor:disabled?"not-allowed":"pointer",display:"inline-flex",alignItems:"center",gap:7,boxShadow:sh,opacity:disabled?.5:1,whiteSpace:"nowrap",transition:"opacity .15s, transform .1s",...style}}
      onMouseEnter={e=>{if(!disabled)e.currentTarget.style.opacity=".86";}}
      onMouseLeave={e=>{e.currentTarget.style.opacity="1";}}>
      {children}
    </button>
  );
};

const Stars = ({rating,size=14}) => (
  <span style={{display:"inline-flex",gap:2}}>
    {[1,2,3,4,5].map(i=><IStar key={i} s={size} on={i<=Math.round(rating)}/>)}
  </span>
);

const StarPicker = ({rating,onRate}) => (
  <div style={{display:"flex",gap:4}}>
    {[1,2,3,4,5].map(i=>(
      <button key={i} type="button" onClick={()=>onRate(i)}
        style={{background:"none",border:"none",cursor:"pointer",padding:0,lineHeight:0}}>
        <IStar s={24} on={i<=rating}/>
      </button>
    ))}
  </div>
);

const SHead = ({icon,title,sub,action}) => (
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24}}>
    <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
      <div style={{width:38,height:38,background:`${T.g}12`,borderRadius:11,display:"flex",alignItems:"center",justifyContent:"center",color:T.g,flexShrink:0}}>{icon}</div>
      <div>
        <h2 style={{fontSize:20,fontWeight:800,color:T.d,letterSpacing:"-.3px"}}>{title}</h2>
        {sub&&<p style={{fontSize:13,color:T.sl,marginTop:2}}>{sub}</p>}
      </div>
    </div>
    {action}
  </div>
);

/* ─── FIXED INPUT COMPONENTS ───
   Use className="inp" — CSS handles focus ring.
   No onFocus/onBlur JS → no re-render → no focus loss. */
const TInput = ({label,value,onChange,placeholder,type="text",required,auto,err,style={}}) => (
  <div style={{marginBottom:err?6:16}}>
    {label&&<label style={{display:"block",fontSize:11,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.6,marginBottom:5}}>
      {label}{required&&<span style={{color:T.re}}> *</span>}
    </label>}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)}
      placeholder={placeholder} autoComplete={auto||"off"} className="inp"
      style={{borderColor:err?T.re:undefined,...style}}/>
    {err&&<p style={{fontSize:11,color:T.re,margin:"4px 0 10px"}}>⚠ {err}</p>}
  </div>
);

/* Password input — show/hide only, no other state changes */
const PInput = ({label,value,onChange,placeholder,required,auto}) => {
  const [show,setShow] = useState(false);
  return (
    <div style={{marginBottom:16}}>
      {label&&<label style={{display:"block",fontSize:11,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.6,marginBottom:5}}>
        {label}{required&&<span style={{color:T.re}}> *</span>}
      </label>}
      <div style={{position:"relative"}}>
        <input type={show?"text":"password"} value={value}
          onChange={e=>onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={auto||"current-password"}
          className="inp inp-pw"/>
        <button type="button" onClick={()=>setShow(s=>!s)}
          style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:T.mu,display:"flex",padding:0}}>
          {show?<IEyeOff s={16}/>:<IEye s={16}/>}
        </button>
      </div>
    </div>
  );
};

const SelInput = ({label,value,onChange,options,required}) => (
  <div style={{marginBottom:16}}>
    {label&&<label style={{display:"block",fontSize:11,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.6,marginBottom:5}}>
      {label}{required&&<span style={{color:T.re}}> *</span>}
    </label>}
    <select value={value} onChange={e=>onChange(e.target.value)} className="inp" style={{cursor:"pointer"}}>
      {options.map(o=><option key={o.v||o} value={o.v||o}>{o.l||o}</option>)}
    </select>
  </div>
);

const TAInput = ({label,value,onChange,placeholder,rows=3,required}) => (
  <div style={{marginBottom:16}}>
    {label&&<label style={{display:"block",fontSize:11,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.6,marginBottom:5}}>
      {label}{required&&<span style={{color:T.re}}> *</span>}
    </label>}
    <textarea value={value} onChange={e=>onChange(e.target.value)}
      placeholder={placeholder} rows={rows}
      className="inp" style={{resize:"vertical",lineHeight:1.6}}/>
  </div>
);

/* ════════════ DATA ════════════ */
const FARMERS = [
  {id:1,name:"Rajesh Kumar Sharma",country:"India",state:"Punjab",city:"Ludhiana",farmSize:"28 acres",crops:["Wheat","Paddy","Sugarcane"],type:"Traditional",years:22,phone:"9876543210",about:"Third-generation farmer and State Best Farmer Award 2023 winner. Expert in high-yield wheat and paddy. Happy to mentor newer farmers on Punjab farming techniques and direct market connections.",rating:4.9,rCount:47,langs:["Hindi","Punjabi","English"],connections:234,verified:true,init:"RS",col:"#16A34A"},
  {id:2,name:"Priya Nair",country:"India",state:"Kerala",city:"Kochi",farmSize:"8 acres",crops:["Coconut","Banana","Black Pepper"],type:"Organic",years:12,phone:"9845678901",about:"Certified organic farmer since 2019. Expert in natural pest management, vermicomposting, and sustainable water harvesting. Converted 8 acres to 100% organic.",rating:4.8,rCount:38,langs:["Malayalam","English","Tamil"],connections:189,verified:true,init:"PN",col:"#0D9488"},
  {id:3,name:"Harpreet Singh Dhaliwal",country:"India",state:"Haryana",city:"Karnal",farmSize:"45 acres",crops:["Wheat","Mustard","Cotton"],type:"Traditional",years:30,phone:"9812345678",about:"Large-scale wheat and mustard farmer. Pioneer of direct buyer model in Karnal — reduced middlemen by 80%.",rating:4.7,rCount:52,langs:["Hindi","Punjabi"],connections:412,verified:true,init:"HS",col:"#7C3AED"},
  {id:4,name:"Anita Devi Patel",country:"India",state:"Gujarat",city:"Anand",farmSize:"12 acres",crops:["Cotton","Groundnut","Cumin"],type:"Organic",years:15,phone:"9867890123",about:"Award-winning organic cotton farmer and NABARD beneficiary. Training women farmers across Anand district.",rating:4.6,rCount:29,langs:["Gujarati","Hindi","English"],connections:156,verified:false,init:"AP",col:"#D97706"},
  {id:5,name:"David Miller",country:"USA",state:"California",city:"Fresno",farmSize:"120 acres",crops:["Almonds","Grapes","Tomatoes"],type:"Precision",years:18,phone:"+15598765432",about:"Technology-driven farmer using IoT sensors and drone surveillance. Keen to exchange precision-agriculture knowledge with Indian farmers.",rating:4.8,rCount:61,langs:["English","Spanish"],connections:521,verified:true,init:"DM",col:"#1D4ED8"},
  {id:6,name:"Ramesh Babu Reddy",country:"India",state:"Andhra Pradesh",city:"Guntur",farmSize:"18 acres",crops:["Cotton","Chili","Turmeric"],type:"Traditional",years:20,phone:"9876012345",about:"Guntur chili and turmeric specialist. Connecting farmers with premium export markets — 35% better price realisation.",rating:4.7,rCount:41,langs:["Telugu","Hindi","English"],connections:203,verified:true,init:"RR",col:"#DC2626"},
  {id:7,name:"Sarah Johnson",country:"Australia",state:"Queensland",city:"Brisbane",farmSize:"200 acres",crops:["Sugarcane","Macadamia","Mango"],type:"Precision",years:15,phone:"+61412345678",about:"Tropical fruit and sugarcane specialist. Research partner with University of Queensland on water management.",rating:4.9,rCount:73,langs:["English"],connections:634,verified:true,init:"SJ",col:"#0891B2"},
  {id:8,name:"Liu Wei",country:"China",state:"Shandong",city:"Jinan",farmSize:"60 acres",crops:["Wheat","Corn","Vegetables"],type:"Traditional",years:25,phone:"+8653112345678",about:"Experienced in Asian wheat varieties. Interested in seed exchange and farming knowledge with Indian farmers.",rating:4.5,rCount:34,langs:["Mandarin","English"],connections:289,verified:true,init:"LW",col:"#9333EA"},
];

const INIT_REVIEWS = {
  1:[{id:1,user:"Amit K.",rating:5,text:"Rajesh ji gave excellent advice on wheat price timing vs MSP. Saved me from selling early at a loss.",date:"Jan 2026"},{id:2,user:"Gurpreet S.",rating:5,text:"His WhatsApp group is pure gold — daily updates and honest tips.",date:"Dec 2025"}],
  2:[{id:3,user:"Mohan R.",rating:5,text:"Priya's organic pest management saved my vegetable crop without chemicals. Remarkable knowledge.",date:"Jan 2026"}],
  5:[{id:4,user:"Ravi T.",rating:5,text:"David's IoT sensor recommendations gave 22% water saving in the first season.",date:"Dec 2025"}],
};

const SENSORS_DATA = [
  {id:"S1",name:"Soil Moisture",field:"Wheat Field A",value:62,unit:"%",col:"#3B82F6",min:40,max:80,status:"Active",em:"💧"},
  {id:"S2",name:"Soil Temperature",field:"Rice Field",value:24,unit:"°C",col:"#F59E0B",min:15,max:35,status:"Active",em:"🌡"},
  {id:"S3",name:"Air Humidity",field:"All Fields",value:72,unit:"%",col:"#8B5CF6",min:40,max:90,status:"Active",em:"🌫"},
  {id:"S4",name:"NPK Level",field:"Soybean Field",value:85,unit:"ppm",col:"#16A34A",min:60,max:120,status:"Active",em:"🧪"},
  {id:"S5",name:"Soil pH",field:"Wheat Field B",value:6.8,unit:"pH",col:"#6366F1",min:5.5,max:7.5,status:"Active",em:"⚗"},
  {id:"S6",name:"Leaf Wetness",field:"Rice Field",value:45,unit:"%",col:"#F97316",min:0,max:100,status:"Warning",em:"🍃"},
];

const MARKET_DATA = [
  {crop:"Wheat",price:2240,unit:"₹/Qtl",trend:"up",chg:"+4.2%",high:2350,low:2100,demand:"High"},
  {crop:"Rice",price:2100,unit:"₹/Qtl",trend:"up",chg:"+2.1%",high:2200,low:1950,demand:"High"},
  {crop:"Maize",price:1850,unit:"₹/Qtl",trend:"down",chg:"-1.5%",high:1950,low:1780,demand:"Medium"},
  {crop:"Soybean",price:4200,unit:"₹/Qtl",trend:"up",chg:"+6.3%",high:4400,low:3900,demand:"Very High"},
  {crop:"Cotton",price:6800,unit:"₹/Qtl",trend:"neutral",chg:"0.0%",high:7100,low:6500,demand:"Medium"},
];

const SCHEMES_DATA = [
  {id:1,name:"PM-KISAN Samman Nidhi",type:"Central",benefit:"₹6,000/year in 3 installments directly to bank",elig:"All small & marginal farmers with cultivable land",status:"Open",link:"https://pmkisan.gov.in",docs:["Aadhaar","Land Record","Bank Passbook"]},
  {id:2,name:"Kisan Credit Card",type:"Central",benefit:"Credit up to ₹3 Lakh at 4% interest per annum",elig:"All farmers with agricultural activity",status:"Open",link:"https://www.nabard.org/content1.aspx?id=586&catid=8&mid=536",docs:["KYC Documents","Land Papers","NOC"]},
  {id:3,name:"PMFBY Crop Insurance",type:"Central",benefit:"Full compensation for crop loss due to calamities",elig:"Farmers with notified crops in notified areas",status:"Open",link:"https://pmfby.gov.in",docs:["Insurance Form","Land Record"]},
  {id:4,name:"PM Kusum Solar Pump",type:"Central",benefit:"90% subsidy — farmer pays only 10%",elig:"Farmers with 2+ acres and valid water source",status:"Open",link:"https://mnre.gov.in/solar/schemes",docs:["Aadhaar","Land Proof","Electricity Bill"]},
  {id:5,name:"Drip Irrigation (PMKSY)",type:"Central+State",benefit:"55% subsidy for small farmers on drip equipment",elig:"Minimum 1 acre landholding",status:"Closing Soon",link:"https://pmksy.gov.in",docs:["Application Form","Land Proof"]},
  {id:6,name:"Soil Health Card",type:"Central",benefit:"Free soil testing & fertiliser recommendations",elig:"All farmers — no land size restriction",status:"Open",link:"https://soilhealth.dac.gov.in",docs:["Aadhaar","Land Survey Number"]},
];

const NEWS_DATA = [
  {id:1,title:"PM-KISAN 16th Installment Released — ₹2,000 Credited to 9.26 Crore Farmers",cat:"Government Schemes",desc:"The government released the 16th installment of PM-KISAN into bank accounts of eligible farmers across India.",date:"24 Feb 2026",author:"Agriculture Desk",read:"3 min"},
  {id:2,title:"Wheat MSP Hiked to ₹2,425/Quintal for Rabi Season 2026-27",cat:"Market Prices",desc:"Cabinet Committee approved MSP hike for wheat, benefiting over 3 crore wheat farmers in Punjab, Haryana and UP.",date:"22 Feb 2026",author:"Market Reporter",read:"4 min"},
  {id:3,title:"IMD Alert: Heavy Rainfall Expected in Maharashtra This Week",cat:"Weather Updates",desc:"India Meteorological Department issued orange alert for heavy to very heavy rainfall in several Maharashtra districts.",date:"21 Feb 2026",author:"Weather Desk",read:"2 min"},
  {id:4,title:"Rice Blast Disease Advisory — Kharif Farmers Must Act Now",cat:"Crop Advisory",desc:"Agricultural scientists issued advisory warning farmers about rice blast disease in coastal districts.",date:"20 Feb 2026",author:"ICAR Bulletin",read:"5 min"},
];

const HELPLINES_DATA = [
  {id:1,dept:"Kisan Call Centre",phone:"1800-180-1551",state:"All India",desc:"24×7 free helpline for farming queries, scheme info and crop advisory",cat:"Agriculture",icon:"🌾"},
  {id:2,dept:"PM-KISAN Helpline",phone:"155261",state:"All India",desc:"For PM-KISAN scheme queries, payment issues and registration problems",cat:"Schemes",icon:"🏛"},
  {id:3,dept:"Police Emergency",phone:"100",state:"All India",desc:"Emergency police assistance — available 24×7",cat:"Emergency",icon:"🚔"},
  {id:4,dept:"Ambulance Service",phone:"108",state:"All India",desc:"Free emergency ambulance service available 24×7 across India",cat:"Emergency",icon:"🚑"},
  {id:5,dept:"Fire Emergency",phone:"101",state:"All India",desc:"Fire brigade emergency response",cat:"Emergency",icon:"🚒"},
  {id:6,dept:"PMFBY Crop Insurance",phone:"1800-200-7710",state:"All India",desc:"For crop insurance claims, registration and policy queries",cat:"Insurance",icon:"🛡"},
  {id:7,dept:"UP Agriculture Dept",phone:"0522-2204591",state:"Uttar Pradesh",desc:"State agriculture helpline for UP farmers",cat:"Agriculture",icon:"🏢"},
  {id:8,dept:"Maharashtra Agri Dept",phone:"022-22025000",state:"Maharashtra",desc:"Agriculture helpline for Maharashtra farmers",cat:"Agriculture",icon:"🏢"},
];

const TOOLS_DATA = [
  {id:1,name:"Tractor-Mounted Rotavator",cat:"Machinery",desc:"Heavy-duty rotavator for deep soil tilling and seedbed preparation.",usage:"Attach to 35-60 HP tractor. Set depth 6-8 inches. Cover field in parallel rows for uniform tilling.",price:"₹45,000 – ₹1,20,000",icon:"🚜",brand:"Mahindra / Sonalika"},
  {id:2,name:"Drip Irrigation Kit (1 Acre)",cat:"Irrigation",desc:"Complete drip system with main pipe, drip tape, filters, fertilizer tank and fittings.",usage:"Install main line along field boundary. Lay drip tapes at 45cm spacing.",price:"₹8,000 – ₹15,000",icon:"💧",brand:"Netafim / Jain"},
  {id:3,name:"Soil pH & NPK Tester",cat:"Smart Farming",desc:"Digital soil testing kit to measure pH, Nitrogen, Phosphorus and Potassium.",usage:"Collect soil sample 6 inches deep. Mix with distilled water. Insert probe and read values.",price:"₹2,500 – ₹8,000",icon:"🧪",brand:"Various"},
  {id:4,name:"Hand Weeder (Khurpi)",cat:"Manual Tools",desc:"Traditional hand weeder for removing weeds between crop rows.",usage:"Insert blade 2-3 inches into soil near weed roots. Pull upward to dislodge roots.",price:"₹80 – ₹250",icon:"🌿",brand:"Local Brands"},
  {id:5,name:"Battery Sprayer Pump 16L",cat:"Machinery",desc:"Battery-powered backpack sprayer with 16L tank and adjustable nozzle.",usage:"Fill tank with diluted chemical. Charge battery 4-5 hours. Maintain 12-18 inch distance from crop.",price:"₹2,000 – ₹4,500",icon:"💨",brand:"Aspee / Neptune"},
  {id:6,name:"IoT Soil Moisture Sensor",cat:"Smart Farming",desc:"Wireless soil moisture sensor with real-time mobile alerts.",usage:"Insert probe 6 inches into soil. Connect to Wi-Fi gateway. Configure alerts on mobile app.",price:"₹1,200 – ₹3,500",icon:"📡",brand:"CropIn / AgNext"},
];

const LANGS_LIST = [
  {code:"en",label:"EN — English"},{code:"hi",label:"HI — हिन्दी"},
  {code:"te",label:"TE — తెలుగు"},{code:"ta",label:"TA — தமிழ்"},
  {code:"kn",label:"KN — ಕನ್ನಡ"},{code:"mr",label:"MR — मराठी"},
  {code:"bn",label:"BN — বাংলা"},{code:"gu",label:"GU — ગુજરાતી"},
  {code:"ml",label:"ML — മലയാളം"},
];

/* ════════════ AUTH PAGE ════════════
   THE MAIN FIX:
   - Each field has its OWN useState
   - No single form object that spreads on each render
   - PInput is a stable component at module level
   - className="inp" for CSS focus ring (no JS onFocus)
*/
const AuthPage = ({onLogin}) => {
  const [mode,setMode]   = useState("login");
  const [role,setRole]   = useState("farmer");
  const [name,setName]   = useState("");
  const [email,setEmail] = useState("");
  const [phone,setPhone] = useState("");
  const [pass,setPass]   = useState("");
  const [conf,setConf]   = useState("");
  const [errs,setErrs]   = useState({});
  const [loading,setLoading] = useState(false);
  const [forgot,setForgot]   = useState(false);
  const [fEmail,setFEmail]   = useState("");
  const [fSent,setFSent]     = useState(false);

  const switchMode = () => {
    setMode(m => m==="login"?"register":"login");
    setErrs({});
    setName(""); setEmail(""); setPhone(""); setPass(""); setConf("");
  };

  const validate = () => {
    const e = {};
    if(mode==="register" && !name.trim())  e.name    = "Full name is required";
    if(!email.trim() || !/\S+@\S+\.\S+/.test(email)) e.email = "Valid email required";
    if(mode==="register" && !phone.trim()) e.phone   = "Phone number required";
    if(!pass || pass.length<6)             e.pass    = "Minimum 6 characters";
    if(mode==="register" && pass!==conf)   e.conf    = "Passwords don't match";
    return e;
  };

  const submit = () => {
    const e = validate();
    if(Object.keys(e).length){ setErrs(e); return; }
    setLoading(true);
    setTimeout(()=>{
      setLoading(false);
      onLogin({name:name||"Ramesh Singh",email,phone,role,isAdmin:role==="admin"});
    },1400);
  };

  if(forgot) return (
    <div style={{minHeight:"100vh",background:`linear-gradient(135deg,${T.g5},${T.g4})`,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <style>{GCSS}</style>
      <Card pad={36} style={{width:"100%",maxWidth:420,margin:20}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{width:52,height:52,background:`${T.g}15`,borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px",color:T.g}}><ILock s={24}/></div>
          <h2 style={{fontSize:22,fontWeight:800,color:T.d,marginBottom:6}}>Forgot Password</h2>
          <p style={{fontSize:13,color:T.sl}}>Enter your email to receive a reset link</p>
        </div>
        {!fSent ? <>
          <TInput label="Email Address" value={fEmail} onChange={setFEmail} placeholder="your@email.com" type="email" auto="email"/>
          <Btn v="primary" onClick={()=>fEmail&&setFSent(true)} style={{width:"100%",justifyContent:"center",padding:"13px 0",fontSize:14}}>Send Reset Link</Btn>
        </> : (
          <div style={{background:T.g5,borderRadius:12,padding:24,textAlign:"center"}}>
            <div style={{fontSize:36,marginBottom:8}}>✅</div>
            <div style={{fontWeight:700,color:T.g2}}>Reset link sent!</div>
            <div style={{fontSize:12,color:T.sl,marginTop:4}}>Check {fEmail} for instructions.</div>
          </div>
        )}
        <Btn v="secondary" onClick={()=>{setForgot(false);setFSent(false);}} style={{width:"100%",justifyContent:"center",padding:"11px 0",marginTop:12}}>← Back to Login</Btn>
      </Card>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",display:"grid",gridTemplateColumns:"1fr 1fr"}}>
      <style>{GCSS}</style>
      {/* Left hero */}
      <div style={{background:`linear-gradient(155deg,${T.g2} 0%,${T.g} 55%,#22C55E 100%)`,padding:"56px 52px",display:"flex",flexDirection:"column",justifyContent:"space-between",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-60,right:-60,width:320,height:320,background:"rgba(255,255,255,.05)",borderRadius:"50%"}}/>
        <div style={{position:"absolute",bottom:-80,left:-80,width:280,height:280,background:"rgba(255,255,255,.05)",borderRadius:"50%"}}/>
        <div>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:56}}>
            <div style={{width:42,height:42,background:"rgba(255,255,255,.18)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🌱</div>
            <div><div style={{fontWeight:800,fontSize:16,color:"#fff"}}>Apna Kisan Connect</div><div style={{fontSize:11,color:"#BBF7D0"}}>Smart Farming Platform</div></div>
          </div>
          <h1 style={{fontSize:38,fontWeight:800,color:"#fff",lineHeight:1.15,letterSpacing:-1.2,marginBottom:18}}>India's Leading<br/>AgriTech Platform<br/>for Farmers</h1>
          <p style={{fontSize:14,color:"#BBF7D0",lineHeight:1.8,maxWidth:360,marginBottom:32}}>Connect with 50,000+ farmers, access live market prices, IoT sensors, government schemes and AI crop advisory — all in one place.</p>
          {[["IoT Sensor Integration","Real-time soil, moisture & pH monitoring"],["Farmer Network","Connect with 50,000+ Indian & global farmers"],["AI Disease Detection","Upload crop photo — get instant diagnosis"],["Legal Agreement Generator","Create farm trade bonds in seconds"]].map(([t,s])=>(
            <div key={t} style={{display:"flex",gap:12,alignItems:"flex-start",marginBottom:13}}>
              <div style={{width:20,height:20,background:"rgba(255,255,255,.2)",borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1,color:"#fff"}}><ICheck s={11}/></div>
              <div><div style={{fontWeight:600,color:"#fff",fontSize:13}}>{t}</div><div style={{fontSize:11,color:"#BBF7D0",marginTop:1}}>{s}</div></div>
            </div>
          ))}
        </div>
        <div style={{fontSize:11,color:"rgba(255,255,255,.4)"}}>Trusted by 50,000+ farmers · NABARD partnered · Govt of India supported</div>
      </div>

      {/* Right — form */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",padding:40,background:T.bg,overflowY:"auto"}}>
        <div style={{width:"100%",maxWidth:440}}>
          <div style={{marginBottom:28}}>
            <h2 style={{fontSize:26,fontWeight:800,color:T.d,letterSpacing:"-.5px",marginBottom:6}}>
              {mode==="login"?"Welcome back":"Create your account"}
            </h2>
            <p style={{fontSize:13,color:T.sl}}>{mode==="login"?"Sign in to your Apna Kisan account":"Join India's largest farmer network — free forever"}</p>
          </div>

          {/* Role tabs */}
          <div style={{display:"flex",gap:4,background:T.bo,padding:4,borderRadius:12,marginBottom:24}}>
            {[["farmer","👨‍🌾 Farmer"],["admin","⚙️ Admin"]].map(([r,lbl])=>(
              <button key={r} type="button" onClick={()=>setRole(r)}
                style={{flex:1,padding:"9px 0",borderRadius:9,border:"none",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",background:role===r?T.w:"transparent",color:role===r?T.g:T.sl,boxShadow:role===r?"0 1px 4px rgba(0,0,0,.1)":"none",transition:"all .15s"}}>
                {lbl}
              </button>
            ))}
          </div>

          {/* FORM — each field fully independent */}
          {mode==="register" && <TInput label="Full Name" value={name} onChange={setName} placeholder="Ramesh Singh" required auto="name" err={errs.name}/>}

          <TInput label="Email Address" value={email} onChange={setEmail} placeholder="you@email.com" type="email" required auto="email" err={errs.email}/>

          {mode==="register" && <TInput label="Phone Number" value={phone} onChange={setPhone} placeholder="9876543210" type="tel" required auto="tel" err={errs.phone}/>}

          <PInput label="Password" value={pass} onChange={setPass} placeholder="Minimum 6 characters" required auto={mode==="login"?"current-password":"new-password"}/>
          {errs.pass && <p style={{fontSize:11,color:T.re,marginTop:-12,marginBottom:12}}>⚠ {errs.pass}</p>}

          {mode==="register" && <>
            <PInput label="Confirm Password" value={conf} onChange={setConf} placeholder="Repeat password" required auto="new-password"/>
            {errs.conf && <p style={{fontSize:11,color:T.re,marginTop:-12,marginBottom:12}}>⚠ {errs.conf}</p>}
          </>}

          {mode==="login" && (
            <div style={{textAlign:"right",marginBottom:16,marginTop:-8}}>
              <button type="button" onClick={()=>setForgot(true)}
                style={{background:"none",border:"none",color:T.g,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
                Forgot Password?
              </button>
            </div>
          )}

          <Btn v="primary" onClick={submit} disabled={loading}
            style={{width:"100%",justifyContent:"center",padding:"13px 0",fontSize:14}}>
            {loading ? "⏳ Please wait..." : mode==="login" ? "Sign In →" : "Create Account →"}
          </Btn>

          <div style={{textAlign:"center",marginTop:18,fontSize:13,color:T.sl}}>
            {mode==="login" ? "Don't have an account? " : "Already registered? "}
            <button type="button" onClick={switchMode}
              style={{background:"none",border:"none",color:T.g,fontWeight:700,cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>
              {mode==="login" ? "Register Free" : "Sign In"}
            </button>
          </div>
          <div style={{marginTop:20,padding:12,background:T.bg,borderRadius:10,fontSize:11,color:T.mu,textAlign:"center",border:`1px solid ${T.bo}`}}>
            🔒 bcrypt encrypted · JWT sessions · DPDP Act compliant
          </div>
        </div>
      </div>
    </div>
  );
};

/* ════════════ LANG SELECT ════════════ */
const LangSel = ({lang,setLang}) => {
  const [open,setOpen] = useState(false);
  const cur = LANGS_LIST.find(l=>l.code===lang);
  return (
    <div style={{position:"relative",zIndex:200}}>
      <button type="button" onClick={()=>setOpen(o=>!o)}
        style={{display:"flex",alignItems:"center",gap:6,background:T.bg,border:`1.5px solid ${T.bo}`,borderRadius:9,padding:"7px 12px",fontSize:12,fontWeight:600,color:T.d3,cursor:"pointer",fontFamily:"inherit"}}>
        <IGlobe s={13}/> {cur?.label.split("—")[0].trim()} ▾
      </button>
      {open && <>
        <div onClick={()=>setOpen(false)} style={{position:"fixed",inset:0,zIndex:199}}/>
        <div style={{position:"absolute",right:0,top:"calc(100% + 6px)",background:T.w,border:`1px solid ${T.bo}`,borderRadius:14,boxShadow:"0 8px 28px rgba(0,0,0,.1)",zIndex:200,minWidth:168,overflow:"hidden"}}>
          {LANGS_LIST.map(l=>(
            <button key={l.code} type="button" onClick={()=>{setLang(l.code);setOpen(false);}}
              style={{width:"100%",textAlign:"left",padding:"10px 16px",fontSize:13,fontWeight:lang===l.code?700:500,background:lang===l.code?T.g5:"transparent",color:lang===l.code?T.g2:T.d3,border:"none",cursor:"pointer",display:"block",fontFamily:"inherit"}}>
              {lang===l.code?"✓ ":""}{l.label}
            </button>
          ))}
        </div>
      </>}
    </div>
  );
};

/* ════════════ AI CHATBOX ════════════ */
const AIChat = () => {
  const [open,setOpen]   = useState(false);
  const [msgs,setMsgs]   = useState([{from:"ai",text:"Namaste! I'm Kisan AI. Ask me about crops, weather, market prices, disease detection, farmer connections or government schemes! 🌾"}]);
  const [inp,setInp]     = useState("");
  const [typing,setTyping] = useState(false);
  const endRef = useRef(null);
  const quick  = ["Crop Advice","Market Prices","Disease Help","Connect Farmers"];

  useEffect(()=>endRef.current?.scrollIntoView({behavior:"smooth"}),[msgs,typing]);

  const replies = {
    crop:"IoT data: Soil Moisture 62%, pH 6.8 — ideal for Wheat grain filling. Apply 50 kg/acre potash in next 5 days for best yield. 🌾",
    market:"Soybean up 6.3% this week! Consider selling 50% stock at ₹4,200/Qtl. Hold rest — analysts predict 4–5% further rise. 📈",
    disease:"Upload a crop leaf photo in Disease Detection section for instant AI diagnosis with full treatment plan! 🔬",
    connect:"Use Farmer Connections to find 8+ verified farmers from India and internationally. Filter by crop, location and farming type! 🤝",
    def:"Namaste! Ask me about crops, weather, market prices, disease detection, farmer connections or government schemes! 🌾",
  };

  const getReply = txt => {
    const l = txt.toLowerCase();
    if(l.includes("crop")||l.includes("wheat"))   return replies.crop;
    if(l.includes("market")||l.includes("price"))  return replies.market;
    if(l.includes("disease")||l.includes("pest"))  return replies.disease;
    if(l.includes("connect")||l.includes("farmer"))return replies.connect;
    return replies.def;
  };

  const send = txt => {
    const m = txt||inp.trim(); if(!m) return;
    setMsgs(p=>[...p,{from:"user",text:m}]); setInp(""); setTyping(true);
    setTimeout(()=>{setTyping(false);setMsgs(p=>[...p,{from:"ai",text:getReply(m)}]);},1100);
  };

  return (
    <>
      <button type="button" onClick={()=>setOpen(o=>!o)}
        style={{position:"fixed",bottom:24,right:24,width:52,height:52,background:`linear-gradient(135deg,${T.g2},${T.g})`,color:"#fff",border:"none",borderRadius:15,cursor:"pointer",boxShadow:`0 4px 20px ${T.g}44`,zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>
        {open?"✕":<IBot s={22}/>}
      </button>
      {open && (
        <div style={{position:"fixed",bottom:88,right:24,width:336,height:456,background:T.w,borderRadius:20,boxShadow:"0 20px 60px rgba(0,0,0,.13)",border:`1px solid ${T.bo}`,display:"flex",flexDirection:"column",zIndex:300,overflow:"hidden"}}>
          <div style={{padding:"13px 17px",background:`linear-gradient(135deg,${T.g2},${T.g})`,display:"flex",gap:10,alignItems:"center"}}>
            <div style={{width:32,height:32,background:"rgba(255,255,255,.16)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff"}}><IBot s={17}/></div>
            <div>
              <div style={{fontWeight:700,color:"#fff",fontSize:13}}>Kisan AI Assistant</div>
              <div style={{display:"flex",alignItems:"center",gap:4,marginTop:1}}>
                <span style={{width:5,height:5,background:"#4ADE80",borderRadius:"50%",display:"inline-block",animation:"pulse 1.5s infinite"}}/>
                <span style={{fontSize:10,color:"#BBF7D0"}}>Online</span>
              </div>
            </div>
          </div>
          <div style={{flex:1,overflowY:"auto",padding:13,display:"flex",flexDirection:"column",gap:8}}>
            {msgs.map((m,i)=>(
              <div key={i} style={{display:"flex",justifyContent:m.from==="user"?"flex-end":"flex-start"}}>
                <div style={{maxWidth:"85%",padding:"9px 13px",borderRadius:14,fontSize:12,lineHeight:1.55,background:m.from==="user"?`linear-gradient(135deg,${T.g},${T.g2})`:"#F1F5F9",color:m.from==="user"?"#fff":T.d3,borderBottomRightRadius:m.from==="user"?4:14,borderBottomLeftRadius:m.from==="ai"?4:14}}>
                  {m.text}
                </div>
              </div>
            ))}
            {typing && <div style={{display:"flex",justifyContent:"flex-start"}}><div style={{background:"#F1F5F9",padding:"10px 14px",borderRadius:"14px 14px 14px 4px",display:"flex",gap:4,alignItems:"center"}}>{[0,150,300].map(d=><span key={d} style={{width:6,height:6,background:T.mu,borderRadius:"50%",display:"inline-block",animation:`bounce 1s ${d}ms infinite`}}/>)}</div></div>}
            <div ref={endRef}/>
          </div>
          <div style={{padding:"6px 10px",display:"flex",gap:5,flexWrap:"wrap",borderTop:`1px solid ${T.bo}`}}>
            {quick.map(q=><button key={q} type="button" onClick={()=>send(q)} style={{fontSize:11,background:T.g5,color:T.g2,border:`1.5px solid ${T.g3}`,borderRadius:99,padding:"4px 10px",cursor:"pointer",fontWeight:600,fontFamily:"inherit"}}>{q}</button>)}
          </div>
          <div style={{padding:"8px 12px",display:"flex",gap:8,borderTop:`1px solid ${T.bo}`}}>
            <input value={inp} onChange={e=>setInp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask about farming..." className="inp" style={{flex:1,padding:"8px 12px"}}/>
            <button type="button" onClick={()=>send()} style={{background:T.g,color:"#fff",border:"none",borderRadius:10,padding:"8px 13px",cursor:"pointer",display:"flex",alignItems:"center"}}><ISend s={14}/></button>
          </div>
        </div>
      )}
    </>
  );
};
/* ════════════ FARMER CONNECTIONS ════════════ */
const FarmerConnections = ({user}) => {
  const [view,setView]       = useState("dir");
  const [sel,setSel]         = useState(null);
  const [search,setSearch]   = useState("");
  const [fCountry,setFCountry] = useState("All");
  const [fCrop,setFCrop]     = useState("All");
  const [fType,setFType]     = useState("All");
  const [connected,setConnected] = useState(new Set());
  const [pending,setPending]   = useState(new Set());
  const [reviews,setReviews]   = useState(INIT_REVIEWS);
  const [tab,setTab]   = useState("about");
  const [showRv,setShowRv] = useState(false);
  const [rvR,setRvR]   = useState(5);
  const [rvT,setRvT]   = useState("");

  const allCrops = [...new Set(FARMERS.flatMap(f=>f.crops))].sort();
  const topRated = [...FARMERS].sort((a,b)=>b.rating-a.rating).slice(0,4);
  const filtered = FARMERS.filter(f=>{
    const ms = f.name.toLowerCase().includes(search.toLowerCase())||f.city.toLowerCase().includes(search.toLowerCase())||f.crops.some(c=>c.toLowerCase().includes(search.toLowerCase()));
    return ms&&(fCountry==="All"||f.country===fCountry)&&(fType==="All"||f.type===fType)&&(fCrop==="All"||f.crops.includes(fCrop));
  });

  const handleConnect = id => {
    if(connected.has(id)) return;
    setPending(p=>{const n=new Set(p);n.has(id)?n.delete(id):n.add(id);return n;});
  };
  const submitRv = fid => {
    if(!rvT.trim()) return;
    setReviews(r=>({...r,[fid]:[...(r[fid]||[]),{id:Date.now(),user:user?.name||"You",rating:rvR,text:rvT,date:"Feb 2026"}]}));
    setRvT("");setRvR(5);setShowRv(false);
  };

  /* ── Profile view ── */
  if(view==="profile"&&sel){
    const f=sel, isC=connected.has(f.id), isP=pending.has(f.id);
    const fRvs=reviews[f.id]||[];
    const avgR=fRvs.length?(fRvs.reduce((a,r)=>a+r.rating,0)/fRvs.length).toFixed(1):f.rating;
    return(
      <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
        <Btn v="secondary" onClick={()=>{setView("dir");setSel(null);setTab("about");setShowRv(false);}}>← Back to Directory</Btn>

        {/* Hero card */}
        <Card pad={0}>
          <div style={{height:100,background:`linear-gradient(135deg,${T.g5},${T.g4})`,borderRadius:"16px 16px 0 0",position:"relative"}}>
            {f.verified&&<span style={{position:"absolute",top:12,right:14,background:T.g5,color:T.g2,padding:"3px 10px",borderRadius:99,fontSize:11,fontWeight:600}}>✓ Verified</span>}
          </div>
          <div style={{padding:"0 24px 24px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginTop:-38,marginBottom:14}}>
              <div style={{width:74,height:74,borderRadius:18,background:`linear-gradient(135deg,${f.col},${f.col}cc)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,fontWeight:800,color:"#fff",border:"4px solid #fff",boxShadow:"0 4px 14px rgba(0,0,0,.12)"}}>{f.init}</div>
              <div style={{display:"flex",gap:8}}>
                {f.phone&&<a href={`https://wa.me/${f.phone.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer" style={{background:"#25D366",color:"#fff",padding:"9px 14px",borderRadius:10,fontSize:13,fontWeight:600,display:"inline-flex",alignItems:"center",gap:6}}><IWA s={14}/>WhatsApp</a>}
                <Btn v={isC?"ghost":isP?"secondary":"primary"} onClick={()=>handleConnect(f.id)}>
                  {isC?<><ICheck s={13}/>Connected</>:isP?"⏳ Pending":<><IConnect s={13}/>Connect</>}
                </Btn>
              </div>
            </div>
            <div style={{fontSize:20,fontWeight:800,color:T.d,marginBottom:2}}>{f.name}</div>
            <div style={{fontSize:13,color:T.sl,marginBottom:10}}>📍 {f.city}, {f.state}, {f.country}</div>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12,flexWrap:"wrap"}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}><Stars rating={f.rating}/><span style={{fontWeight:700,color:T.d,fontSize:14}}>{f.rating}</span><span style={{color:T.mu,fontSize:12}}>({f.rCount} reviews)</span></div>
              <Badge v="gray">{f.connections} connections</Badge>
            </div>
            <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
              <Badge v={f.type==="Organic"?"green":f.type==="Precision"?"blue":"gray"}>{f.type}</Badge>
              <Badge v="gray">🌾 {f.farmSize}</Badge>
              <Badge v="gray">📅 {f.years}y exp</Badge>
              {f.crops.map(c=><Badge key={c} v="amber">🌿 {c}</Badge>)}
            </div>
          </div>
        </Card>

        {/* Tabs */}
        <div style={{display:"flex",gap:4,background:T.bg,padding:4,borderRadius:12,width:"fit-content",border:`1px solid ${T.bo}`}}>
          {[["about","About"],["crops","Crops & Farm"],["reviews",`Reviews (${fRvs.length})`]].map(([id,lbl])=>(
            <button key={id} type="button" onClick={()=>setTab(id)}
              style={{padding:"8px 18px",borderRadius:9,border:"none",fontWeight:600,fontSize:13,cursor:"pointer",fontFamily:"inherit",background:tab===id?T.w:"transparent",color:tab===id?T.g:T.sl,boxShadow:tab===id?"0 1px 4px rgba(0,0,0,.08)":"none",transition:"all .15s"}}>
              {lbl}
            </button>
          ))}
        </div>

        {tab==="about"&&(
          <Card pad={22}>
            <p style={{fontSize:14,color:T.d3,lineHeight:1.75,marginBottom:18}}>{f.about}</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
              {[[<IPhone s={15}/>,  "Contact",f.phone||"Hidden"],[<IGlobe s={15}/>,"Languages",f.langs.join(", ")],[<ITractor s={15}/>,"Farm Size",f.farmSize],[<IProfile s={15}/>,"Experience",f.years+" years"]].map(([ic,lb,vl],i)=>(
                <div key={i} style={{background:T.bg,borderRadius:12,padding:"12px 14px",display:"flex",gap:10,alignItems:"center",border:`1px solid ${T.bo}`}}>
                  <div style={{color:T.g,flexShrink:0}}>{ic}</div>
                  <div><div style={{fontSize:10,color:T.mu,fontWeight:700,textTransform:"uppercase",letterSpacing:.4}}>{lb}</div><div style={{fontSize:13,fontWeight:600,color:T.d,marginTop:2}}>{vl}</div></div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {tab==="crops"&&(
          <Card pad={22}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:11,marginBottom:16}}>
              {f.crops.map(c=>(
                <div key={c} style={{background:T.bg,borderRadius:12,padding:"16px 10px",textAlign:"center",border:`1px solid ${T.bo}`}}>
                  <div style={{fontSize:28,marginBottom:8}}>🌾</div>
                  <div style={{fontSize:13,fontWeight:700,color:T.d}}>{c}</div>
                  <Badge v="green" style={{marginTop:6}}>Growing</Badge>
                </div>
              ))}
            </div>
            <div style={{background:T.g5,borderRadius:12,padding:15,border:`1px solid ${T.g3}`}}>
              <div style={{fontWeight:700,color:T.g2,marginBottom:4,fontSize:13}}>Farming Approach</div>
              <p style={{fontSize:13,color:T.d3,lineHeight:1.7}}>{f.type} farming on {f.farmSize} — {f.years} years of experience in {f.city}, {f.country}.</p>
            </div>
          </Card>
        )}

        {tab==="reviews"&&(
          <Card pad={22}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}><Stars rating={parseFloat(avgR)}/><span style={{fontWeight:800,fontSize:18,color:T.d}}>{avgR}</span><span style={{color:T.mu,fontSize:13}}>({fRvs.length} reviews)</span></div>
              <Btn v="ghost" sz="sm" onClick={()=>setShowRv(s=>!s)}><IStar s={12} on={true}/> Write Review</Btn>
            </div>
            {showRv&&(
              <div style={{background:T.bg,borderRadius:14,padding:18,marginBottom:18,border:`1px solid ${T.bo}`}}>
                <div style={{fontSize:13,fontWeight:700,color:T.d,marginBottom:12}}>Your Review</div>
                <div style={{marginBottom:12}}><div style={{fontSize:11,color:T.sl,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>Rating</div><StarPicker rating={rvR} onRate={setRvR}/></div>
                <TAInput label="Review" value={rvT} onChange={setRvT} placeholder="Share your experience with this farmer..." rows={3}/>
                <div style={{display:"flex",gap:8}}>
                  <Btn v="primary" sz="sm" onClick={()=>submitRv(f.id)}>Submit</Btn>
                  <Btn v="secondary" sz="sm" onClick={()=>setShowRv(false)}>Cancel</Btn>
                </div>
              </div>
            )}
            {fRvs.map((rv,i)=>(
              <div key={rv.id} style={{padding:"14px 0",borderBottom:i<fRvs.length-1?`1px solid ${T.bo}`:"none"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:34,height:34,borderRadius:"50%",background:T.bg,border:`1px solid ${T.bo}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:T.d3}}>{rv.user.charAt(0)}</div>
                    <div><div style={{fontWeight:700,fontSize:13,color:T.d}}>{rv.user}</div><div style={{fontSize:11,color:T.mu}}>{rv.date}</div></div>
                  </div>
                  <Stars rating={rv.rating} size={12}/>
                </div>
                <p style={{fontSize:13,color:T.d3,lineHeight:1.65,paddingLeft:44}}>{rv.text}</p>
              </div>
            ))}
            {fRvs.length===0&&<div style={{textAlign:"center",padding:28,color:T.mu}}><div style={{fontSize:28,marginBottom:8}}>⭐</div>No reviews yet. Be the first!</div>}
          </Card>
        )}
      </div>
    );
  }

  /* ── Directory view ── */
  return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:22}}>
      <SHead icon={<IConnect s={18}/>} title="Farmer Connections" sub="Connect with verified farmers across India and internationally"
        action={<Btn v="ghost" sz="sm"><IConnect s={12}/> My Connections ({connected.size})</Btn>}/>

      {/* Top Rated strip */}
      <div>
        <div style={{fontSize:11,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.8,marginBottom:12}}>⭐ Top Rated Farmers</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
          {topRated.map(f=>(
            <Card key={f.id} pad={16} hover onClick={()=>{setSel(f);setView("profile");setTab("about");}}>
              <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:10}}>
                <div style={{width:40,height:40,borderRadius:12,background:`linear-gradient(135deg,${f.col},${f.col}bb)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:"#fff",flexShrink:0}}>{f.init}</div>
                <div style={{minWidth:0}}><div style={{fontSize:12,fontWeight:700,color:T.d,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{f.name.split(" ")[0]} {f.name.split(" ").slice(-1)}</div><div style={{fontSize:11,color:T.mu}}>{f.city}</div></div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:7}}><Stars rating={f.rating} size={11}/><span style={{fontSize:12,fontWeight:700,color:T.d}}>{f.rating}</span></div>
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{f.crops.slice(0,2).map(c=><Badge key={c} v="amber" style={{fontSize:10}}>{c}</Badge>)}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* Search + Filters — each filter is own state so no remount */}
      <Card pad={18}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr 1fr",gap:10}}>
          <div style={{position:"relative",gridColumn:"span 2"}}>
            <div style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:T.mu,pointerEvents:"none"}}><ISearch s={14}/></div>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Search name, crop, city..." className="inp" style={{paddingLeft:36}}/>
          </div>
          <select value={fCountry} onChange={e=>setFCountry(e.target.value)} className="inp" style={{cursor:"pointer"}}>
            {["All","India","USA","Australia","China"].map(o=><option key={o}>{o}</option>)}
          </select>
          <select value={fCrop} onChange={e=>setFCrop(e.target.value)} className="inp" style={{cursor:"pointer"}}>
            {["All",...allCrops].map(o=><option key={o}>{o}</option>)}
          </select>
          <select value={fType} onChange={e=>setFType(e.target.value)} className="inp" style={{cursor:"pointer"}}>
            {["All","Organic","Traditional","Precision"].map(o=><option key={o}>{o}</option>)}
          </select>
        </div>
        <div style={{marginTop:10,fontSize:12,color:T.mu,display:"flex",alignItems:"center",gap:4}}><IFilter s={12}/> {filtered.length} of {FARMERS.length} farmers</div>
      </Card>

      {/* Directory grid */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        {filtered.map(f=>(
          <Card key={f.id} pad={20} hover onClick={()=>{setSel(f);setView("profile");setTab("about");}}>
            <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
              <div style={{position:"relative",flexShrink:0}}>
                <div style={{width:54,height:54,borderRadius:15,background:`linear-gradient(135deg,${f.col},${f.col}bb)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:800,color:"#fff"}}>{f.init}</div>
                {f.verified&&<div style={{position:"absolute",bottom:-1,right:-1,width:17,height:17,background:T.g,borderRadius:"50%",border:"2px solid #fff",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:8,fontWeight:800}}>✓</div>}
              </div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:3}}>
                  <div style={{fontSize:14,fontWeight:700,color:T.d,lineHeight:1.3}}>{f.name}</div>
                  <Badge v={f.type==="Organic"?"green":f.type==="Precision"?"blue":"gray"} style={{flexShrink:0,marginLeft:6}}>{f.type}</Badge>
                </div>
                <div style={{fontSize:12,color:T.sl,marginBottom:7}}>📍 {f.city}, {f.country}</div>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10,flexWrap:"wrap"}}>
                  <Stars rating={f.rating} size={11}/><span style={{fontSize:12,fontWeight:700,color:T.d}}>{f.rating}</span>
                  <span style={{color:T.bo}}>·</span><span style={{fontSize:11,color:T.mu}}>{f.farmSize}</span>
                  <span style={{color:T.bo}}>·</span><span style={{fontSize:11,color:T.mu}}>{f.years}y</span>
                </div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:12}}>{f.crops.map(c=><Badge key={c} v="amber" style={{fontSize:10}}>🌿 {c}</Badge>)}</div>
                <div style={{display:"flex",gap:8}} onClick={e=>e.stopPropagation()}>
                  <Btn v={connected.has(f.id)?"ghost":pending.has(f.id)?"secondary":"primary"} sz="sm" onClick={()=>handleConnect(f.id)}>
                    {connected.has(f.id)?<><ICheck s={12}/>Connected</>:pending.has(f.id)?"⏳ Pending":<><IConnect s={12}/>Connect</>}
                  </Btn>
                  {f.phone&&<a href={`https://wa.me/${f.phone.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{background:"#25D366",color:"#fff",padding:"7px 12px",borderRadius:9,fontSize:12,fontWeight:600,display:"inline-flex",alignItems:"center",gap:5}}><IWA s={13}/></a>}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
      {filtered.length===0&&<div style={{textAlign:"center",padding:60,color:T.mu}}><div style={{fontSize:36,marginBottom:10}}>🔍</div><div style={{fontWeight:600}}>No farmers match your search</div></div>}
    </div>
  );
};

/* ════════════ FARMER BONDS ════════════ */
const FarmerBonds = ({user}) => {
  const [view,setView]         = useState("list");
  const [agreements,setAgreements] = useState([{id:"AGR-2026-001",farmerName:"Ramesh Singh",buyerName:"Agro Traders Ltd.",crop:"Wheat",quantity:"50 Quintal",price:"₹2,280/Qtl",delivery:"15 Mar 2026",location:"Lucknow APMC",paymentTerms:"50% advance, 50% on delivery",notes:"Grade A wheat only",total:"₹1,14,000",status:"Active",date:"10 Feb 2026"}]);
  const [gen,setGen]           = useState(null);
  /* Each form field SEPARATE state — no object spread on re-render */
  const [fName,setFName]   = useState(user?.name||"Ramesh Singh");
  const [bName,setBName]   = useState("");
  const [crop,setCrop]     = useState("");
  const [qty,setQty]       = useState("");
  const [price,setPrice]   = useState("");
  const [deliv,setDeliv]   = useState("");
  const [loc,setLoc]       = useState("");
  const [terms,setTerms]   = useState("50% advance, 50% on delivery");
  const [notes,setNotes]   = useState("");

  const generate = () => {
    if(!bName||!crop||!qty||!price||!deliv) return;
    const pv=parseFloat(price.replace(/[^0-9.]/g,"")), qv=parseFloat(qty.replace(/[^0-9.]/g,""));
    const total=(!isNaN(pv*qv)&&pv&&qv)?`₹${(pv*qv).toLocaleString("en-IN")}`:"—";
    const agr={id:`AGR-2026-${String(agreements.length+2).padStart(3,"0")}`,farmerName:fName,buyerName:bName,crop,quantity:qty,price,delivery:deliv,location:loc,paymentTerms:terms,notes,total,status:"Active",date:new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})};
    setAgreements(p=>[agr,...p]);setGen(agr);setView("preview");
  };

  const printPDF = agr => {
    const g=agr||gen; if(!g) return;
    const w=window.open("","_blank");
    w.document.write(`<!DOCTYPE html><html><head><title>Agreement ${g.id}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'Plus Jakarta Sans',sans-serif;color:#0F172A;background:#fff;}
.wm{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-35deg);font-size:72px;font-weight:800;color:rgba(22,163,74,.04);pointer-events:none;white-space:nowrap;letter-spacing:4px;}
.pg{max-width:794px;margin:0 auto;padding:52px 56px;}
.hdr{display:flex;justify-content:space-between;align-items:center;padding-bottom:22px;border-bottom:3px solid #16A34A;margin-bottom:30px;}
.logo{background:#F0FDF4;border:2px solid #16A34A;border-radius:12px;padding:14px 20px;}
.logo h1{color:#15803D;font-size:17px;font-weight:800;margin-bottom:2px;}
.logo p{color:#64748B;font-size:12px;}
.idb{text-align:right;}
.idb .lb{font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:.5px;}
.idb .id{font-size:22px;font-weight:800;color:#16A34A;}
.idb .dt{font-size:12px;color:#94A3B8;margin-top:2px;}
h2{font-size:12px;font-weight:700;color:#16A34A;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid #BBF7D0;padding-bottom:6px;margin:26px 0 13px;}
table{width:100%;border-collapse:collapse;margin-bottom:12px;}
td{padding:10px 13px;border:1px solid #E2E8F0;font-size:13px;line-height:1.5;}
td:first-child{background:#F8FAFC;font-weight:700;width:34%;color:#334155;}
.tot td:last-child{color:#16A34A;font-weight:800;font-size:14px;}
ol{font-size:13px;line-height:2.1;padding-left:22px;color:#334155;}
.disc{background:#FFFBEB;border:1px solid #FDE68A;border-left:4px solid #F59E0B;border-radius:0 10px 10px 0;padding:13px 17px;font-size:12px;color:#92400E;line-height:1.7;margin:22px 0;}
.sg{display:grid;grid-template-columns:1fr 1fr;gap:48px;margin-top:42px;}
.sb{border-top:2px solid #334155;padding-top:11px;}
.sb .nm{font-weight:700;font-size:13px;margin-bottom:3px;}
.sb .rl{font-size:11px;color:#64748B;}
.ft{text-align:center;margin-top:40px;padding-top:18px;border-top:1px solid #E2E8F0;font-size:11px;color:#94A3B8;line-height:1.8;}
@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
</style></head><body>
<div class="wm">APNA KISAN CONNECT</div>
<div class="pg">
<div class="hdr"><div class="logo"><h1>🌱 Apna Kisan Connect</h1><p>Smart Farming Platform · Agricultural Trade Agreement</p></div><div class="idb"><div class="lb">Agreement ID</div><div class="id">${g.id}</div><div class="dt">Date: ${g.date}</div></div></div>
<h2>Parties to the Agreement</h2>
<table><tr><td>Farmer / Seller</td><td>${g.farmerName}</td></tr><tr><td>Buyer / Retailer</td><td>${g.buyerName}</td></tr><tr><td>Agreement Date</td><td>${g.date}</td></tr></table>
<h2>Crop & Trade Details</h2>
<table>
<tr><td>Crop Name</td><td>${g.crop}</td></tr>
<tr><td>Quantity</td><td>${g.quantity}</td></tr>
<tr><td>Agreed Price</td><td>${g.price}</td></tr>
<tr class="tot"><td>Total Value</td><td>${g.total}</td></tr>
<tr><td>Delivery Date</td><td>${g.delivery}</td></tr>
<tr><td>Delivery Location</td><td>${g.location||"—"}</td></tr>
<tr><td>Payment Terms</td><td>${g.paymentTerms}</td></tr>
${g.notes?`<tr><td>Additional Notes</td><td>${g.notes}</td></tr>`:""}
</table>
<h2>Terms & Conditions</h2>
<ol>
<li>The farmer agrees to supply the stated crop quantity at the agreed price on or before the delivery date.</li>
<li>The buyer agrees to accept delivery and make payment as per the agreed payment terms above.</li>
<li>Quality of produce shall meet standard market-grade specifications agreed between both parties.</li>
<li>Any dispute arising shall first be resolved through mutual discussion before legal recourse.</li>
<li>Force majeure events (natural disasters, extreme weather) shall be grounds for renegotiation.</li>
<li>This agreement is valid from the date of signing until full completion of obligations by both parties.</li>
</ol>
<div class="disc"><strong>⚖️ Legal Disclaimer:</strong> This agreement is made between the farmer and buyer for agricultural trade purposes. <strong>Apna Kisan Connect acts only as a facilitator</strong> and digital record-keeper. The platform bears no liability for non-performance by either party. For a legally binding registered contract, both parties are advised to engage appropriate legal counsel.</div>
<div class="sg">
<div class="sb"><div style="height:56px;"></div><div class="nm">${g.farmerName}</div><div class="rl">Farmer / Seller</div><div style="font-size:11px;color:#94A3B8;margin-top:4px;">Date: _______________</div></div>
<div class="sb"><div style="height:56px;"></div><div class="nm">${g.buyerName}</div><div class="rl">Buyer / Retailer</div><div style="font-size:11px;color:#94A3B8;margin-top:4px;">Date: _______________</div></div>
</div>
<div class="ft">Generated by Apna Kisan Connect — apnakisanconnect.in · Helpline: 1800-180-1551<br/>Computer-generated document · Code: ${g.id}-${Date.now().toString(36).toUpperCase()}</div>
</div></body></html>`);
    w.document.close(); setTimeout(()=>w.print(),700);
  };

  /* Preview */
  if(view==="preview"&&gen) return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
      <Btn v="secondary" onClick={()=>{setView("list");setGen(null);}}>← Back to Agreements</Btn>
      <Card pad={32}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:42,height:42,background:`${T.g}12`,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",color:T.g}}><IBond s={20}/></div>
            <div><h2 style={{fontSize:18,fontWeight:800,color:T.d}}>Agricultural Trade Agreement</h2><p style={{fontSize:12,color:T.sl}}>Apna Kisan Connect · Digital Agreement</p></div>
          </div>
          <div style={{textAlign:"right"}}><div style={{fontSize:11,color:T.sl,fontWeight:700,marginBottom:2}}>AGREEMENT ID</div><div style={{fontSize:20,fontWeight:800,color:T.g}}>{gen.id}</div><div style={{fontSize:11,color:T.mu}}>{gen.date}</div></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
          {[{t:"Farmer (Seller)",n:gen.farmerName},{t:"Buyer / Retailer",n:gen.buyerName}].map(s=>(
            <div key={s.t} style={{background:T.bg,borderRadius:14,padding:18,border:`1px solid ${T.bo}`}}>
              <div style={{fontSize:11,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>{s.t}</div>
              <div style={{fontSize:15,fontWeight:700,color:T.d}}>{s.n}</div>
            </div>
          ))}
        </div>
        <div style={{background:T.bg,borderRadius:14,padding:18,border:`1px solid ${T.bo}`,marginBottom:18}}>
          <div style={{fontSize:11,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.5,marginBottom:14}}>Trade Details</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16}}>
            {[["Crop",gen.crop],["Quantity",gen.quantity],["Price",gen.price],["Total Value",gen.total],["Delivery",gen.delivery],["Location",gen.location||"—"]].map(([l,v])=>(
              <div key={l}><div style={{fontSize:11,color:T.mu,marginBottom:3}}>{l}</div><div style={{fontSize:14,fontWeight:700,color:l==="Total Value"?T.g:T.d}}>{v}</div></div>
            ))}
          </div>
        </div>
        <div style={{background:"#FFFBEB",border:"1px solid #FDE68A",borderLeft:"4px solid #F59E0B",borderRadius:"0 12px 12px 0",padding:"14px 18px",marginBottom:20}}>
          <div style={{fontSize:12,fontWeight:700,color:"#92400E",marginBottom:5}}>⚖️ Legal Disclaimer</div>
          <p style={{fontSize:12,color:"#92400E",lineHeight:1.7}}>This agreement is made between the farmer and buyer for agricultural trade. <strong>Apna Kisan Connect acts only as a facilitator.</strong> For a legally binding contract, execute a registered agreement with legal counsel.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:28,marginBottom:24}}>
          {[["Farmer / Seller",gen.farmerName],["Buyer / Retailer",gen.buyerName]].map(([role,nm])=>(
            <div key={role} style={{borderTop:`2px solid ${T.d}`,paddingTop:12}}>
              <div style={{height:48,marginBottom:10}}/>
              <div style={{fontWeight:700,fontSize:13,color:T.d}}>{nm}</div>
              <div style={{fontSize:11,color:T.sl}}>{role}</div>
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          <Btn v="primary" onClick={()=>printPDF(gen)}><IDl s={14}/> Download PDF</Btn>
          <a href={`https://wa.me/?text=${encodeURIComponent(`Farm Agreement ${gen.id}\nCrop: ${gen.crop} | Qty: ${gen.quantity} | Price: ${gen.price}\nFarmer: ${gen.farmerName} ↔ Buyer: ${gen.buyerName}\nDelivery: ${gen.delivery} | Total: ${gen.total}\nVia Apna Kisan Connect`)}`}
            target="_blank" rel="noopener noreferrer"
            style={{background:"#25D366",color:"#fff",padding:"10px 20px",borderRadius:10,fontSize:13,fontWeight:600,display:"inline-flex",alignItems:"center",gap:7}}>
            <IWA s={14}/> Share via WhatsApp
          </a>
          <Btn v="secondary" onClick={()=>setView("list")}>Save & Close</Btn>
        </div>
      </Card>
    </div>
  );

  /* Create form */
  if(view==="create") return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
      <Btn v="secondary" onClick={()=>setView("list")}>← Back</Btn>
      <SHead icon={<IBond s={18}/>} title="Create Farm Agreement" sub="Generate a legal trade agreement between farmer and buyer — downloadable as PDF"/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
        <Card pad={24}>
          <div style={{fontSize:12,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.5,marginBottom:16}}>Party Information</div>
          <TInput label="Farmer Name" value={fName} onChange={setFName} placeholder="Farmer full name"/>
          <TInput label="Buyer / Retailer Name" value={bName} onChange={setBName} placeholder="e.g. Agro Traders Ltd." required/>
          <div style={{fontSize:12,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.5,marginBottom:16,marginTop:8}}>Crop Details</div>
          <TInput label="Crop Name" value={crop} onChange={setCrop} placeholder="e.g. Wheat, Rice, Cotton" required/>
          <TInput label="Quantity" value={qty} onChange={setQty} placeholder="e.g. 50 Quintal, 2 Tonnes" required/>
        </Card>
        <Card pad={24}>
          <div style={{fontSize:12,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.5,marginBottom:16}}>Price & Delivery</div>
          <TInput label="Agreed Price" value={price} onChange={setPrice} placeholder="e.g. ₹2,280/Quintal" required/>
          <TInput label="Delivery Date" value={deliv} onChange={setDeliv} placeholder="e.g. 15 March 2026" type="date" required/>
          <TInput label="Delivery Location" value={loc} onChange={setLoc} placeholder="e.g. Lucknow APMC Mandi"/>
          <SelInput label="Payment Terms" value={terms} onChange={setTerms}
            options={["50% advance, 50% on delivery","100% advance payment","100% on delivery","30% advance, 70% after 7 days","Custom terms"]}/>
          <TAInput label="Additional Notes" value={notes} onChange={setNotes} placeholder="Quality specs, special conditions..." rows={3}/>
        </Card>
      </div>
      <div style={{background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:12,padding:16,display:"flex",gap:12}}>
        <span style={{fontSize:18,flexShrink:0}}>⚖️</span>
        <p style={{fontSize:12,color:"#92400E",lineHeight:1.7}}>Agreement will be generated as a digital PDF. Apna Kisan Connect is only a facilitator. For legally binding contracts, execute a registered agreement with legal counsel.</p>
      </div>
      <div style={{display:"flex",gap:10}}>
        <Btn v="primary" sz="lg" onClick={generate} disabled={!bName||!crop||!qty||!price||!deliv}><IBond s={15}/> Generate Agreement & PDF</Btn>
        <Btn v="secondary" onClick={()=>setView("list")}>Cancel</Btn>
      </div>
    </div>
  );

  /* List view */
  return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:20}}>
      <SHead icon={<IBond s={18}/>} title="Farmer Bonds" sub="Legal trade agreements between farmers and buyers — generate, download and share PDF"
        action={<Btn v="primary" onClick={()=>setView("create")}><IPlus s={13}/> New Agreement</Btn>}/>
      {agreements.map(agr=>(
        <Card key={agr.id} pad={22}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
            <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
              <div style={{width:44,height:44,background:`${T.g}12`,borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",color:T.g,flexShrink:0}}><IBond s={20}/></div>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                  <span style={{fontWeight:800,fontSize:14,color:T.d}}>{agr.id}</span>
                  <Badge v={agr.status==="Active"?"green":"gray"}>{agr.status}</Badge>
                </div>
                <div style={{fontSize:13,color:T.d3,marginBottom:3}}><strong>{agr.farmerName}</strong> ↔ <strong>{agr.buyerName}</strong></div>
                <div style={{fontSize:12,color:T.sl}}>{agr.crop} · {agr.quantity} · {agr.price}</div>
                <div style={{fontSize:12,color:T.mu,marginTop:3}}>Delivery: {agr.delivery} · {agr.location}</div>
              </div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:11,color:T.mu,marginBottom:4}}>Total Value</div>
              <div style={{fontSize:18,fontWeight:800,color:T.g,marginBottom:10}}>{agr.total}</div>
              <Btn v="primary" sz="sm" onClick={()=>printPDF(agr)}><IDl s={12}/> Download PDF</Btn>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

/* ════════════ CONTENT PAGES ════════════ */
const Dashboard = ({user,sensors}) => (
  <div className="fu" style={{display:"flex",flexDirection:"column",gap:20}}>
    <div style={{background:`linear-gradient(135deg,${T.g2},${T.g},#22C55E)`,borderRadius:20,padding:28,position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",right:-30,top:-30,width:200,height:200,background:"rgba(255,255,255,.06)",borderRadius:"50%"}}/>
      <div style={{fontSize:22,fontWeight:800,color:"#fff",marginBottom:6}}>Namaste, {user?.name?.split(" ")[0]} 🙏</div>
      <div style={{fontSize:13,color:"#BBF7D0",marginBottom:14}}>📍 Lucknow, Uttar Pradesh · {new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {[["🟢 IoT Live","green"],["☁️ 24°C Partly Cloudy","blue"],["🌧 Rain Alert Tue","amber"]].map(([l,c])=>(
          <span key={l} style={{background:"rgba(255,255,255,.15)",color:"#fff",padding:"5px 12px",borderRadius:99,fontSize:11,fontWeight:600,backdropFilter:"blur(8px)"}}>{l}</span>
        ))}
      </div>
    </div>

    {/* Stats */}
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16}}>
      {[[<ILeaf s={18}/>,"Active Crops","3 Crops · 12 acres","+1 this season","green"],[<ITrend s={18}/>,"Total Profit","₹1.67 Lakh","+23% vs last season","green"],[<ISensor s={18}/>,"IoT Sensors","6 Live","2.5s refresh","blue"],[<IWater s={18}/>,"Water Saved","38%","Drip optimised","teal"]].map(([ic,lb,val,sub,col])=>(
      <Card key={lb} pad={18}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
          <div style={{width:36,height:36,background:`${col==="green"?T.g:col==="blue"?T.bl:"#0D9488"}12`,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",color:col==="green"?T.g:col==="blue"?T.bl:"#0D9488"}}>{ic}</div>
          <Badge v={col==="green"?"green":col==="blue"?"blue":"teal"}>{sub}</Badge>
        </div>
        <div style={{fontSize:22,fontWeight:800,color:T.d,marginBottom:3}}>{val}</div>
        <div style={{fontSize:12,color:T.sl}}>{lb}</div>
      </Card>
      ))}
    </div>

    {/* IoT strip */}
    <Card pad={20}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}><ISensor s={16}/><span style={{fontWeight:700,fontSize:14,color:T.d}}>Live IoT Sensors</span><span style={{width:7,height:7,background:"#22C55E",borderRadius:"50%",display:"inline-block",animation:"pulse 1.5s infinite"}}/></div>
        <Badge v="green" dot>6 Active</Badge>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
        {sensors.slice(0,6).map(s=>{
          const pct=Math.round(((s.value-s.min)/(s.max-s.min))*100);
          return(
            <div key={s.id} style={{background:T.bg,borderRadius:12,padding:14,border:`1px solid ${T.bo}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <div style={{fontSize:11,fontWeight:600,color:T.sl}}>{s.name}</div>
                <Badge v={s.status==="Warning"?"amber":"green"} style={{fontSize:9}}>{s.status}</Badge>
              </div>
              <div style={{fontSize:20,fontWeight:800,color:T.d,fontFamily:"monospace",marginBottom:8}}>{s.value}<span style={{fontSize:11,color:T.mu,fontWeight:400}}>{s.unit}</span></div>
              <div style={{height:4,background:T.bo,borderRadius:9,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${pct}%`,background:s.col,borderRadius:9,transition:"width .3s"}}/>
              </div>
            </div>
          );
        })}
      </div>
    </Card>

    {/* Quick access */}
    <div>
      <div style={{fontSize:11,fontWeight:700,color:T.sl,textTransform:"uppercase",letterSpacing:.8,marginBottom:12}}>Quick Access</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
        {[[<ISensor s={18}/>,"IoT Sensors","iot",T.bl],[<ICloud s={18}/>,"Weather","weather","#0891B2"],[<ITrend s={18}/>,"Market Prices","market",T.am],[<IFile s={18}/>,"News","news",T.re],[<IConnect s={18}/>,"Connections","connections",T.g],[<IBond s={18}/>,"Farm Bonds","bonds",T.g2],[<ISearch s={18}/>,"Disease AI","disease","#7C3AED"],[<IPhone s={18}/>,"Helpline","helpline","#DC2626"],[<IWrench s={18}/>,"Tools","tools",T.sl],[<ITractor s={18}/>,"Farm Visit","farmvisit","#D97706"],[<IScheme s={18}/>,"Schemes","schemes","#0D9488"],[<IMic s={18}/>,"Voice Nav","voice",T.bl]]
          .map(([ic,lbl,pg,col])=>(
          <Card key={lbl} pad={16} hover>
            <div style={{width:36,height:36,background:`${col}15`,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",color:col,marginBottom:10}}>{ic}</div>
            <div style={{fontSize:13,fontWeight:700,color:T.d}}>{lbl}</div>
          </Card>
        ))}
      </div>
    </div>
  </div>
);

const IoTPage = ({sensors}) => (
  <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
    <SHead icon={<ISensor s={18}/>} title="IoT Sensors" sub="Real-time field monitoring — auto-refreshes every 2.5 seconds"
      action={<div style={{display:"flex",alignItems:"center",gap:8}}><span style={{width:8,height:8,background:"#22C55E",borderRadius:"50%",animation:"pulse 1.5s infinite",display:"inline-block"}}/><Badge v="green">6 Live</Badge></div>}/>
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
      {sensors.map(s=>{
        const pct=Math.round(((s.value-s.min)/(s.max-s.min))*100);
        return(
          <Card key={s.id} pad={22}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
              <div><div style={{fontSize:22,marginBottom:2}}>{s.em}</div><div style={{fontSize:13,fontWeight:700,color:T.d}}>{s.name}</div><div style={{fontSize:11,color:T.sl}}>{s.field}</div></div>
              <Badge v={s.status==="Warning"?"amber":"green"} dot>{s.status}</Badge>
            </div>
            <div style={{fontSize:36,fontWeight:800,color:T.d,fontFamily:"monospace",marginBottom:6}}>{s.value}<span style={{fontSize:14,color:T.mu,fontWeight:400}}> {s.unit}</span></div>
            <div style={{marginBottom:8}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:T.mu,marginBottom:4}}><span>Min {s.min}</span><span>Max {s.max}</span></div>
              <div style={{height:6,background:T.bo,borderRadius:9,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,background:s.col,borderRadius:9,transition:"width .4s"}}/></div>
            </div>
            <div style={{fontSize:10,color:T.mu}}>ID: {s.id} · Updated just now</div>
          </Card>
        );
      })}
    </div>
  </div>
);

const MarketPage = () => (
  <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
    <SHead icon={<ITrend s={18}/>} title="Market Prices" sub="Live APMC mandi prices — updated every 15 minutes"/>
    {MARKET_DATA.map(m=>(
      <Card key={m.crop} pad={20}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",gap:16,alignItems:"center"}}>
            <div style={{width:48,height:48,background:T.g5,borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>🌾</div>
            <div>
              <div style={{fontSize:16,fontWeight:800,color:T.d,marginBottom:2}}>{m.crop}</div>
              <div style={{fontSize:12,color:T.sl}}>{m.unit} · High: ₹{m.high.toLocaleString()} · Low: ₹{m.low.toLocaleString()}</div>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <Badge v={m.demand==="Very High"?"red":m.demand==="High"?"amber":"gray"}>{m.demand} Demand</Badge>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:24,fontWeight:800,color:T.d}}>₹{m.price.toLocaleString()}</div>
              <div style={{fontSize:12,fontWeight:600,color:m.trend==="up"?T.g:m.trend==="down"?T.re:T.sl}}>{m.trend==="up"?"▲":m.trend==="down"?"▼":"→"} {m.chg}</div>
            </div>
          </div>
        </div>
      </Card>
    ))}
  </div>
);

const SchemesPage = () => (
  <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
    <SHead icon={<IScheme s={18}/>} title="Government Schemes" sub="Active schemes for Indian farmers — click to apply on official website"/>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      {SCHEMES_DATA.map(s=>(
        <Card key={s.id} pad={22}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
            <div style={{fontWeight:800,fontSize:14,color:T.d,lineHeight:1.35,flex:1,paddingRight:8}}>{s.name}</div>
            <div style={{display:"flex",gap:6,flexShrink:0}}>
              <Badge v="blue">{s.type}</Badge>
              <Badge v={s.status==="Open"?"green":"amber"}>{s.status}</Badge>
            </div>
          </div>
          <div style={{background:T.g5,borderRadius:10,padding:12,marginBottom:12,border:`1px solid ${T.g3}`}}>
            <div style={{fontSize:11,fontWeight:700,color:T.g2,marginBottom:3}}>BENEFIT</div>
            <div style={{fontSize:13,fontWeight:600,color:T.d3}}>{s.benefit}</div>
          </div>
          <div style={{fontSize:12,color:T.sl,marginBottom:8}}><strong>Eligibility:</strong> {s.elig}</div>
          <div style={{fontSize:12,color:T.sl,marginBottom:14}}><strong>Documents:</strong> {s.docs.join(" · ")}</div>
          <a href={s.link} target="_blank" rel="noopener noreferrer"
            style={{background:`linear-gradient(135deg,${T.g},${T.g2})`,color:"#fff",padding:"10px 18px",borderRadius:10,fontSize:13,fontWeight:600,display:"inline-flex",alignItems:"center",gap:7,boxShadow:`0 2px 8px ${T.g}33`}}>
            <IArrow s={13}/> Apply on Official Website
          </a>
        </Card>
      ))}
    </div>
  </div>
);

const NewsPage = () => (
  <div className="fu" style={{display:"flex",flexDirection:"column",gap:16}}>
    <SHead icon={<IFile s={18}/>} title="Agriculture News" sub="Latest news, advisories and market updates for Indian farmers"/>
    {NEWS_DATA.map(n=>(
      <Card key={n.id} pad={22}>
        <div style={{display:"flex",gap:16,alignItems:"flex-start"}}>
          <div style={{width:52,height:52,background:T.g5,borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>📰</div>
          <div style={{flex:1}}>
            <div style={{display:"flex",gap:8,marginBottom:8,flexWrap:"wrap"}}>
              <Badge v={n.cat.includes("Market")?"amber":n.cat.includes("Weather")?"blue":n.cat.includes("Crop")?"purple":"green"}>{n.cat}</Badge>
              <span style={{fontSize:11,color:T.mu}}>{n.date} · {n.read} read · {n.author}</span>
            </div>
            <div style={{fontSize:15,fontWeight:700,color:T.d,lineHeight:1.4,marginBottom:6}}>{n.title}</div>
            <p style={{fontSize:13,color:T.sl,lineHeight:1.65}}>{n.desc}</p>
          </div>
        </div>
      </Card>
    ))}
  </div>
);

const HelplinePage = () => (
  <div className="fu" style={{display:"flex",flexDirection:"column",gap:16}}>
    <SHead icon={<IPhone s={18}/>} title="Helpline Numbers" sub="Official government and emergency helplines for Indian farmers"/>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
      {HELPLINES_DATA.map(h=>(
        <Card key={h.id} pad={20}>
          <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
            <div style={{width:46,height:46,background:T.g5,borderRadius:13,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{h.icon}</div>
            <div style={{flex:1}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
                <div style={{fontWeight:700,fontSize:14,color:T.d}}>{h.dept}</div>
                <Badge v={h.cat==="Emergency"?"red":h.cat==="Agriculture"?"green":"blue"}>{h.cat}</Badge>
              </div>
              <div style={{fontSize:12,color:T.sl,marginBottom:8}}>{h.state} · {h.desc}</div>
              <a href={`tel:${h.phone}`} style={{background:`linear-gradient(135deg,${T.g},${T.g2})`,color:"#fff",padding:"8px 16px",borderRadius:9,fontSize:13,fontWeight:700,display:"inline-flex",alignItems:"center",gap:7,boxShadow:`0 2px 8px ${T.g}33`}}>
                <IPhone s={13}/> {h.phone}
              </a>
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const ToolsPage = () => (
  <div className="fu" style={{display:"flex",flexDirection:"column",gap:16}}>
    <SHead icon={<IWrench s={18}/>} title="Farm Tools & Equipment" sub="Usage guides, prices and recommendations for farming equipment"/>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      {TOOLS_DATA.map(t=>(
        <Card key={t.id} pad={22}>
          <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
            <div style={{width:52,height:52,background:T.g5,borderRadius:14,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>{t.icon}</div>
            <div style={{flex:1}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
                <div style={{fontWeight:800,fontSize:14,color:T.d,lineHeight:1.35}}>{t.name}</div>
                <Badge v="gray">{t.cat}</Badge>
              </div>
              <p style={{fontSize:12,color:T.sl,lineHeight:1.6,marginBottom:10}}>{t.desc}</p>
              <div style={{background:T.g5,borderRadius:10,padding:"10px 13px",marginBottom:10,border:`1px solid ${T.g3}`}}>
                <div style={{fontSize:10,fontWeight:700,color:T.g2,marginBottom:3}}>HOW TO USE</div>
                <div style={{fontSize:12,color:T.d3,lineHeight:1.6}}>{t.usage}</div>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{fontSize:12,fontWeight:700,color:T.g}}>{t.price}</div>
                <div style={{fontSize:11,color:T.mu}}>Brand: {t.brand}</div>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  </div>
);

const PlaceholderPage = ({icon,title,desc}) => (
  <div className="fu" style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:400,gap:16,textAlign:"center"}}>
    <div style={{width:72,height:72,background:T.g5,borderRadius:20,display:"flex",alignItems:"center",justifyContent:"center",color:T.g}}>{icon}</div>
    <h2 style={{fontSize:20,fontWeight:800,color:T.d}}>{title}</h2>
    <p style={{fontSize:14,color:T.sl,maxWidth:400,lineHeight:1.7}}>{desc}</p>
    <Badge v="amber">Coming Soon in Full Version</Badge>
  </div>
);

/* ════════════ SIDEBAR ════════════ */
const NAV = [
  {id:"dash",     label:"Dashboard",    icon:<IGrid s={15}/>},
  {id:"iot",      label:"IoT Sensors",  icon:<ISensor s={15}/>},
  {id:"news",     label:"News",         icon:<IFile s={15}/>},
  {id:"weather",  label:"Weather",      icon:<ICloud s={15}/>},
  {id:"market",   label:"Market Prices",icon:<ITrend s={15}/>},
  {id:"connections",label:"Farmer Connections",icon:<IConnect s={15}/>},
  {id:"bonds",    label:"Farmer Bonds", icon:<IBond s={15}/>},
  {id:"disease",  label:"Disease AI",   icon:<ISearch s={15}/>},
  {id:"helpline", label:"Helpline",     icon:<IPhone s={15}/>},
  {id:"tools",    label:"Tools",        icon:<IWrench s={15}/>},
  {id:"farmvisit",label:"Farm Visit",   icon:<ITractor s={15}/>},
  {id:"schemes",  label:"Gov Schemes",  icon:<IScheme s={15}/>},
  {id:"crops",    label:"My Crops",     icon:<ILeaf s={15}/>},
  {id:"water",    label:"Irrigation",   icon:<IWater s={15}/>},
  {id:"records",  label:"Farm Records", icon:<IFile s={15}/>},
  {id:"loans",    label:"Loans",        icon:<ICard s={15}/>},
  {id:"buyers",   label:"Buyers",       icon:<IUsers s={15}/>},
  {id:"voice",    label:"Voice Nav",    icon:<IMic s={15}/>},
  {id:"ai",       label:"Decision AI",  icon:<IBot s={15}/>},
  {id:"profile",  label:"My Profile",   icon:<IProfile s={15}/>},
];

/* ════════════ APP ROOT ════════════ */
export default function App() {
  const [user,setUser]       = useState(null);
  const [page,setPage]       = useState("dash");
  const [lang,setLang]       = useState("en");
  const [sideOpen,setSideOpen] = useState(true);
  const [sensors,setSensors] = useState(SENSORS_DATA);

  /* IoT auto-refresh */
  useEffect(()=>{
    const id = setInterval(()=>{
      setSensors(s=>s.map(sen=>({...sen,
        value:parseFloat(Math.min(sen.max,Math.max(sen.min,sen.value+(Math.random()-.5)*2)).toFixed(1))
      })));
    },2500);
    return ()=>clearInterval(id);
  },[]);

  if(!user) return <AuthPage onLogin={setUser}/>;

  const curNav = NAV.find(n=>n.id===page)||NAV[0];

  const renderPage = () => {
    if(page==="dash")        return <Dashboard user={user} sensors={sensors}/>;
    if(page==="iot")         return <IoTPage sensors={sensors}/>;
    if(page==="news")        return <NewsPage/>;
    if(page==="market")      return <MarketPage/>;
    if(page==="schemes")     return <SchemesPage/>;
    if(page==="connections") return <FarmerConnections user={user}/>;
    if(page==="bonds")       return <FarmerBonds user={user}/>;
    if(page==="helpline")    return <HelplinePage/>;
    if(page==="tools")       return <ToolsPage/>;
    return <PlaceholderPage icon={curNav.icon} title={curNav.label} desc={`The ${curNav.label} module is fully implemented in the production version of Apna Kisan Connect. This preview shows the UI shell.`}/>;
  };

  return(
    <div style={{display:"flex",height:"100vh",overflow:"hidden",background:T.bg}}>
      <style>{GCSS}</style>

      {/* Sidebar */}
      <div style={{width:sideOpen?230:60,background:T.d2,display:"flex",flexDirection:"column",flexShrink:0,transition:"width .22s",overflow:"hidden"}}>
        {/* Logo */}
        <div style={{padding:sideOpen?"18px 20px":"18px 12px",borderBottom:`1px solid rgba(255,255,255,.07)`,display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,background:T.g,borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>🌱</div>
          {sideOpen&&<div><div style={{fontWeight:800,fontSize:13,color:"#fff",letterSpacing:"-.2px"}}>Apna Kisan</div><div style={{fontSize:10,color:"rgba(255,255,255,.4)"}}>Smart Farm Platform</div></div>}
        </div>
        {user.isAdmin&&sideOpen&&<div style={{background:"rgba(245,158,11,.12)",borderBottom:"1px solid rgba(245,158,11,.2)",padding:"8px 20px",fontSize:11,fontWeight:700,color:"#F59E0B"}}>⚙️ Admin Mode</div>}

        {/* Nav */}
        <div style={{flex:1,overflowY:"auto",padding:"10px 8px"}}>
          {NAV.map(n=>(
            <button key={n.id} type="button" onClick={()=>setPage(n.id)} className="nav-item"
              style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:sideOpen?"10px 12px":"10px 0",borderRadius:10,border:"none",cursor:"pointer",fontFamily:"inherit",marginBottom:2,justifyContent:sideOpen?"flex-start":"center",background:page===n.id?"rgba(22,163,74,.18)":"transparent",color:page===n.id?"#4ADE80":"rgba(255,255,255,.65)",fontWeight:page===n.id?700:500,fontSize:13,borderRight:page===n.id?`3px solid ${T.g}`:"3px solid transparent"}}>
              <span style={{flexShrink:0}}>{n.icon}</span>
              {sideOpen&&n.label}
            </button>
          ))}
        </div>

        {/* User footer */}
        {sideOpen&&(
          <div style={{padding:"14px 16px",borderTop:"1px solid rgba(255,255,255,.07)"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
              <div style={{width:32,height:32,background:T.g,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:"#fff",flexShrink:0}}>{user.name.charAt(0)}</div>
              <div style={{minWidth:0}}><div style={{fontSize:12,fontWeight:700,color:"#fff",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{user.name}</div><div style={{fontSize:10,color:"rgba(255,255,255,.4)",textTransform:"capitalize"}}>{user.role}</div></div>
            </div>
            <button type="button" onClick={()=>setUser(null)}
              style={{width:"100%",display:"flex",alignItems:"center",gap:8,padding:"8px 12px",borderRadius:9,border:"1px solid rgba(255,255,255,.1)",background:"transparent",color:"rgba(255,255,255,.5)",fontSize:12,cursor:"pointer",fontFamily:"inherit",justifyContent:"center"}}>
              <ILogout s={13}/> Sign Out
            </button>
          </div>
        )}
      </div>

      {/* Main */}
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        {/* Topbar */}
        <div style={{height:56,background:T.w,borderBottom:`1px solid ${T.bo}`,display:"flex",alignItems:"center",padding:"0 20px",gap:12,flexShrink:0}}>
          <button type="button" onClick={()=>setSideOpen(s=>!s)}
            style={{background:T.bg,border:`1.5px solid ${T.bo}`,borderRadius:9,padding:"7px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:T.sl}}>
            <IMenu/>
          </button>
          <div style={{display:"flex",alignItems:"center",gap:8,color:T.g}}>{curNav.icon}</div>
          <div style={{fontWeight:700,fontSize:15,color:T.d}}>{curNav.label}</div>
          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:10}}>
            <div style={{display:"flex",alignItems:"center",gap:5,background:T.g5,border:`1.5px solid ${T.g3}`,borderRadius:9,padding:"5px 10px",fontSize:11,fontWeight:600,color:T.g2}}>
              <span style={{width:6,height:6,background:"#22C55E",borderRadius:"50%",animation:"pulse 1.5s infinite",display:"inline-block"}}/> IoT Live
            </div>
            <LangSel lang={lang} setLang={setLang}/>
            <button type="button" style={{background:"none",border:"none",cursor:"pointer",position:"relative",color:T.sl,display:"flex",padding:4}}>
              <IBell s={18}/>
              <span style={{position:"absolute",top:2,right:2,width:7,height:7,background:T.re,borderRadius:"50%",border:`2px solid ${T.w}`}}/>
            </button>
          </div>
        </div>

        {/* Page content */}
        <div style={{flex:1,overflowY:"auto",padding:24}}>
          {renderPage()}
        </div>
      </div>

      <AIChat/>
    </div>
  );
}
