import { useState, useEffect } from 'react';
import {
  Plane, Wrench, Users, FileSearch, ClipboardCheck, ShoppingCart, Ship, Package,
  Route, AlertTriangle, Shield, Settings, Clock, Activity, Zap,
  BookOpen, TruckIcon, MapPin, CheckCircle2, Bell, ShieldCheck, ThumbsUp,
  ThumbsDown, X, Globe, Send, Sparkles, User, BarChart3, Cpu, Gauge, Layers,
  CircleDot, HardHat, Kanban, RefreshCw, PlusCircle, LayoutDashboard, ChevronRight, Info,
  MessageSquare, Bot, ArrowRight, TrendingUp, Download
} from 'lucide-react';

type WorkflowPhase = 'alert' | 'diagnosis' | 'parts' | 'procurement' | 'shipping' | 'execution' | 'completed';
type AgentStatus = 'idle' | 'processing' | 'completed';
type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'escalated';

export default function App() {
  const [auth, setAuth] = useState(false);
  const [tab, setTab] = useState('home');
  const [selAlert, setSelAlert] = useState('WN-7843');
  const [phase, setPhase] = useState<WorkflowPhase>('alert');
  const [elapsed, setElapsed] = useState(0);
  const [wfProg, setWfProg] = useState(0);
  const [shipProg, setShipProg] = useState(45);
  const [agents, setAgents] = useState<Record<string, AgentStatus>>({ maintenance:'idle', inventory:'idle', route:'idle', procurement:'idle', compliance:'idle', shipping:'idle' });
  const [notif, setNotif] = useState(false);
  const [notifDone, setNotifDone] = useState(false);
  const [skySearching, setSkySearching] = useState(false);
  const [skyResults, setSkyResults] = useState<any[]>([]);
  const [skyDone, setSkyDone] = useState(false);
  const [skyProcured, setSkyProcured] = useState<string|null>(null);
  const [skyConfirm, setSkyConfirm] = useState<string|null>(null);
  const [approvals, setApprovals] = useState([
    { id:'APR-001', ac:'WN-7843', type:'critical' as const, pred:'Hydraulic Pump Failure Imminent', prob:87, sys:'Hydraulic System A', cost:'$28,500', down:'6h', rec:'IMMEDIATE: Replace hydraulic pump within 12 hours.', status:'pending' as ApprovalStatus, reviewer:null as string|null, at:null as string|null, notes:'' },
    { id:'APR-002', ac:'WN-4567', type:'critical' as const, pred:'Bleed Air System Leak Detected', prob:82, sys:'Bleed Air System', cost:'$67,000', down:'10h', rec:'HIGH PRIORITY: Bleed air duct repair needed.', status:'pending' as ApprovalStatus, reviewer:null as string|null, at:null as string|null, notes:'' },
    { id:'APR-003', ac:'WN-3421', type:'warning' as const, pred:'Engine Fan Blade Wear', prob:72, sys:'Engine #1', cost:'$145,000', down:'12h', rec:'SCHEDULE WITHIN 72 HOURS.', status:'approved' as ApprovalStatus, reviewer:'Mark Thompson', at:'04/15 07:12 AM', notes:'Approved for overnight maintenance.' },
  ]);
  const [selAppr, setSelAppr] = useState('APR-001');
  const [apprNote, setApprNote] = useState('');
  const [pipeFilter, setPipeFilter] = useState<'all'|'urgent'|'high'|'medium'>('all');
  const [pipeline, setPipeline] = useState([
    { id:'WO-0847', ac:'WN-7843', task:'Hydraulic Pump Replacement', pri:'urgent' as const, st:'in-progress' as const, eng:3, prog:65 },
    { id:'WO-0848', ac:'WN-4567', task:'Bleed Air Duct Repair', pri:'urgent' as const, st:'approved' as const, eng:2, prog:0 },
    { id:'WO-0849', ac:'WN-3421', task:'Fan Blade Inspection', pri:'high' as const, st:'queued' as const, eng:0, prog:0 },
    { id:'WO-0850', ac:'WN-9014', task:'APU Overhaul', pri:'medium' as const, st:'parts-pending' as const, eng:2, prog:30 },
    { id:'WO-0851', ac:'WN-1298', task:'Brake Assembly Replacement', pri:'high' as const, st:'completed' as const, eng:2, prog:100 },
  ]);
  const [created, setCreated] = useState<any[]>([]);
  const [woCtr, setWoCtr] = useState(854);
  const [checks, setChecks] = useState({ systemTest:false, pressureTest:false, leakCheck:false, opVerify:false, docsComplete:false, superSignoff:false });
  const [compSt, setCompSt] = useState<'active'|'completed'>('active');
  const [newForm, setNewForm] = useState({ ac:'', sys:'', desc:'', pri:'medium' });
  const [newSubmit, setNewSubmit] = useState(false);
  const [toast, setToast] = useState<string|null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{role:'user'|'ai';text:string}[]>([
    {role:'ai',text:'Hello! I\'m your AI Maintenance Assistant. I can help with diagnostics, parts lookup, work order status, and troubleshooting. How can I help?'},
  ]);
  const [chatTyping, setChatTyping] = useState(false);
  const [selWorkerWO, setSelWorkerWO] = useState('WO-0847');
  const [selWfWO, setSelWfWO] = useState('WO-0847');
  const [selPartsWO, setSelPartsWO] = useState('WO-0847');
  const [selOvWO, setSelOvWO] = useState('WO-0847');
  const [selCompWO, setSelCompWO] = useState('WO-0847');
  const [checksMap, setChecksMap] = useState<Record<string,Record<string,boolean>>>({});
  const [compStMap, setCompStMap] = useState<Record<string,string>>({});
  const allChecked = Object.values(checksMap[selCompWO]||{}).length>=6 && Object.values(checksMap[selCompWO]||{}).every(Boolean);

  const workOrders = [
    { id:'WO-0847', ac:'WN-7843', task:'Hydraulic Pump Replacement', sys:'Hydraulic System A', pri:'urgent' as const, loc:'Dallas Love Field', prog:65, stepAt:3,
      lead:{n:'Sarah Mitchell',i:'SM',role:'Lead Hydraulic Systems Engineer',exp:'12 Years',color:'var(--red)',certs:['A&P License','B737 Type','Hydraulic Specialist']},
      team:[{n:'James Rodriguez',i:'JR',role:'Hydraulic Technician',color:'var(--blue)'},{n:'Emily Chen',i:'EC',role:'Systems Inspector',color:'var(--green)'}],
      steps:[{s:1,t:'Isolate Hydraulic System A',st:'done',tm:'45m ago'},{s:2,t:'Inspect Pump Assembly',st:'done',tm:'30m ago'},{s:3,t:'Test Backup Systems',st:'active',tm:'Now'},{s:4,t:'Replace Hydraulic Pump',st:'',tm:''},{s:5,t:'System Testing & Validation',st:'',tm:''}],
      parts:[{pn:'HYD-29-5847-A',d:'Hydraulic Pump Assembly',ok:true},{pn:'SL-29-1147',d:'O-Ring Seal Kit',ok:false}],
    },
    { id:'WO-0848', ac:'WN-4567', task:'Bleed Air Duct Repair', sys:'Bleed Air System', pri:'urgent' as const, loc:'Houston Hobby', prog:0, stepAt:1,
      lead:{n:'Mike Torres',i:'MT',role:'Lead Bleed Air / Pneumatics Engineer',exp:'9 Years',color:'var(--purple)',certs:['A&P License','B737 Type','Pneumatics Cert']},
      team:[{n:'Lisa Park',i:'LP',role:'Pneumatics Technician',color:'var(--amber)'}],
      steps:[{s:1,t:'Pressurize bleed air system',st:'active',tm:'Now'},{s:2,t:'Leak detection scan',st:'',tm:''},{s:3,t:'Isolate duct section 4B',st:'',tm:''},{s:4,t:'Remove & replace duct segment',st:'',tm:''},{s:5,t:'Pressure test at 42 PSI',st:'',tm:''},{s:6,t:'System functional check',st:'',tm:''}],
      parts:[{pn:'BA-52-3310',d:'Bleed Air Duct Section 4B',ok:true},{pn:'BA-52-3311',d:'Duct Clamp Assembly',ok:true},{pn:'GK-10-0482',d:'High-Temp Gasket Kit',ok:true}],
    },
    { id:'WO-0849', ac:'WN-3421', task:'Fan Blade Inspection & Replacement', sys:'Engine #1', pri:'high' as const, loc:'Houston Intercontinental', prog:0, stepAt:0,
      lead:{n:'David Kim',i:'DK',role:'Lead Engine Overhaul Engineer',exp:'15 Years',color:'var(--cyan)',certs:['A&P License','CFM56 Type','Boroscope Cert']},
      team:[{n:'Carlos Vega',i:'CV',role:'Engine Mechanic',color:'var(--red)'},{n:'Rachel Adams',i:'RA',role:'NDT Inspector',color:'var(--green)'}],
      steps:[{s:1,t:'Engine boroscope inspection',st:'done',tm:'2h ago'},{s:2,t:'Vibration signature analysis',st:'done',tm:'1h ago'},{s:3,t:'Blade profile measurement',st:'active',tm:'Now'},{s:4,t:'Fan blade set replacement',st:'',tm:''},{s:5,t:'Engine ground run test',st:'',tm:''},{s:6,t:'Flight test verification',st:'',tm:''}],
      parts:[{pn:'ENG-52-8847',d:'Turbine Fan Blade Set (24)',ok:false},{pn:'ENG-52-8850',d:'Blade Retention Pin Kit',ok:true}],
    },
    { id:'WO-0850', ac:'WN-9014', task:'APU Overhaul', sys:'Auxiliary Power Unit', pri:'medium' as const, loc:'Dallas Love Field', prog:30, stepAt:2,
      lead:{n:'Tom Harris',i:'TH',role:'Lead APU / Power Systems Engineer',exp:'10 Years',color:'var(--amber)',certs:['A&P License','APS3200 Type','Power Systems']},
      team:[{n:'James Rodriguez',i:'JR',role:'APU Technician',color:'var(--blue)'}],
      steps:[{s:1,t:'APU shutdown & isolation',st:'done',tm:'3h ago'},{s:2,t:'Remove APU access panels',st:'done',tm:'2h ago'},{s:3,t:'Inspect turbine & bearings',st:'active',tm:'Now'},{s:4,t:'Replace worn components',st:'',tm:''},{s:5,t:'Reassemble & torque check',st:'',tm:''},{s:6,t:'APU ground start test',st:'',tm:''}],
      parts:[{pn:'APU-49-2100',d:'APU Turbine Bearing Set',ok:true},{pn:'APU-49-2105',d:'Combustion Liner',ok:false},{pn:'APU-49-2110',d:'Fuel Nozzle Assembly',ok:true}],
    },
    { id:'WO-0851', ac:'WN-1298', task:'Brake Assembly Replacement', sys:'Braking System', pri:'high' as const, loc:'Phoenix Sky Harbor', prog:100, stepAt:4,
      lead:{n:'Sarah Mitchell',i:'SM',role:'Lead Landing Gear / Brake Engineer',exp:'12 Years',color:'var(--red)',certs:['A&P License','B737 Type','Brake Systems']},
      team:[{n:'James Rodriguez',i:'JR',role:'Brake Technician',color:'var(--blue)'}],
      steps:[{s:1,t:'Jack aircraft & remove wheels',st:'done',tm:'6h ago'},{s:2,t:'Remove brake assemblies',st:'done',tm:'5h ago'},{s:3,t:'Install new brake packs',st:'done',tm:'3h ago'},{s:4,t:'Torque & brake function test',st:'done',tm:'1h ago'}],
      parts:[{pn:'LG-32-4421',d:'Brake Assembly (Set of 4)',ok:true},{pn:'LG-32-4425',d:'Brake Wear Pins',ok:true}],
    },
  ];

  const chatResponses: Record<string,string> = {
    'hydraulic': 'WN-7843 Hydraulic System A shows 87% failure probability. Vibration at 12.4 mm/s (threshold: 8.0). Recommend immediate pump replacement — WO-0847 is in progress with Sarah Mitchell leading.',
    'parts': 'For WO-0847: HYD-29-5847-A (Pump Assembly) is IN STOCK at Dallas Bay 12. SL-29-1147 (O-Ring Kit) is OUT OF STOCK — iNXT found 3 alternatives, best price $128 from Global Aviation Supply.',
    'status': 'Active work orders: WO-0847 (65% complete, urgent), WO-0848 (approved, awaiting start), WO-0849 (queued), WO-0850 (30%, parts pending). Total 5 active jobs, 23 engineers on shift.',
    'engineer': 'Sarah Mitchell (Lead, Hydraulic Systems, 12yr exp) is assigned to WO-0847 with James Rodriguez and Emily Chen. Currently on Step 3 of 5: Testing Backup Systems.',
    'troubleshoot': 'WO-0847 Troubleshooting Guide:\n1. ✅ Isolate Hydraulic System A\n2. ✅ Inspect Pump Assembly\n3. 🔄 Test Backup Systems (ACTIVE)\n4. ⬜ Replace Hydraulic Pump\n5. ⬜ System Testing & Validation',
    'faa': 'Compliance Agent confirms: FAA AD 2024-15-12 applicable. Airworthiness directive requires hydraulic pump replacement within 500 flight hours of detection. Current status: 42,847h total. All documentation templates pre-loaded.',
  };

  const sendChat = () => {
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatMessages(p=>[...p,{role:'user',text:msg}]);
    setChatInput('');
    setChatTyping(true);
    setTimeout(()=>{
      const key = Object.keys(chatResponses).find(k=>msg.toLowerCase().includes(k));
      const resp = key ? chatResponses[key] : `I\'ve analyzed your query: "${msg}". Based on current fleet data, I recommend checking the Predictive Alerts tab for real-time AI analysis. Would you like me to look up a specific aircraft, work order, or system?`;
      setChatMessages(p=>[...p,{role:'ai',text:resp}]);
      setChatTyping(false);
    },1200);
  };

  const engPool = [
    {n:'Sarah Mitchell',i:'SM'},{n:'James Rodriguez',i:'JR'},{n:'Emily Chen',i:'EC'},
    {n:'Mike Torres',i:'MT'},{n:'Lisa Park',i:'LP'},{n:'David Kim',i:'DK'},
    {n:'Tom Harris',i:'TH'},{n:'Rachel Adams',i:'RA'},{n:'Carlos Vega',i:'CV'},
  ];
  const sysEng: Record<string,string[]> = { 'Hydraulic System':['Sarah Mitchell','James Rodriguez'], 'Engine #1':['David Kim','Carlos Vega','Rachel Adams'], 'Landing Gear':['Sarah Mitchell','James Rodriguez','Emily Chen'], 'Avionics':['Emily Chen','Tom Harris'], 'Bleed Air System':['Mike Torres','Lisa Park'], 'Braking System':['James Rodriguez','Sarah Mitchell'], 'APU':['Tom Harris','James Rodriguez'] };
  const sysH: Record<string,number> = { 'Hydraulic System':6, 'Engine #1':14, 'Landing Gear':10, 'Avionics':4, 'Bleed Air System':8, 'Braking System':6, 'APU':8 };

  const submitWO = () => {
    if (!newForm.ac||!newForm.sys||!newForm.desc) return;
    const id = `WO-0${woCtr}`; setWoCtr(p=>p+1);
    const engs = engPool.filter(e => (sysEng[newForm.sys]||[]).includes(e.n));
    const hrs = sysH[newForm.sys]||6;
    setCreated(p=>[...p,{ id, ac:newForm.ac, task:`${newForm.sys} — ${newForm.desc.slice(0,40)}`, pri:newForm.pri, engs, hrs }]);
    setPipeline(p=>[...p,{ id, ac:newForm.ac, task:`${newForm.sys} — ${newForm.desc.slice(0,40)}`, pri:newForm.pri as any, st:'queued' as const, eng:engs.length, prog:0 }]);
    setNewSubmit(true); setToast(id);
    setTimeout(()=>setToast(null),4000);
    setTimeout(()=>{ setNewForm({ac:'',sys:'',desc:'',pri:'medium'}); setNewSubmit(false); },2500);
  };

  useEffect(() => {
    const t1 = setInterval(()=>setElapsed(p=>p+1),1000);
    const t2 = setInterval(()=>setWfProg(p=>p>=100?100:p+0.4),400);
    const t3 = setInterval(()=>setShipProg(p=>p>=100?100:p+0.6),700);
    const t4 = setInterval(()=>{
      setPhase(prev => {
        const ps: WorkflowPhase[] = ['alert','diagnosis','parts','procurement','shipping','execution','completed'];
        const i = ps.indexOf(prev);
        if (i<ps.length-1) return ps[i+1];
        setWfProg(0); setShipProg(30+Math.random()*20); return 'alert';
      });
    },6000);
    return ()=>{ clearInterval(t1);clearInterval(t2);clearInterval(t3);clearInterval(t4); };
  },[]);

  useEffect(()=>{
    const m:Record<string,Record<string,AgentStatus>> = {
      alert:{maintenance:'processing',inventory:'idle',route:'idle',procurement:'idle',compliance:'idle',shipping:'idle'},
      diagnosis:{maintenance:'processing',inventory:'processing',route:'idle',procurement:'idle',compliance:'processing',shipping:'idle'},
      parts:{maintenance:'completed',inventory:'processing',route:'processing',procurement:'idle',compliance:'completed',shipping:'idle'},
      procurement:{maintenance:'completed',inventory:'completed',route:'processing',procurement:'processing',compliance:'completed',shipping:'idle'},
      shipping:{maintenance:'completed',inventory:'completed',route:'completed',procurement:'completed',compliance:'completed',shipping:'processing'},
      execution:{maintenance:'processing',inventory:'completed',route:'completed',procurement:'completed',compliance:'processing',shipping:'completed'},
      completed:{maintenance:'completed',inventory:'completed',route:'completed',procurement:'completed',compliance:'completed',shipping:'completed'},
    };
    if(m[phase]) setAgents(m[phase]);
  },[phase]);

  useEffect(()=>{
    if(tab==='parts'&&!skyDone&&!skySearching){
      const t=setTimeout(()=>{
        setSkySearching(true);
        setTimeout(()=>{
          setSkySearching(false); setSkyDone(true);
          setSkyResults([
            {id:'SKY-1',d:'O-Ring Seal Kit (Equiv.)',seller:'AeroParts Global',loc:'Miami, FL',price:'$142',orig:'$185',save:'23%',del:'18-24h',vfy:true},
            {id:'SKY-2',d:'O-Ring Seal Kit',seller:'JetSpares Direct',loc:'Dallas, TX',price:'$156',orig:'$185',save:'16%',del:'6-12h',vfy:true},
            {id:'SKY-3',d:'O-Ring Seal Kit (Alt.)',seller:'Global Aviation Supply',loc:'Phoenix, AZ',price:'$128',orig:'$185',save:'31%',del:'24-36h',vfy:false},
          ]);
        },2500);
      },1000);
      return ()=>clearTimeout(t);
    }
  },[tab]);

  useEffect(()=>{ const t=setTimeout(()=>setNotif(true),2000); return ()=>clearTimeout(t); },[]);

  const alerts = [
    { ac:'WN-7843', flight:'SWA-1423', wo:'WO-0847', type:'critical' as const, pred:'Hydraulic Pump Failure Imminent', prob:87, sys:'Hydraulic System A', impact:'24-48h',
      rootCause:[{n:'01',l:'Vibration',d:'Unusual bearing wear pattern'},{n:'02',l:'Temperature',d:'+8°C over 14 cycles'},{n:'03',l:'Pressure',d:'Intermittent drops detected'},{n:'04',l:'History',d:'87% match to 42 failures'}],
      sensors:[{l:'Vibration',v:'12.4 mm/s',c:'var(--red)'},{l:'Temperature',v:'78°C',c:'var(--amber)'},{l:'Pressure',v:'2,850 PSI',c:'var(--amber)'},{l:'Flow Rate',v:'18.2 L/min',c:'var(--text-2)'}],
      risk:[{l:'Probability',v:'87%',c:'var(--red)'},{l:'Time to Failure',v:'24-48h',c:'var(--red)'},{l:'Safety Impact',v:'High',c:'var(--red)'},{l:'Est. Cost',v:'$28,500',c:'var(--amber)'}],
      rec:{urgency:'IMMEDIATE ACTION',text:'Schedule emergency maintenance. Replace Hydraulic System A pump within 12 hours.',pri:'URGENT',time:'6 hours',cost:'$28,500'},
      aircraft:{type:'Boeing 737-800',hours:'42,847h',cycles:'28,431',loc:'Dallas (DAL)',status:'Maintenance Hold'},
      confidence:{ai:87,data:94,model:91},
      similar:[{ac:'WN-5241',d:'Feb 2026',a:'36h early'},{ac:'WN-2183',d:'Jan 2026',a:'48h early'},{ac:'WN-7192',d:'Dec 2025',a:'24h early'}],
      engineers:['Sarah Mitchell','James Rodriguez','Emily Chen'],
      troubleshoot:[{s:1,t:'Isolate Hydraulic System A',st:'done'},{s:2,t:'Inspect Pump Assembly',st:'done'},{s:3,t:'Test Backup Systems',st:'active'},{s:4,t:'Replace Hydraulic Pump',st:''},{s:5,t:'System Testing & Validation',st:''}],
    },
    { ac:'WN-3421', flight:'SWA-2781', wo:'WO-0849', type:'warning' as const, pred:'Engine Fan Blade Wear Detected', prob:72, sys:'Engine #1', impact:'72h',
      rootCause:[{n:'01',l:'Blade Profile',d:'Leading edge erosion 0.8mm'},{n:'02',l:'Vibration',d:'N1 imbalance +0.3 IPS'},{n:'03',l:'Boroscope',d:'Micro-cracks on blade #14'},{n:'04',l:'Cycle Count',d:'18,200 since last overhaul'}],
      sensors:[{l:'N1 Vibration',v:'2.8 IPS',c:'var(--amber)'},{l:'EGT Spread',v:'22°C',c:'var(--amber)'},{l:'Oil Temp',v:'94°C',c:'var(--text-2)'},{l:'Fuel Flow',v:'2,410 lb/h',c:'var(--text-2)'}],
      risk:[{l:'Probability',v:'72%',c:'var(--amber)'},{l:'Time to Failure',v:'72h',c:'var(--amber)'},{l:'Safety Impact',v:'Medium-High',c:'var(--amber)'},{l:'Est. Cost',v:'$145,000',c:'var(--red)'}],
      rec:{urgency:'SCHEDULE WITHIN 72H',text:'Fan blade set replacement required on Engine #1. Boroscope confirmed micro-cracks on blade #14. Schedule overnight maintenance.',pri:'HIGH',time:'12 hours',cost:'$145,000'},
      aircraft:{type:'Boeing 737 MAX 8',hours:'38,120h',cycles:'22,410',loc:'Houston (HOU)',status:'Active — Grounding at next layover'},
      confidence:{ai:72,data:88,model:85},
      similar:[{ac:'WN-6104',d:'Mar 2026',a:'60h early'},{ac:'WN-8821',d:'Nov 2025',a:'48h early'},{ac:'WN-3390',d:'Sep 2025',a:'72h early'}],
      engineers:['David Kim','Carlos Vega','Rachel Adams'],
      troubleshoot:[{s:1,t:'Engine boroscope inspection',st:'done'},{s:2,t:'Vibration signature analysis',st:'done'},{s:3,t:'Blade profile measurement',st:'active'},{s:4,t:'Fan blade set replacement',st:''},{s:5,t:'Engine ground run test',st:''},{s:6,t:'Flight test verification',st:''}],
    },
    { ac:'WN-5692', flight:'SWA-0956', wo:'WO-0852', type:'info' as const, pred:'Landing Gear Sensor Drift', prob:64, sys:'Landing Gear', impact:'5-7 days',
      rootCause:[{n:'01',l:'Sensor Drift',d:'LVDT position ±0.4mm drift'},{n:'02',l:'Wiring',d:'Intermittent signal noise'},{n:'03',l:'Calibration',d:'Last cal 14 months ago'},{n:'04',l:'Connector',d:'Pin corrosion on J4 plug'}],
      sensors:[{l:'LVDT Position',v:'±0.4mm drift',c:'var(--amber)'},{l:'Signal Noise',v:'3.2 mV',c:'var(--text-2)'},{l:'Temp Comp',v:'Normal',c:'var(--green)'},{l:'Voltage',v:'4.82V (nom 5V)',c:'var(--text-2)'}],
      risk:[{l:'Probability',v:'64%',c:'var(--amber)'},{l:'Time to Failure',v:'5-7 days',c:'var(--text-2)'},{l:'Safety Impact',v:'Medium',c:'var(--amber)'},{l:'Est. Cost',v:'$4,200',c:'var(--text-2)'}],
      rec:{urgency:'SCHEDULE MAINTENANCE',text:'Landing gear position sensor recalibration needed. Clean J4 connector and replace LVDT if drift exceeds 0.5mm threshold.',pri:'MEDIUM',time:'4 hours',cost:'$4,200'},
      aircraft:{type:'Boeing 737-700',hours:'51,200h',cycles:'34,800',loc:'Phoenix (PHX)',status:'Active — Monitoring'},
      confidence:{ai:64,data:82,model:89},
      similar:[{ac:'WN-4412',d:'Jan 2026',a:'5d early'},{ac:'WN-7790',d:'Oct 2025',a:'3d early'},{ac:'WN-2001',d:'Aug 2025',a:'7d early'}],
      engineers:['Sarah Mitchell','James Rodriguez','Emily Chen'],
      troubleshoot:[{s:1,t:'Sensor signal check',st:'done'},{s:2,t:'Connector inspection & cleaning',st:'active'},{s:3,t:'LVDT recalibration',st:''},{s:4,t:'Gear retraction cycle test',st:''}],
    },
  ];
  const curAlert = alerts.find(a=>a.ac===selAlert)||alerts[0];
  const phases: WorkflowPhase[] = ['alert','diagnosis','parts','procurement','shipping','execution','completed'];
  const pIdx = phases.indexOf(phase);
  const fmt = (s:number)=>`${Math.floor(s/3600).toString().padStart(2,'0')}:${Math.floor((s%3600)/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

  const Tag = ({t,children}:{t:string;children:React.ReactNode}) => <span className={`tag tag-${t}`}>{children}</span>;

  const tabLabels: Record<string,string> = {
    home:'Solution Overview',
    alerts:'Predictive Alerts', approval:'Human-in-Loop Approval', workforce:'Workforce Management',
    parts:'Parts & Supply Chain', overview:'Workflow Overview', 'agentic-flow':'Agentic AI Workflow',
    'worker-view':'Worker View', pipeline:'Maintenance Pipeline', complete:'Complete & New Entry',
    'eng-auth':'Engineering Authorization',
  };

  const sidebarItems = [
    { id:'home', label:'Solution\nOverview', icon: LayoutDashboard },
    { id:'alerts', label:'Predictive\nAlerts', icon: AlertTriangle },
    { id:'approval', label:'Approval\nGate', icon: ShieldCheck },
    { id:'workforce', label:'Workforce', icon: Users },
    { id:'parts', label:'Parts &\nSCM', icon: Package },
    { id:'overview', label:'Workflow', icon: Activity },
    { id:'agentic-flow', label:'Agentic\nAI Flow', icon: Cpu },
    { id:'worker-view', label:'Worker\nView', icon: HardHat },
    { id:'pipeline', label:'Pipeline', icon: Kanban },
    { id:'complete', label:'Complete\n& New', icon: ClipboardCheck },
    { id:'eng-auth', label:'Eng\nAuth', icon: Shield },
  ];

  // ── Engineering Authorization state ──
  const [engAuthReqs, setEngAuthReqs] = useState([
    { id:'EA-001', wo:'WO-0847', ac:'WN-7843', acType:'Boeing 737 MAX 8', team:'Boeing' as const, type:'Out-of-Limits Repair', desc:'Hydraulic pump mount bracket shows stress cracks exceeding AMM limits. Requires Boeing Engineering Authorization for repair procedure deviation per AMM 29-10-00.', status:'pending' as 'pending'|'approved'|'rejected', priority:'critical' as const, submittedAt:'04/27 08:30 AM', responseAt:null as string|null, authCode:null as string|null, engineer:'Sarah Mitchell' },
    { id:'EA-002', wo:'WO-0848', ac:'WN-4567', acType:'Boeing 737-800', team:'Boeing' as const, type:'Major Repair', desc:'Bleed air duct section 4B requires non-standard repair technique. Structural deviation from SRM Chapter 53 requires Boeing MRO authorization before work can proceed.', status:'approved' as 'pending'|'approved'|'rejected', priority:'high' as const, submittedAt:'04/26 14:15 PM', responseAt:'04/26 18:42 PM', authCode:'BEA-2026-04-7743', engineer:'Mike Torres' },
    { id:'EA-003', wo:'WO-0849', ac:'WN-3421', acType:'Boeing 737 MAX 8', team:'Boeing' as const, type:'Special Inspection', desc:'Engine fan blade micro-crack assessment requires Boeing Engineering sign-off per AMM 72-31-00 for blade retirement criteria. Cracks detected on blade #14 exceed visual threshold.', status:'pending' as 'pending'|'approved'|'rejected', priority:'high' as const, submittedAt:'04/27 09:10 AM', responseAt:null as string|null, authCode:null as string|null, engineer:'David Kim' },
    { id:'EA-004', wo:'WO-0850', ac:'WN-9014', acType:'Airbus A320neo', team:'Airbus' as const, type:'Component Deviation', desc:'APU oil filter housing thread damage repair exceeds Airbus AMM 49-11-00 standard limits. Airbus Technical Support authorization required before component reassembly.', status:'rejected' as 'pending'|'approved'|'rejected', priority:'medium' as const, submittedAt:'04/25 11:00 AM', responseAt:'04/25 16:20 PM', authCode:null as string|null, engineer:'Carlos Vega' },
  ]);
  const [selEngAuth, setSelEngAuth] = useState('EA-001');
  const [engAuthNote, setEngAuthNote] = useState('');

  // ── Download Report ──
  const downloadReport = () => {
    const now = new Date().toLocaleString();
    const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>iNxt — Predictive Maintenance Report</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Segoe UI',Arial,sans-serif;background:#f0f4f8;color:#1a202c;font-size:13px}.page{background:white;max-width:1100px;margin:24px auto;padding:36px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,.08)}.cover{background:linear-gradient(135deg,#0d5ca8,#4a90d9);color:white;text-align:center;padding:60px 40px}.cover h1{font-size:34px;font-weight:800;margin-bottom:8px}.kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}.kpi-card{padding:14px;border-radius:8px;border:1px solid #e2e8f0;background:#f8fafc}.kpi-value{font-size:26px;font-weight:800}.kpi-label{font-size:11px;color:#718096;margin-top:2px}.section-hdr{display:flex;align-items:center;gap:10px;margin-bottom:18px;padding-bottom:12px;border-bottom:2px solid #e2e8f0}.section-hdr h2{font-size:19px;font-weight:700;color:#0d5ca8}table{width:100%;border-collapse:collapse;margin-bottom:14px}th{background:#0d5ca8;color:white;padding:9px 11px;text-align:left;font-size:11px}td{padding:8px 11px;border-bottom:1px solid #e2e8f0;font-size:12px}tr:nth-child(even){background:#f8fafc}.bc{padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;display:inline-block}.bc-red{background:#fee2e2;color:#dc2626}.bc-amber{background:#fef3c7;color:#d97706}.bc-green{background:#d1fae5;color:#059669}.bc-blue{background:#dbeafe;color:#1d4ed8}.bc-pending{background:#fff7ed;color:#c2410c}.bc-gray{background:#f3f4f6;color:#6b7280}.bc-purple{background:#f3e8ff;color:#7c3aed}</style></head><body>
<div class="page cover"><div style="font-size:52px;margin-bottom:14px">✈</div><h1>iNxt — Predictive Maintenance</h1><p style="opacity:.85;margin-bottom:20px">AI-Powered Fleet Maintenance Command Center — System Report</p><p style="opacity:.7;font-size:12px">Generated: ${now} &nbsp;|&nbsp; Fleet: 789 Aircraft &nbsp;|&nbsp; Active Alerts: ${alerts.length} &nbsp;|&nbsp; Engineers Online: 23</p></div>
<div class="page"><div class="section-hdr"><h2>1. Predictive Alerts</h2></div><table><thead><tr><th>Flight</th><th>Aircraft</th><th>Work Order</th><th>Prediction</th><th>System</th><th>Probability</th><th>Severity</th></tr></thead><tbody>${alerts.map(a=>`<tr><td>${a.flight}</td><td>${a.ac}</td><td style="font-family:monospace">${a.wo}</td><td>${a.pred}</td><td>${a.sys}</td><td><strong style="color:${a.type==='critical'?'#dc2626':'#d97706'}">${a.prob}%</strong></td><td><span class="bc bc-${a.type==='critical'?'red':a.type==='warning'?'amber':'blue'}">${a.type.toUpperCase()}</span></td></tr>`).join('')}</tbody></table></div>
<div class="page"><div class="section-hdr"><h2>2. Approval Queue</h2></div><table><thead><tr><th>ID</th><th>Aircraft</th><th>Prediction</th><th>Probability</th><th>Cost</th><th>Downtime</th><th>Status</th><th>Reviewer</th></tr></thead><tbody>${approvals.map(a=>`<tr><td style="font-family:monospace"><strong>${a.id}</strong></td><td>${a.ac}</td><td>${a.pred}</td><td><strong style="color:${a.prob>=85?'#dc2626':'#d97706'}">${a.prob}%</strong></td><td>${a.cost}</td><td>${a.down}</td><td><span class="bc bc-${a.status==='approved'?'green':a.status==='rejected'?'red':'pending'}">${a.status.toUpperCase()}</span></td><td>${a.reviewer||'—'}</td></tr>`).join('')}</tbody></table></div>
<div class="page"><div class="section-hdr"><h2>3. Maintenance Pipeline</h2></div><table><thead><tr><th>Work Order</th><th>Aircraft</th><th>Task</th><th>Priority</th><th>Status</th><th>Progress</th></tr></thead><tbody>${pipeline.map(c=>`<tr><td style="font-family:monospace"><strong>${c.id}</strong></td><td>${c.ac}</td><td>${c.task}</td><td><span class="bc bc-${c.pri==='urgent'?'red':c.pri==='high'?'amber':'gray'}">${c.pri.toUpperCase()}</span></td><td>${c.st}</td><td>${c.prog}%</td></tr>`).join('')}</tbody></table></div>
<div class="page"><div class="section-hdr"><h2>4. Engineering Authorization</h2></div><table><thead><tr><th>ID</th><th>Work Order</th><th>Aircraft</th><th>OEM</th><th>Type</th><th>Engineer</th><th>Submitted</th><th>Status</th><th>Auth Code</th></tr></thead><tbody>${engAuthReqs.map(r=>`<tr><td style="font-family:monospace"><strong>${r.id}</strong></td><td style="font-family:monospace">${r.wo}</td><td>${r.ac} (${r.acType})</td><td><span class="bc bc-${r.team==='Boeing'?'blue':'purple'}">${r.team}</span></td><td>${r.type}</td><td>${r.engineer}</td><td>${r.submittedAt}</td><td><span class="bc bc-${r.status==='approved'?'green':r.status==='rejected'?'red':'pending'}">${r.status.toUpperCase()}</span></td><td style="font-family:monospace">${r.authCode||'—'}</td></tr>`).join('')}</tbody></table></div>
<div class="page" style="text-align:center;padding:32px;color:#718096;font-size:11px"><p style="font-size:17px;font-weight:700;color:#0d5ca8;margin-bottom:8px">iNxt — Predictive Maintenance Command Center</p><p>Report generated on ${now}</p><p style="margin-top:4px;color:#a0aec0">Confidential — For internal use only</p></div>
</body></html>`;
    const blob = new Blob([html], {type:'text/html;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `iNxt-Report-${new Date().toISOString().slice(0,10)}.html`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  // ── LOGIN ──
  if (!auth) return (
    <div className="h-full flex items-center justify-center" style={{background:'var(--bg)'}}>
      <div className="panel-white" style={{width:360,padding:32}}>
        <div className="text-center" style={{marginBottom:24}}>
          <div className="inline-flex items-center justify-center" style={{width:48,height:48,borderRadius:12,background:'var(--blue)',marginBottom:12}}><Plane style={{width:24,height:24,color:'white'}}/></div>
          <h1 style={{fontSize:18,fontWeight:700}}>iNxt</h1>
          <p style={{fontSize:12,color:'var(--text-3)'}}>Predictive Maintenance Command Center</p>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <div>
            <label className="form-label">Username</label>
            <input className="form-input" defaultValue="admin" />
          </div>
          <div>
            <label className="form-label">Password</label>
            <input className="form-input" type="password" defaultValue="••••••••" />
          </div>
          <button className="btn btn-primary" style={{width:'100%',padding:'10px 16px'}} onClick={()=>setAuth(true)}>Access Command Center</button>
        </div>
        <p style={{marginTop:16,textAlign:'center',fontSize:10,color:'var(--text-3)'}}>admin / southwest@123</p>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      {/* ── TOP HEADER ── */}
      <div className="top-header">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span style={{fontSize:16,fontWeight:700,color:'var(--blue)'}}>iNxt</span>
            <span style={{fontSize:11,color:'var(--text-3)',borderLeft:'1px solid var(--border)',paddingLeft:8}}>Predictive Maintenance</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {[{l:'Fleet',v:'789'},{l:'Active Alerts',v:'3'},{l:'Engineers',v:'23'}].map((s,i)=>(
            <div key={i} className="flex items-center gap-1.5" style={{fontSize:11}}>
              <span style={{color:'var(--text-3)'}}>{s.l}:</span>
              <span style={{fontWeight:700,fontFamily:'var(--font-mono)'}}>{s.v}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5" style={{padding:'2px 10px',borderRadius:12,background:'var(--green-bg)',border:'1px solid var(--green-border)'}}>
            <div style={{width:6,height:6,borderRadius:3,background:'var(--green)'}} className="pulse"/>
            <span style={{fontSize:10,fontWeight:600,color:'var(--green)'}}>All Systems Operational</span>
          </div>
          <button onClick={downloadReport} style={{display:'flex',alignItems:'center',gap:5,padding:'5px 12px',background:'var(--blue)',border:'none',borderRadius:5,cursor:'pointer',color:'white',fontSize:11,fontWeight:600}}>
            <Download style={{width:13,height:13}}/> Download Report
          </button>
          <button style={{position:'relative',padding:4,background:'none',border:'1px solid var(--border)',borderRadius:4,cursor:'pointer'}}>
            <Bell style={{width:16,height:16,color:'var(--text-3)'}}/>
            <span style={{position:'absolute',top:-4,right:-4,width:14,height:14,background:'var(--red)',borderRadius:7,fontSize:8,fontWeight:700,color:'white',display:'flex',alignItems:'center',justifyContent:'center'}}>2</span>
          </button>
          <div className="avatar" style={{background:'var(--blue)',width:32,height:32,fontSize:12}}>A</div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* ── LEFT SIDEBAR ── */}
        <div className="sidebar">
          {sidebarItems.map(item => {
            const I = item.icon;
            return (
              <button key={item.id} className={`sidebar-item ${tab===item.id?'active':''}`} onClick={()=>setTab(item.id)}>
                <I style={{width:20,height:20}}/>
                <span style={{lineHeight:'1.2',textAlign:'center',whiteSpace:'pre-line'}}>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── MAIN AREA ── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Breadcrumb */}
          <div className="breadcrumb">
            <span>Command Center</span>
            <ChevronRight style={{width:14,height:14,margin:'0 6px',color:'var(--text-3)'}}/>
            <span className="crumb-active">{tabLabels[tab]}</span>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto" style={{padding:16}}>

            {/* ═══ HOME / SOLUTION OVERVIEW ═══ */}
            {tab==='home' && (
              <div className="flex flex-col gap-4">
                {/* Hero Banner */}
                <div style={{background:'linear-gradient(135deg, #0d5ca8 0%, #1a73c7 40%, #4a90d9 100%)',borderRadius:8,padding:'28px 32px',color:'white',position:'relative',overflow:'hidden'}}>
                  <div style={{position:'absolute',top:-30,right:-20,width:200,height:200,borderRadius:'50%',background:'rgba(255,255,255,0.06)'}}/>
                  <div style={{position:'absolute',bottom:-40,right:80,width:140,height:140,borderRadius:'50%',background:'rgba(255,255,255,0.04)'}}/>
                  <div className="flex items-center gap-4" style={{position:'relative',zIndex:1}}>
                    <div style={{width:56,height:56,borderRadius:14,background:'rgba(255,255,255,0.15)',display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(8px)'}}><Plane style={{width:28,height:28,color:'white'}}/></div>
                    <div>
                      <h1 style={{fontSize:22,fontWeight:800,marginBottom:4,letterSpacing:'-0.3px'}}>iNxt — AI Predictive Maintenance</h1>
                      <p style={{fontSize:13,opacity:0.85,maxWidth:700}}>An end-to-end agentic AI platform that predicts failures before they happen, orchestrates multi-agent workflows, and keeps the fleet flying safely with minimal downtime.</p>
                    </div>
                  </div>
                </div>

                {/* KPI Strip */}
                <div className="grid grid-cols-6 gap-3">
                  {[{l:'Fleet Size',v:'789',ic:Plane,c:'var(--blue)'},{l:'Active Alerts',v:'3',ic:AlertTriangle,c:'var(--red)'},{l:'AI Agents',v:'6',ic:Cpu,c:'var(--purple)'},{l:'Avg Response',v:'< 15 min',ic:Clock,c:'var(--green)'},{l:'Cost Saved',v:'$2.4M / yr',ic:TrendingUp,c:'var(--cyan)'},{l:'Uptime',v:'99.7%',ic:Activity,c:'var(--green)'}].map((k,i)=>{
                    const I=k.ic;
                    return (
                      <div key={i} className="stat-card">
                        <div className="stat-icon" style={{background:k.c}}><I style={{width:16,height:16,color:'white'}}/></div>
                        <div><div className="stat-value">{k.v}</div><div className="stat-label">{k.l}</div></div>
                      </div>
                    );
                  })}
                </div>

                {/* Architecture Diagram */}
                <div className="panel">
                  <div className="panel-title flex items-center gap-2" style={{marginBottom:16}}><Layers style={{width:16,height:16,color:'var(--purple)'}}/> Solution Architecture — How It Works</div>
                  
                  {/* Row 1: Data Sources */}
                  <div style={{textAlign:'center',marginBottom:6}}>
                    <span style={{fontSize:9,fontWeight:700,textTransform:'uppercase',letterSpacing:1,color:'var(--text-3)'}}>Data Sources</span>
                  </div>
                  <div className="grid grid-cols-5 gap-2" style={{marginBottom:8}}>
                    {[{l:'IoT Sensors',d:'Vibration, Temp, Pressure',ic:Gauge,c:'var(--cyan)'},{l:'Flight Data',d:'Hours, Cycles, Routes',ic:Plane,c:'var(--blue)'},{l:'Maintenance Logs',d:'History & Repairs',ic:BookOpen,c:'var(--amber)'},{l:'Parts Inventory',d:'Stock & Supply Chain',ic:Package,c:'var(--green)'},{l:'FAA Regulations',d:'ADs & Compliance',ic:Shield,c:'var(--red)'}].map((s,i)=>{
                      const I=s.ic;
                      return (
                        <div key={i} style={{background:'var(--bg)',border:'1px solid var(--border)',borderRadius:6,padding:'10px 8px',textAlign:'center'}}>
                          <div style={{width:32,height:32,borderRadius:8,background:s.c,display:'inline-flex',alignItems:'center',justifyContent:'center',marginBottom:6}}><I style={{width:16,height:16,color:'white'}}/></div>
                          <div style={{fontSize:11,fontWeight:700}}>{s.l}</div>
                          <div style={{fontSize:9,color:'var(--text-3)'}}>{s.d}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Arrow down */}
                  <div style={{textAlign:'center',margin:'4px 0'}}>
                    <div style={{display:'inline-flex',flexDirection:'column',alignItems:'center'}}>
                      {[0,1,2].map(i=><div key={i} style={{width:2,height:6,background:'var(--blue)',marginBottom:2,borderRadius:1}}/>)}
                      <div style={{width:0,height:0,borderLeft:'6px solid transparent',borderRight:'6px solid transparent',borderTop:'8px solid var(--blue)'}}/>
                    </div>
                  </div>

                  {/* Row 2: AI Engine */}
                  <div style={{background:'linear-gradient(135deg, #0d5ca8, #1a73c7)',borderRadius:8,padding:16,margin:'6px 0',color:'white',textAlign:'center'}}>
                    <div className="flex items-center justify-center gap-2" style={{marginBottom:8}}>
                      <Cpu style={{width:20,height:20}}/>
                      <span style={{fontSize:15,fontWeight:800}}>AI Prediction Engine</span>
                    </div>
                    <p style={{fontSize:11,opacity:0.85,marginBottom:10}}>Machine learning models analyze real-time sensor data to predict component failures 24–72 hours in advance</p>
                    <div className="grid grid-cols-3 gap-2">
                      {[{l:'Anomaly Detection',v:'ML Models'},{l:'Failure Prediction',v:'87–94% Accuracy'},{l:'Risk Scoring',v:'Real-time'}].map((m,i)=>(
                        <div key={i} style={{background:'rgba(255,255,255,0.12)',borderRadius:5,padding:'6px 8px',backdropFilter:'blur(4px)'}}>
                          <div style={{fontSize:10,opacity:0.7}}>{m.l}</div>
                          <div style={{fontSize:12,fontWeight:700}}>{m.v}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Arrow down */}
                  <div style={{textAlign:'center',margin:'4px 0'}}>
                    <div style={{display:'inline-flex',flexDirection:'column',alignItems:'center'}}>
                      {[0,1,2].map(i=><div key={i} style={{width:2,height:6,background:'var(--blue)',marginBottom:2,borderRadius:1}}/>)}
                      <div style={{width:0,height:0,borderLeft:'6px solid transparent',borderRight:'6px solid transparent',borderTop:'8px solid var(--blue)'}}/>
                    </div>
                  </div>

                  {/* Row 3: Agentic Orchestrator */}
                  <div style={{textAlign:'center',marginBottom:6}}>
                    <span style={{fontSize:9,fontWeight:700,textTransform:'uppercase',letterSpacing:1,color:'var(--text-3)'}}>Multi-Agent Orchestration Layer</span>
                  </div>
                  <div className="grid grid-cols-6 gap-2" style={{marginBottom:8}}>
                    {[{l:'Maintenance',d:'Failure analysis & assign',ic:Wrench,c:'var(--red)'},{l:'Inventory',d:'Parts check & stock',ic:Package,c:'var(--green)'},{l:'Procurement',d:'Auto ETR & PO',ic:ShoppingCart,c:'var(--purple)'},{l:'Compliance',d:'FAA & airworthiness',ic:Shield,c:'#ec4899'},{l:'Route Optim.',d:'Delivery routing',ic:Route,c:'var(--amber)'},{l:'Shipping',d:'Track & deliver',ic:Ship,c:'var(--cyan)'}].map((ag,i)=>{
                      const I=ag.ic;
                      return (
                        <div key={i} style={{background:'var(--bg)',border:'1px solid var(--border)',borderRadius:6,padding:'8px 6px',textAlign:'center',position:'relative'}}>
                          <div style={{width:28,height:28,borderRadius:7,background:ag.c,display:'inline-flex',alignItems:'center',justifyContent:'center',marginBottom:4}}><I style={{width:14,height:14,color:'white'}}/></div>
                          <div style={{fontSize:10,fontWeight:700}}>{ag.l}</div>
                          <div style={{fontSize:8,color:'var(--text-3)'}}>{ag.d}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Arrow down */}
                  <div style={{textAlign:'center',margin:'4px 0'}}>
                    <div style={{display:'inline-flex',flexDirection:'column',alignItems:'center'}}>
                      {[0,1,2].map(i=><div key={i} style={{width:2,height:6,background:'var(--green)',marginBottom:2,borderRadius:1}}/>)}
                      <div style={{width:0,height:0,borderLeft:'6px solid transparent',borderRight:'6px solid transparent',borderTop:'8px solid var(--green)'}}/>
                    </div>
                  </div>

                  {/* Row 4: Human-in-Loop + Execution */}
                  <div className="grid grid-cols-2 gap-3">
                    <div style={{background:'var(--amber-bg)',border:'1px solid var(--amber-border)',borderRadius:6,padding:12,textAlign:'center'}}>
                      <div className="flex items-center justify-center gap-2" style={{marginBottom:4}}>
                        <ShieldCheck style={{width:16,height:16,color:'var(--amber)'}}/>
                        <span style={{fontSize:12,fontWeight:700,color:'var(--amber)'}}>Human-in-the-Loop</span>
                      </div>
                      <p style={{fontSize:10,color:'var(--text-2)'}}>Supervisor reviews AI recommendations, approves high-cost work orders, and provides final sign-off before execution begins.</p>
                    </div>
                    <div style={{background:'var(--green-bg)',border:'1px solid var(--green-border)',borderRadius:6,padding:12,textAlign:'center'}}>
                      <div className="flex items-center justify-center gap-2" style={{marginBottom:4}}>
                        <Settings style={{width:16,height:16,color:'var(--green)'}}/>
                        <span style={{fontSize:12,fontWeight:700,color:'var(--green)'}}>Maintenance Execution</span>
                      </div>
                      <p style={{fontSize:10,color:'var(--text-2)'}}>Engineers receive guided troubleshooting, real-time parts tracking, and step-by-step procedures. Work order completes with full audit trail.</p>
                    </div>
                  </div>
                </div>

                {/* What Each Module Does */}
                <div className="panel-white">
                  <div className="panel-title flex items-center gap-2" style={{marginBottom:12}}><Info style={{width:16,height:16,color:'var(--blue)'}}/> Platform Modules</div>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      {t:'Predictive Alerts',d:'Real-time AI monitors 789 aircraft sensors, detects anomalies and predicts failures 24–72 hours before they occur.',ic:AlertTriangle,c:'var(--red)',tab:'alerts'},
                      {t:'Human-in-Loop Approval',d:'Safety-critical decisions are routed to supervisors for review. AI provides recommendations — humans make the final call.',ic:ShieldCheck,c:'var(--amber)',tab:'approval'},
                      {t:'Workforce Management',d:'AI auto-assigns the best-qualified engineers based on certifications, availability, and proximity to the aircraft.',ic:Users,c:'var(--green)',tab:'workforce'},
                      {t:'Parts & Supply Chain',d:'Automated inventory checks, iNXT AI marketplace for out-of-stock parts, and real-time shipment tracking.',ic:Package,c:'var(--cyan)',tab:'parts'},
                      {t:'Agentic AI Workflow',d:'Six specialized AI agents work in parallel — coordinated by a central orchestrator — to handle the full maintenance cycle.',ic:Cpu,c:'var(--purple)',tab:'agentic-flow'},
                      {t:'Pipeline & Completion',d:'Kanban-style maintenance pipeline with sign-off checklists, compliance verification, and new work order creation.',ic:Kanban,c:'var(--blue)',tab:'pipeline'},
                    ].map((m,i)=>{
                      const I=m.ic;
                      return (
                        <button key={i} onClick={()=>setTab(m.tab)} style={{textAlign:'left',cursor:'pointer',background:'var(--bg)',border:'1px solid var(--border)',borderRadius:6,padding:14,transition:'border-color 0.2s'}} onMouseEnter={e=>(e.currentTarget.style.borderColor='var(--blue)')} onMouseLeave={e=>(e.currentTarget.style.borderColor='var(--border)')}>
                          <div className="flex items-center gap-2" style={{marginBottom:6}}>
                            <div style={{width:28,height:28,borderRadius:7,background:m.c,display:'flex',alignItems:'center',justifyContent:'center'}}><I style={{width:14,height:14,color:'white'}}/></div>
                            <span style={{fontSize:12,fontWeight:700}}>{m.t}</span>
                          </div>
                          <p style={{fontSize:11,color:'var(--text-2)',lineHeight:'1.5'}}>{m.d}</p>
                          <div className="flex items-center gap-1" style={{marginTop:8,fontSize:10,fontWeight:600,color:'var(--blue)'}}>
                            <span>Open Module</span><ArrowRight style={{width:12,height:12}}/>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* End-to-End Flow Description Box */}
                <div style={{background:'var(--bg-white)',border:'2px solid var(--blue)',borderRadius:8,padding:20,position:'relative'}}>
                  <div style={{position:'absolute',top:-10,left:20,background:'var(--blue)',color:'white',padding:'2px 12px',borderRadius:4,fontSize:10,fontWeight:700,letterSpacing:0.5}}>END-TO-END FLOW</div>
                  <div style={{fontSize:13,fontWeight:700,marginBottom:10,marginTop:4}}>How a Predictive Maintenance Cycle Works</div>
                  <div className="flex items-start gap-0">
                    {[
                      {n:'1',t:'Detect',d:'IoT sensors on aircraft stream real-time data. AI models detect anomaly patterns and raise a predictive alert.',c:'var(--red)'},
                      {n:'2',t:'Analyze',d:'The Maintenance Agent performs root cause analysis, identifies affected components, and estimates time-to-failure.',c:'var(--amber)'},
                      {n:'3',t:'Assign',d:'AI matches the best available engineers by certification, experience, and location. Workforce is auto-allocated.',c:'var(--green)'},
                      {n:'4',t:'Procure',d:'Inventory Agent checks stock. If parts are missing, Procurement Agent auto-generates ETRs and finds suppliers via iNXT.',c:'var(--purple)'},
                      {n:'5',t:'Approve',d:'Human supervisor reviews AI recommendation, cost estimate, and risk score. Approves or escalates the work order.',c:'var(--blue)'},
                      {n:'6',t:'Execute',d:'Engineer follows guided troubleshooting steps. Parts arrive tracked in real-time. Maintenance is completed with full sign-off.',c:'var(--cyan)'},
                      {n:'7',t:'Close',d:'Work order completes with compliance verification, documentation, and audit trail. Aircraft returns to service.',c:'var(--green)'},
                    ].map((step,i,arr)=>(
                      <div key={i} className="flex items-start" style={{flex:1}}>
                        <div style={{display:'flex',flexDirection:'column',alignItems:'center',flex:1}}>
                          <div style={{width:36,height:36,borderRadius:18,background:step.c,display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:14,fontWeight:800,marginBottom:6,boxShadow:`0 2px 8px ${step.c}40`}}>{step.n}</div>
                          <div style={{fontSize:11,fontWeight:700,marginBottom:3,textAlign:'center'}}>{step.t}</div>
                          <p style={{fontSize:9,color:'var(--text-3)',textAlign:'center',lineHeight:'1.4',padding:'0 4px'}}>{step.d}</p>
                        </div>
                        {i<arr.length-1 && <div style={{marginTop:16,flexShrink:0}}><ArrowRight style={{width:14,height:14,color:'var(--border)'}}/></div>}
                      </div>
                    ))}
                  </div>
                  <div style={{marginTop:14,padding:'10px 14px',background:'var(--blue-light)',border:'1px solid #bdd5f0',borderRadius:5}}>
                    <p style={{fontSize:11,color:'var(--text-2)',lineHeight:'1.6'}}>
                      <strong style={{color:'var(--blue)'}}>Summary:</strong> The platform continuously monitors iNxt's entire fleet of 789 aircraft using IoT sensor data. When an anomaly is detected, six specialized AI agents collaborate in parallel — analyzing the failure, checking parts, routing supplies, verifying FAA compliance — all orchestrated automatically. A human supervisor approves high-impact decisions, and field engineers receive step-by-step guided procedures. The result: <strong>4+ hours saved per work order</strong>, <strong>$2.4M annual cost reduction</strong>, and <strong>99.7% fleet uptime</strong>.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ═══ ALERTS ═══ */}
            {tab==='alerts' && (
              <div className="flex gap-4" style={{height:'100%'}}>
                {/* Left: alerts list + analysis */}
                <div className="flex-1 flex flex-col gap-3" style={{minWidth:0}}>
                  {/* Alert Cards */}
                  <div className="grid grid-cols-3 gap-3">
                    {alerts.map(a=>{
                      const s=selAlert===a.ac;
                      return (
                        <button key={a.ac} onClick={()=>setSelAlert(a.ac)} className={s?'panel-white':'panel'} style={{textAlign:'left',cursor:'pointer',border: s?'2px solid var(--blue)':'1px solid var(--border)',padding:14}}>
                          <div className="flex items-center justify-between" style={{marginBottom:6}}>
                            <div className="flex items-center gap-2">
                              <div style={{width:8,height:8,borderRadius:4,background:a.type==='critical'?'var(--red)':a.type==='warning'?'var(--amber)':'var(--blue)'}} className={a.type==='critical'?'pulse':''}/>
                              <Plane style={{width:13,height:13,color:'var(--blue)'}}/>
                              <span style={{fontSize:14,fontWeight:700,fontFamily:'var(--font-mono)'}}>{a.flight}</span>
                            </div>
                            <Tag t={a.type}>{a.type}</Tag>
                          </div>
                          <div className="flex items-center gap-2" style={{marginBottom:6}}>
                            <span style={{fontSize:10,color:'var(--text-3)',fontFamily:'var(--font-mono)',background:'var(--bg)',padding:'1px 6px',borderRadius:3,border:'1px solid var(--border-light)'}}>Aircraft: {a.ac}</span>
                            <span style={{fontSize:10,color:'var(--blue)',fontFamily:'var(--font-mono)',background:'var(--blue-light)',padding:'1px 6px',borderRadius:3,border:'1px solid #bdd5f0',fontWeight:600}}>{a.wo}</span>
                          </div>
                          <p style={{fontSize:12,fontWeight:600,marginBottom:6}}>{a.pred}</p>
                          <div className="flex items-center justify-between">
                            <span style={{fontSize:11,color:'var(--text-3)'}}>{a.sys}</span>
                            <div className="flex items-center gap-2">
                              <div className="progress-bar" style={{width:60}}><div style={{width:`${a.prob}%`,height:'100%',borderRadius:2,background:a.type==='critical'?'var(--red)':a.type==='warning'?'var(--amber)':'var(--blue)'}}/></div>
                              <span style={{fontSize:12,fontWeight:700,fontFamily:'var(--font-mono)'}}>{a.prob}%</span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Analysis Panel */}
                  <div className="panel" style={{flex:1,overflowY:'auto'}}>
                    <div className="panel-title flex items-center gap-2"><Activity style={{width:16,height:16,color:'var(--blue)'}}/> Issue Analysis — {curAlert.ac} ({curAlert.wo})</div>

                    {/* Problem */}
                    <div style={{background:curAlert.type==='critical'?'var(--red-bg)':curAlert.type==='warning'?'var(--amber-bg)':'var(--blue-light)',border:`1px solid ${curAlert.type==='critical'?'var(--red-border)':curAlert.type==='warning'?'var(--amber-border)':'#bdd5f0'}`,borderRadius:5,padding:10,marginBottom:10}} className="flex items-start gap-2">
                      <AlertTriangle style={{width:16,height:16,color:curAlert.type==='critical'?'var(--red)':curAlert.type==='warning'?'var(--amber)':'var(--blue)',flexShrink:0,marginTop:1}}/>
                      <div>
                        <div style={{fontSize:12,fontWeight:700,color:curAlert.type==='critical'?'var(--red)':curAlert.type==='warning'?'var(--amber)':'var(--blue)'}}>Problem Identified</div>
                        <p style={{fontSize:12,color:'var(--text-2)'}}>{curAlert.pred} — AI detected anomalous patterns in {curAlert.sys.toLowerCase()}.</p>
                      </div>
                    </div>

                    {/* Root Cause */}
                    <div style={{background:'var(--bg-white)',border:'1px solid var(--border)',borderRadius:5,padding:10,marginBottom:10}}>
                      <div style={{fontSize:12,fontWeight:700,color:'var(--purple)',marginBottom:8}} className="flex items-center gap-1"><Zap style={{width:14,height:14}}/> Root Cause Analysis</div>
                      <div className={`grid grid-cols-${curAlert.rootCause.length} gap-2`}>
                        {curAlert.rootCause.map(x=>(
                          <div key={x.n} style={{background:'var(--bg)',borderRadius:4,padding:8,border:'1px solid var(--border-light)'}}>
                            <span style={{fontSize:10,fontWeight:700,color:'var(--purple)',fontFamily:'var(--font-mono)'}}>{x.n}</span>
                            <div style={{fontSize:12,fontWeight:600}}>{x.l}</div>
                            <div style={{fontSize:11,color:'var(--text-3)'}}>{x.d}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sensor + Risk */}
                    <div className="grid grid-cols-2 gap-3" style={{marginBottom:10}}>
                      <div style={{background:'var(--bg-white)',border:'1px solid var(--border)',borderRadius:5,padding:10}}>
                        <div style={{fontSize:10,fontWeight:700,color:'var(--blue)',textTransform:'uppercase',letterSpacing:0.5,marginBottom:6}}>Sensor Readings</div>
                        {curAlert.sensors.map(s=>(
                          <div key={s.l} className="info-row"><span style={{color:'var(--text-3)'}}>{s.l}</span><span style={{fontWeight:600,fontFamily:'var(--font-mono)',color:s.c}}>{s.v}</span></div>
                        ))}
                      </div>
                      <div style={{background:'var(--bg-white)',border:'1px solid var(--border)',borderRadius:5,padding:10}}>
                        <div style={{fontSize:10,fontWeight:700,color:'var(--amber)',textTransform:'uppercase',letterSpacing:0.5,marginBottom:6}}>Risk Assessment</div>
                        {curAlert.risk.map(s=>(
                          <div key={s.l} className="info-row"><span style={{color:'var(--text-3)'}}>{s.l}</span><span style={{fontWeight:600,fontFamily:'var(--font-mono)',color:s.c}}>{s.v}</span></div>
                        ))}
                      </div>
                    </div>

                    {/* Resource Alignment */}
                    <div style={{background:'var(--bg-white)',border:'1px solid var(--border)',borderRadius:5,padding:10,marginBottom:10}}>
                      <div style={{fontSize:12,fontWeight:700,color:'var(--green)',marginBottom:8}} className="flex items-center gap-1"><Users style={{width:14,height:14}}/> Resource Alignment — {curAlert.wo}</div>
                      <div className="flex items-center gap-3" style={{marginBottom:8}}>
                        <div className="flex" style={{gap:4}}>{curAlert.engineers.map((eng,i)=>{
                          const init = eng.split(' ').map(w=>w[0]).join('');
                          const colors = ['var(--red)','var(--blue)','var(--green)','var(--purple)','var(--amber)','var(--cyan)'];
                          return <div key={i} className="avatar" style={{background:colors[i%colors.length],width:28,height:28,fontSize:10}}>{init}</div>;
                        })}</div>
                        <div style={{flex:1}}>
                          <div style={{fontSize:11,fontWeight:600}}>{curAlert.engineers.join(', ')}</div>
                          <div style={{fontSize:10,color:'var(--text-3)'}}>Assigned to {curAlert.sys}</div>
                        </div>
                      </div>
                      <div style={{fontSize:11,fontWeight:600,marginBottom:4}}>Troubleshooting Progress:</div>
                      {curAlert.troubleshoot.map(x=>(
                        <div key={x.s} className={`step ${x.st}`} style={{padding:'5px 8px',marginBottom:4}}>
                          <div className="step-num" style={{width:20,height:20,fontSize:10}}>{x.st==='done'?'✓':x.s}</div>
                          <span className="step-text" style={{flex:1,fontSize:11}}>{x.t}</span>
                          {x.st==='active'&&<Tag t="info">ACTIVE</Tag>}
                        </div>
                      ))}
                    </div>

                    {/* AI Rec */}
                    <div style={{background:'var(--blue-light)',border:'1px solid #bdd5f0',borderRadius:5,padding:10}}>
                      <div style={{fontSize:12,fontWeight:700,color:'var(--blue)',marginBottom:6}} className="flex items-center gap-1"><Sparkles style={{width:14,height:14}}/> AI Recommendation</div>
                      <p style={{fontSize:12,color:'var(--text-2)',marginBottom:8}}><strong style={{color:curAlert.type==='critical'?'var(--red)':'var(--amber)'}}>{curAlert.rec.urgency}:</strong> {curAlert.rec.text}</p>
                      <div className="grid grid-cols-3 gap-2">
                        {[{l:'PRIORITY',v:curAlert.rec.pri,c:curAlert.type==='critical'?'var(--red)':'var(--amber)'},{l:'EST. TIME',v:curAlert.rec.time,c:'var(--blue)'},{l:'EST. COST',v:curAlert.rec.cost,c:'var(--green)'}].map(s=>(
                          <div key={s.l} style={{background:'var(--bg-white)',border:'1px solid var(--border)',borderRadius:4,padding:8,textAlign:'center'}}>
                            <div style={{fontSize:9,color:'var(--text-3)',textTransform:'uppercase',letterSpacing:0.5}}>{s.l}</div>
                            <div style={{fontSize:14,fontWeight:700,fontFamily:'var(--font-mono)',color:s.c}}>{s.v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Result panel */}
                <div style={{width:300,flexShrink:0}} className="flex flex-col gap-3">
                  <div className="result-panel">
                    <div className="result-title">Prediction Confidence:</div>
                    {[{l:'AI Confidence',v:curAlert.confidence.ai},{l:'Data Quality',v:curAlert.confidence.data},{l:'Model Accuracy',v:curAlert.confidence.model}].map(m=>(
                      <div key={m.l} style={{marginBottom:10}}>
                        <div className="flex justify-between" style={{fontSize:11,marginBottom:3}}><span style={{color:'var(--text-3)'}}>{m.l}</span><span style={{fontWeight:700,fontFamily:'var(--font-mono)'}}>{m.v}%</span></div>
                        <div className="progress-bar"><div className="progress-fill" style={{width:`${m.v}%`}}/></div>
                      </div>
                    ))}
                  </div>
                  <div className="panel-white">
                    <div className="result-title">Aircraft Details:</div>
                    {[{l:'Aircraft ID',v:curAlert.ac},{l:'Work Order',v:curAlert.wo},{l:'Type',v:curAlert.aircraft.type},{l:'Flight Hours',v:curAlert.aircraft.hours},{l:'Cycles',v:curAlert.aircraft.cycles},{l:'Location',v:curAlert.aircraft.loc},{l:'Status',v:curAlert.aircraft.status}].map(x=>(
                      <div key={x.l} className="info-row"><span style={{color:'var(--text-3)'}}>{x.l}</span><span style={{fontWeight:600}}>{x.v}</span></div>
                    ))}
                  </div>
                  <div className="panel-white">
                    <div className="result-title">Similar Events:</div>
                    {curAlert.similar.map((e,i)=>(
                      <div key={i} className="info-row">
                        <span><strong>{e.ac}</strong> <span style={{color:'var(--text-3)'}}>{e.d}</span></span>
                        <Tag t="success">✓ {e.a}</Tag>
                      </div>
                    ))}
                  </div>

                  {/* Work Order List */}
                  <div className="panel-white">
                    <div className="result-title">All Work Orders:</div>
                    {alerts.map(a=>(
                      <button key={a.ac} onClick={()=>setSelAlert(a.ac)} style={{width:'100%',textAlign:'left',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--border-light)',background:'none',border:'none',borderBottomWidth:1,borderBottomStyle:'solid',borderBottomColor:'var(--border-light)',fontFamily:'inherit'}}>
                        <div className="flex items-center gap-2">
                          <div style={{width:6,height:6,borderRadius:3,background:a.type==='critical'?'var(--red)':a.type==='warning'?'var(--amber)':'var(--blue)'}}/>
                          <span style={{fontSize:11,fontWeight:selAlert===a.ac?700:500,color:selAlert===a.ac?'var(--blue)':'var(--text-1)'}}>{a.wo} · {a.ac}</span>
                        </div>
                        <Tag t={a.type}>{a.prob}%</Tag>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ═══ APPROVAL ═══ */}
            {tab==='approval' && (
              <div className="flex gap-4" style={{height:'100%'}}>
                <div style={{width:320,flexShrink:0}} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between" style={{marginBottom:4}}>
                    <div style={{fontSize:14,fontWeight:700}} className="flex items-center gap-2"><ShieldCheck style={{width:16,height:16,color:'var(--amber)'}}/> Approval Queue</div>
                    <Tag t="warning">{approvals.filter(r=>r.status==='pending').length} Pending</Tag>
                  </div>
                  {approvals.map(r=>{
                    const s=selAppr===r.id; const sc:Record<string,string>={pending:'warning',approved:'success',rejected:'critical',escalated:'info'};
                    return (
                      <button key={r.id} onClick={()=>setSelAppr(r.id)} className={s?'panel-white':'panel'} style={{textAlign:'left',cursor:'pointer',border:s?'2px solid var(--blue)':'1px solid var(--border)',padding:12}}>
                        <div className="flex items-center justify-between" style={{marginBottom:4}}>
                          <span style={{fontSize:12,fontWeight:700,fontFamily:'var(--font-mono)'}}>{r.id}</span>
                          <Tag t={sc[r.status]}>{r.status}</Tag>
                        </div>
                        <p style={{fontSize:12,color:'var(--text-2)',marginBottom:4}}>{r.pred}</p>
                        <div style={{fontSize:11,color:'var(--text-3)'}}>{r.ac} · {r.sys} · <strong>{r.prob}%</strong></div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex-1">{(()=>{
                  const r=approvals.find(x=>x.id===selAppr); if(!r) return null;
                  return (
                    <div className="panel" style={{height:'100%'}}>
                      <div className="flex items-center justify-between" style={{marginBottom:14}}>
                        <div>
                          <div style={{fontSize:16,fontWeight:700}}>{r.id} — {r.ac}</div>
                          <p style={{fontSize:12,color:'var(--text-3)'}}>{r.pred}</p>
                        </div>
                        <Tag t={r.type}>{r.type}</Tag>
                      </div>
                      <div className="grid grid-cols-4 gap-3" style={{marginBottom:14}}>
                        {[{l:'Probability',v:`${r.prob}%`,c:'var(--red)'},{l:'Est. Cost',v:r.cost,c:'var(--amber)'},{l:'Downtime',v:r.down,c:'var(--blue)'},{l:'System',v:r.sys,c:'var(--purple)'}].map(s=>(
                          <div key={s.l} style={{background:'var(--bg-white)',border:'1px solid var(--border)',borderRadius:5,padding:10}}>
                            <div style={{fontSize:9,color:'var(--text-3)',textTransform:'uppercase',letterSpacing:0.5}}>{s.l}</div>
                            <div style={{fontSize:14,fontWeight:700,fontFamily:'var(--font-mono)',color:s.c}}>{s.v}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{background:'var(--blue-light)',border:'1px solid #bdd5f0',borderRadius:5,padding:10,marginBottom:14}}>
                        <div style={{fontSize:11,fontWeight:700,color:'var(--blue)',marginBottom:4}} className="flex items-center gap-1"><Sparkles style={{width:12,height:12}}/> AI Recommendation</div>
                        <p style={{fontSize:12,color:'var(--text-2)'}}>{r.rec}</p>
                      </div>
                      {r.status==='pending' && (
                        <div>
                          <textarea className="form-textarea" value={apprNote} onChange={e=>setApprNote(e.target.value)} placeholder="Add review notes..." style={{height:56,resize:'none',marginBottom:10}}/>
                          <div className="flex gap-2">
                            <button className="btn btn-success" style={{flex:1}} onClick={()=>setApprovals(p=>p.map(x=>x.id===r.id?{...x,status:'approved',reviewer:'Admin',at:new Date().toLocaleString(),notes:apprNote}:x))}><ThumbsUp style={{width:14,height:14}}/> Approve</button>
                            <button className="btn btn-danger" style={{flex:1}} onClick={()=>setApprovals(p=>p.map(x=>x.id===r.id?{...x,status:'rejected',reviewer:'Admin',at:new Date().toLocaleString(),notes:apprNote}:x))}><ThumbsDown style={{width:14,height:14}}/> Reject</button>
                          </div>
                        </div>
                      )}
                      {r.status!=='pending'&&r.reviewer && (
                        <div style={{background:'var(--bg-white)',border:'1px solid var(--border)',borderRadius:5,padding:10}}>
                          <div style={{fontSize:12,color:'var(--text-3)'}}>Reviewed by <strong style={{color:'var(--text-1)'}}>{r.reviewer}</strong> at {r.at}</div>
                          {r.notes&&<p style={{fontSize:11,color:'var(--text-3)',marginTop:4}}>"{r.notes}"</p>}
                        </div>
                      )}
                    </div>
                  );
                })()}</div>
              </div>
            )}

            {/* ═══ WORKFORCE ═══ */}
            {tab==='workforce' && (()=>{
              const wfWO = workOrders.find(w=>w.id===selWfWO)||workOrders[0];
              const wfRows = [
                {wo:'WO-0847',ac:'WN-7843',t:'Hydraulic Pump Replacement',p:'urgent',e:['SM','JR','EC'],ec:['var(--red)','var(--blue)','var(--green)'],s:'Today 06-12',d:'6h',st:'In Progress'},
                {wo:'WO-0848',ac:'WN-4567',t:'Bleed Air Duct Repair',p:'urgent',e:['MT','LP'],ec:['var(--purple)','var(--amber)'],s:'Today 08-18',d:'10h',st:'Approved'},
                {wo:'WO-0849',ac:'WN-3421',t:'Fan Blade Inspection',p:'high',e:['DK','RA','CV'],ec:['var(--cyan)','var(--green)','var(--red)'],s:'Tomorrow 07-19',d:'12h',st:'Queued'},
                {wo:'WO-0850',ac:'WN-9014',t:'APU Overhaul',p:'medium',e:['TH','JR'],ec:['var(--amber)','var(--blue)'],s:'04/22 08:00',d:'8h',st:'Parts Pending'},
                ...created.map((o:any)=>({wo:o.id,ac:o.ac,t:o.task,p:o.pri,e:o.engs?.map((x:any)=>x.i)||[],ec:o.engs?.map(()=>'var(--blue)')||[],s:'TBD',d:`${o.hrs}h`,st:'New'})),
              ];
              return (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-5 gap-3">
                  {[{l:'Active Jobs',v:`${5+created.length}`,ic:Wrench,c:'var(--blue)'},{l:'Assigned',v:`${11+created.reduce((a:number,o:any)=>a+(o.engs?.length||0),0)}`,ic:Users,c:'var(--green)'},{l:'Available',v:`${Math.max(0,12-created.reduce((a:number,o:any)=>a+(o.engs?.length||0),0))}`,ic:CheckCircle2,c:'var(--cyan)'},{l:'On Shift',v:'23',ic:Clock,c:'var(--purple)'},{l:'Utilization',v:`${Math.min(99,78+created.length*3)}%`,ic:BarChart3,c:'var(--amber)'}].map((s,i)=>{
                    const I=s.ic;
                    return (
                      <div key={i} className="stat-card">
                        <div className="stat-icon" style={{background:s.c}}><I style={{width:18,height:18,color:'white'}}/></div>
                        <div><div className="stat-value">{s.v}</div><div className="stat-label">{s.l}</div></div>
                      </div>
                    );
                  })}
                </div>

                <div className="panel">
                  <div className="panel-title flex items-center gap-2"><Users style={{width:16,height:16,color:'var(--blue)'}}/> AI-Recommended Workforce Allocation</div>
                  <table className="data-table">
                    <thead><tr>{['Work Order','Aircraft','Task','Priority','Engineers','Schedule','Duration','Status'].map(h=><th key={h}>{h}</th>)}</tr></thead>
                    <tbody>{wfRows.map((r,i)=>(
                      <tr key={i} onClick={()=>setSelWfWO(r.wo)} style={{cursor:'pointer',background:selWfWO===r.wo?'var(--blue-light)':'transparent'}}>
                        <td className="mono" style={{fontWeight:selWfWO===r.wo?700:500,color:selWfWO===r.wo?'var(--blue)':'inherit'}}>{r.wo}</td><td style={{color:'var(--text-3)'}}>{r.ac}</td><td>{r.t}</td>
                        <td><Tag t={r.p}>{r.p}</Tag></td>
                        <td><div className="flex" style={{gap:2}}>{r.e.map((init:string,j:number)=><div key={j} className="avatar" style={{background:r.ec?.[j]||'var(--blue)',width:22,height:22,fontSize:8,border:'2px solid var(--bg-white)'}}>{init}</div>)}</div></td>
                        <td style={{fontFamily:'var(--font-mono)',fontSize:11,color:'var(--text-3)'}}>{r.s}</td>
                        <td style={{fontWeight:600,fontFamily:'var(--font-mono)'}}>{r.d}</td>
                        <td><Tag t={r.st==='In Progress'?'info':r.st==='Approved'?'success':r.st==='New'?'info':'medium'}>{r.st}</Tag></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="panel-white">
                    <div className="panel-title flex items-center gap-2"><User style={{width:16,height:16,color:'var(--green)'}}/> Lead Engineer — {wfWO.id}</div>
                    <div className="flex items-start gap-3" style={{marginBottom:12}}>
                      <div className="avatar" style={{background:wfWO.lead.color,width:40,height:40,fontSize:14}}>{wfWO.lead.i}</div>
                      <div>
                        <div style={{fontSize:14,fontWeight:700}}>{wfWO.lead.n}</div>
                        <div style={{fontSize:11,color:'var(--text-3)'}}>{wfWO.lead.role} · {wfWO.lead.exp}</div>
                        <div className="flex gap-1" style={{marginTop:4}}>
                          {wfWO.lead.certs.map(c=><span key={c} style={{fontSize:9,fontWeight:600,padding:'2px 6px',borderRadius:3,background:'var(--blue-light)',color:'var(--blue)',border:'1px solid #bdd5f0'}}>{c}</span>)}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2" style={{gap:'0 16px'}}>
                      {[{l:'Completed',v:wfWO.id==='WO-0851'?'892':'847'},{l:'Location',v:wfWO.loc},{l:'Status',v:'Assigned'},{l:'Available',v:'Now'}].map(f=>(
                        <div key={f.l} className="info-row"><span style={{color:'var(--text-3)'}}>{f.l}</span><span style={{fontWeight:600}}>{f.v}</span></div>
                      ))}
                    </div>
                  </div>
                  <div className="panel-white">
                    <div className="panel-title flex items-center gap-2"><BookOpen style={{width:16,height:16,color:'var(--amber)'}}/> Troubleshooting Guide</div>
                    {wfWO.steps.map(x=>(
                      <div key={x.s} className={`step ${x.st}`}>
                        <div className="step-num">{x.st==='done'?'✓':x.s}</div>
                        <span className="step-text" style={{flex:1}}>{x.t}</span>
                        {x.st==='active'&&<Tag t="info">ACTIVE</Tag>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              );
            })()}

            {/* ═══ PARTS ═══ */}
            {tab==='parts' && (()=>{
              const partsData: Record<string,{pn:string;d:string;cond:string;ok:boolean;q:number;loc?:string;eta?:string;cost:string}[]> = {
                'WO-0847':[{pn:'HYD-29-5847-A',d:'Main Hydraulic Pump Assembly',cond:'Damaged',ok:true,q:2,loc:'Dallas Warehouse - Bay 12',cost:'$18,500'},{pn:'HYD-29-5848-B',d:'Hydraulic Filter Cartridge',cond:'Replace',ok:true,q:8,loc:'Dallas Warehouse - Bay 12',cost:'$210'},{pn:'SL-29-1147',d:'O-Ring Seal Kit',cond:'Replace',ok:false,q:0,eta:'Apr 22, 2026',cost:'$185'}],
                'WO-0848':[{pn:'BA-52-3310',d:'Bleed Air Duct Section 4B',cond:'Replace',ok:true,q:1,loc:'Houston Warehouse - Bay 5',cost:'$12,300'},{pn:'BA-52-3311',d:'Duct Clamp Assembly',cond:'Replace',ok:true,q:4,loc:'Houston Warehouse - Bay 5',cost:'$680'},{pn:'GK-10-0482',d:'High-Temp Gasket Kit',cond:'Replace',ok:true,q:6,loc:'Houston Warehouse - Bay 3',cost:'$320'}],
                'WO-0849':[{pn:'ENG-52-8847',d:'Turbine Fan Blade Set (24)',cond:'Worn',ok:false,q:0,eta:'Apr 24, 2026',cost:'$145,000'},{pn:'ENG-52-8850',d:'Blade Retention Pin Kit',cond:'Replace',ok:true,q:2,loc:'Houston Warehouse - Bay 9',cost:'$2,400'},{pn:'ENG-52-8855',d:'Fan Case Seal Ring',cond:'Inspect',ok:true,q:3,loc:'Cincinnati Hub',cost:'$890'}],
                'WO-0850':[{pn:'APU-49-2100',d:'APU Turbine Bearing Set',cond:'Worn',ok:true,q:1,loc:'Dallas Warehouse - Bay 7',cost:'$8,200'},{pn:'APU-49-2105',d:'Combustion Liner',cond:'Cracked',ok:false,q:0,eta:'Apr 25, 2026',cost:'$22,500'},{pn:'APU-49-2110',d:'Fuel Nozzle Assembly',cond:'Replace',ok:true,q:2,loc:'Dallas Warehouse - Bay 7',cost:'$4,100'}],
                'WO-0851':[{pn:'LG-32-4421',d:'Brake Assembly (Set of 4)',cond:'Worn',ok:true,q:1,loc:'Phoenix Warehouse - Bay 2',cost:'$34,000'},{pn:'LG-32-4425',d:'Brake Wear Pins',cond:'Replace',ok:true,q:8,loc:'Phoenix Warehouse - Bay 2',cost:'$450'}],
              };
              const pWO = workOrders.find(w=>w.id===selPartsWO)||workOrders[0];
              const curParts = partsData[selPartsWO]||partsData['WO-0847'];
              const outOfStock = curParts.find(p=>!p.ok);
              return (
              <div className="flex flex-col gap-3">
                {/* WO Selector */}
                <div className="flex items-center gap-2" style={{marginBottom:2}}>
                  <span style={{fontSize:13,fontWeight:700}} className="flex items-center gap-2"><Package style={{width:16,height:16,color:'var(--amber)'}}/> Parts & Supply Chain</span>
                  <div className="flex gap-1" style={{marginLeft:'auto'}}>
                    {workOrders.map(w=>(
                      <button key={w.id} className={`btn ${selPartsWO===w.id?'btn-primary':'btn-outline'}`} style={{padding:'4px 10px',fontSize:11}} onClick={()=>setSelPartsWO(w.id)}>{w.id}</button>
                    ))}
                  </div>
                </div>
                <div style={{fontSize:12,color:'var(--text-3)',marginTop:-4,marginBottom:2}}>{pWO.task} · {pWO.ac} · {pWO.loc}</div>
                <div className="grid grid-cols-3 gap-3">
                  {curParts.map((p,i)=>(
                    <div key={i} className="panel-white" style={{border: !p.ok?'1px solid var(--red-border)':'1px solid var(--border)'}}>
                      <div className="flex items-center justify-between" style={{marginBottom:6}}>
                        <span style={{fontSize:12,fontWeight:700,fontFamily:'var(--font-mono)'}}>{p.pn}</span>
                        <Tag t={p.ok?'success':'critical'}>{p.ok?'IN STOCK':'OUT OF STOCK'}</Tag>
                      </div>
                      <p style={{fontSize:12,color:'var(--text-2)',marginBottom:8}}>{p.d}</p>
                      {[{l:'Condition',v:p.cond,c:'var(--amber)'},{l:'Qty',v:String(p.q)},{l:'Cost',v:p.cost,c:'var(--amber)'},...(p.loc?[{l:'Location',v:p.loc}]:[]),...(p.eta?[{l:'ETA',v:p.eta,c:'var(--blue)'}]:[])].map(x=>(
                        <div key={x.l} className="info-row"><span style={{color:'var(--text-3)'}}>{x.l}</span><span style={{fontWeight:600,color:x.c||'var(--text-1)'}}>{x.v}</span></div>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="panel">
                  <div className="flex items-center gap-3" style={{marginBottom:12}}>
                    <div style={{width:28,height:28,borderRadius:6,background:'var(--cyan)',display:'flex',alignItems:'center',justifyContent:'center'}}><Globe style={{width:16,height:16,color:'white'}}/></div>
                    <div><div style={{fontSize:13,fontWeight:700}}>iNXT — AI Parts Marketplace</div><div style={{fontSize:11,color:'var(--text-3)'}}>{outOfStock?`Searching for out-of-stock: ${outOfStock.pn}`:'All parts in stock'}</div></div>
                    {skySearching&&<RefreshCw style={{width:16,height:16,color:'var(--cyan)',marginLeft:'auto'}} className="animate-spin"/>}
                  </div>
                  {skyDone&&skyResults.map(r=>(
                    <div key={r.id} className="flex items-center justify-between" style={{padding:10,borderRadius:5,border:`1px solid ${skyProcured===r.id?'var(--green-border)':'var(--border)'}`,background:skyProcured===r.id?'var(--green-bg)':'var(--bg-white)',marginBottom:8}}>
                      <div className="flex items-center gap-4">
                        <div style={{textAlign:'center',width:50}}><div style={{fontSize:15,fontWeight:700,color:'var(--green)',fontFamily:'var(--font-mono)'}}>{r.price}</div><div style={{fontSize:10,color:'var(--text-3)',textDecoration:'line-through'}}>{r.orig}</div></div>
                        <div><div style={{fontSize:12,fontWeight:600}}>{r.d}</div><div style={{fontSize:11,color:'var(--text-3)'}}>{r.seller} · {r.loc} · {r.del}</div></div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Tag t="success">-{r.save}</Tag>
                        {r.vfy&&<span style={{fontSize:10,fontWeight:600,color:'var(--blue)'}}>✓ Verified</span>}
                        {skyProcured===r.id?<span style={{fontSize:11,fontWeight:700,color:'var(--green)'}}>✓ Procured</span>
                         :skyConfirm===r.id?<div className="flex gap-1"><button className="btn btn-success" style={{padding:'4px 12px',fontSize:11}} onClick={()=>{setSkyProcured(r.id);setSkyConfirm(null)}}>Confirm</button><button className="btn btn-outline" style={{padding:'4px 12px',fontSize:11}} onClick={()=>setSkyConfirm(null)}>Cancel</button></div>
                         :<button className="btn btn-primary" style={{padding:'4px 12px',fontSize:11}} onClick={()=>setSkyConfirm(r.id)}>Procure</button>}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="panel-white">
                  <div className="panel-title flex items-center gap-2"><TruckIcon style={{width:16,height:16,color:'var(--blue)'}}/> Shipment Tracking — {selPartsWO}</div>
                  {(selPartsWO==='WO-0847'?[{id:'SHP-0847',part:'O-Ring Seal Kit',from:'Houston',to:'Dallas',st:'In Transit',p:shipProg}]:selPartsWO==='WO-0849'?[{id:'SHP-0849',part:'Fan Blade Set (24)',from:'Cincinnati',to:'Houston',st:'Picked Up',p:15}]:selPartsWO==='WO-0850'?[{id:'SHP-0850',part:'Combustion Liner',from:'Phoenix',to:'Dallas',st:'Processing',p:8}]:[{id:`SHP-${selPartsWO.slice(-4)}`,part:outOfStock?.d||'N/A',from:'Warehouse',to:pWO.loc.split(' ')[0],st:'Ready',p:100}]).map(s=>(
                    <div key={s.id} style={{background:'var(--bg)',borderRadius:5,padding:10,border:'1px solid var(--border-light)',marginBottom:8}}>
                      <div className="flex items-center justify-between" style={{marginBottom:4}}>
                        <div><span style={{fontSize:12,fontWeight:700,fontFamily:'var(--font-mono)'}}>{s.id}</span><span style={{fontSize:11,color:'var(--text-3)',marginLeft:8}}>{s.part}</span></div>
                        <Tag t="info">{s.st}</Tag>
                      </div>
                      <div style={{fontSize:11,color:'var(--text-3)',marginBottom:6}} className="flex items-center gap-1"><MapPin style={{width:12,height:12}}/> {s.from} → {s.to}</div>
                      <div className="progress-bar"><div className="progress-fill" style={{width:`${Math.min(100,s.p)}%`}}/></div>
                      <div style={{textAlign:'right',fontSize:10,color:'var(--text-3)',marginTop:2,fontFamily:'var(--font-mono)'}}>{Math.round(Math.min(100,s.p))}%</div>
                    </div>
                  ))}
                </div>
              </div>
              );
            })()}

            {/* ═══ WORKFLOW ═══ */}
            {tab==='overview' && (()=>{
              const ovWO = workOrders.find(w=>w.id===selOvWO)||workOrders[0];
              const ovDone = ovWO.steps.filter(s=>s.st==='done').length;
              const ovProg = ovWO.prog>=100?100:Math.round((ovDone/ovWO.steps.length)*100);
              return (
              <div className="flex flex-col gap-3">
                {/* WO Selector */}
                <div className="flex items-center gap-2" style={{marginBottom:2}}>
                  <span style={{fontSize:13,fontWeight:700}} className="flex items-center gap-2"><Activity style={{width:16,height:16,color:'var(--blue)'}}/> Workflow Overview</span>
                  <div className="flex gap-1" style={{marginLeft:'auto'}}>
                    {workOrders.map(w=>(
                      <button key={w.id} className={`btn ${selOvWO===w.id?'btn-primary':'btn-outline'}`} style={{padding:'4px 10px',fontSize:11}} onClick={()=>setSelOvWO(w.id)}>{w.id}</button>
                    ))}
                  </div>
                </div>
                <div className="panel-white">
                  <div className="flex items-center justify-between" style={{marginBottom:8}}>
                    <div><div style={{fontSize:14,fontWeight:700}}>{ovWO.id} · {ovWO.task}</div><div style={{fontSize:12,color:'var(--text-3)'}}>{ovWO.ac} · {ovWO.loc}</div></div>
                    <div className="flex items-center gap-6">
                      <div style={{textAlign:'right'}}><div style={{fontSize:9,color:'var(--text-3)',textTransform:'uppercase'}}>Elapsed</div><div style={{fontSize:18,fontWeight:700,fontFamily:'var(--font-mono)'}}>{fmt(elapsed)}</div></div>
                      <div style={{textAlign:'right'}}><div style={{fontSize:9,color:'var(--text-3)',textTransform:'uppercase'}}>Progress</div><div style={{fontSize:18,fontWeight:700,fontFamily:'var(--font-mono)',color:'var(--blue)'}}>{ovProg}%</div></div>
                    </div>
                  </div>
                  <div className="progress-bar"><div className="progress-fill" style={{width:`${ovProg}%`}}/></div>
                </div>

                <div className="panel">
                  <div className="panel-title flex items-center gap-2"><Layers style={{width:16,height:16,color:'var(--purple)'}}/> Workflow Pipeline</div>
                  <div className="flex items-start gap-2">
                    {[{t:'Alert',i:AlertTriangle},{t:'Assignment',i:Users},{t:'Diagnosis',i:FileSearch},{t:'Parts',i:Wrench},{t:'Procurement',i:ShoppingCart},{t:'Delivery',i:Ship},{t:'Maintenance',i:Settings}].map((s,i)=>{
                      const st = pIdx>i?'done':pIdx===i?'cur':'wait'; const I=s.i;
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center">
                          <div style={{width:36,height:36,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:4,background:st==='done'?'var(--green)':st==='cur'?'var(--blue)':'var(--border-light)',border:st==='wait'?'1px solid var(--border)':'none'}}>
                            {st==='done'?<CheckCircle2 style={{width:18,height:18,color:'white'}}/>:<I style={{width:18,height:18,color:st==='cur'?'white':'var(--text-3)'}}/>}
                          </div>
                          <span style={{fontSize:10,fontWeight:500,textAlign:'center',color:st==='done'?'var(--green)':st==='cur'?'var(--blue)':'var(--text-3)'}}>{s.t}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-title flex items-center gap-2"><Cpu style={{width:16,height:16,color:'var(--cyan)'}}/> AI Agent Network</div>
                  <div className="grid grid-cols-3 gap-2">
                    {[{n:'Maintenance',k:'maintenance',i:Wrench,ts:['Failure Analysis','Engineer Assignment','Guidelines']},{n:'Inventory',k:'inventory',i:Package,ts:['Parts Check','Stock Levels','Procurement']},{n:'Route Optim.',k:'route',i:Route,ts:['Delivery Routes','Time Optimization']},{n:'Procurement',k:'procurement',i:ShoppingCart,ts:['ETR Creation','PO Processing']},{n:'Compliance',k:'compliance',i:Shield,ts:['FAA Check','Airworthiness','Docs']},{n:'Shipping',k:'shipping',i:Ship,ts:['Track Shipment','Delivery Status']}].map(ag=>{
                      const st=agents[ag.k]; const I=ag.i;
                      const sc={idle:{bg:'var(--bg-white)',bdr:'var(--border)',lc:'var(--text-3)',lb:'Idle'},processing:{bg:'var(--blue-light)',bdr:'#bdd5f0',lc:'var(--blue)',lb:'Processing'},completed:{bg:'var(--green-bg)',bdr:'var(--green-border)',lc:'var(--green)',lb:'Completed'}}[st];
                      return (
                        <div key={ag.k} style={{padding:10,borderRadius:5,background:sc.bg,border:`1px solid ${sc.bdr}`}}>
                          <div className="flex items-center justify-between" style={{marginBottom:6}}>
                            <div className="flex items-center gap-1.5"><I style={{width:14,height:14,color:sc.lc}}/><span style={{fontSize:11,fontWeight:700}}>{ag.n}</span></div>
                            <div className="flex items-center gap-1"><div style={{width:6,height:6,borderRadius:3,background:sc.lc}} className={st==='processing'?'pulse':''}/><span style={{fontSize:9,fontWeight:600,color:sc.lc}}>{sc.lb}</span></div>
                          </div>
                          {ag.ts.map((t,j)=><div key={j} style={{fontSize:11,color:'var(--text-3)'}} className="flex items-center gap-1">{st==='completed'?<CheckCircle2 style={{width:11,height:11,color:'var(--green)'}}/>:<CircleDot style={{width:11,height:11}}/>}{t}</div>)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              );
            })()}

            {/* ═══ WORKER VIEW ═══ */}
            {tab==='worker-view' && (()=>{
              const wo = workOrders.find(w=>w.id===selWorkerWO)||workOrders[0];
              const doneSteps = wo.steps.filter(s=>s.st==='done').length;
              const activeStep = wo.steps.find(s=>s.st==='active');
              const stepProg = Math.round((doneSteps/wo.steps.length)*100);
              return (
              <div className="flex gap-4">
                {/* Left: WO List */}
                <div style={{width:260,flexShrink:0}} className="flex flex-col gap-2">
                  <div style={{fontSize:14,fontWeight:700,marginBottom:2}} className="flex items-center gap-2"><Kanban style={{width:16,height:16,color:'var(--blue)'}}/> Work Orders</div>
                  {workOrders.map(w=>{
                    const sel = selWorkerWO===w.id;
                    const stLabel = w.prog>=100?'Completed':w.steps.some(s=>s.st==='active')?'In Progress':'Queued';
                    const stTag = w.prog>=100?'success':w.steps.some(s=>s.st==='active')?'info':'medium';
                    return (
                      <button key={w.id} onClick={()=>setSelWorkerWO(w.id)} className={sel?'panel-white':'panel'} style={{textAlign:'left',cursor:'pointer',border:sel?'2px solid var(--blue)':'1px solid var(--border)',padding:10}}>
                        <div className="flex items-center justify-between" style={{marginBottom:3}}>
                          <span style={{fontSize:12,fontWeight:700,fontFamily:'var(--font-mono)',color:sel?'var(--blue)':'var(--text-1)'}}>{w.id}</span>
                          <Tag t={w.pri}>{w.pri}</Tag>
                        </div>
                        <div style={{fontSize:11,fontWeight:600,marginBottom:2}}>{w.task}</div>
                        <div className="flex items-center justify-between">
                          <span style={{fontSize:10,color:'var(--text-3)'}}>{w.ac} · {w.sys}</span>
                          <Tag t={stTag}>{stLabel}</Tag>
                        </div>
                        <div className="progress-bar" style={{marginTop:4}}><div className="progress-fill" style={{width:`${w.prog>=100?100:stepProg}%`}}/></div>
                      </button>
                    );
                  })}
                </div>

                {/* Right: WO Detail */}
                <div className="flex-1 flex flex-col gap-3">
                  {/* Lead Engineer */}
                  <div className="panel">
                    <div className="flex items-center gap-4" style={{marginBottom:0}}>
                      <div className="avatar" style={{background:wo.lead.color,width:44,height:44,fontSize:16}}>{wo.lead.i}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:16,fontWeight:700}}>{wo.lead.n}</div>
                        <div style={{fontSize:12,color:'var(--text-3)'}}>{wo.lead.role} · {wo.loc}</div>
                        <div className="flex gap-1" style={{marginTop:4}}>
                          {wo.lead.certs.map(c=><span key={c} style={{fontSize:9,fontWeight:600,padding:'2px 6px',borderRadius:3,background:'var(--blue-light)',color:'var(--blue)',border:'1px solid #bdd5f0'}}>{c}</span>)}
                        </div>
                      </div>
                      <div style={{textAlign:'right'}}>
                        <div style={{fontSize:9,color:'var(--text-3)',textTransform:'uppercase'}}>Current Assignment</div>
                        <div style={{fontSize:18,fontWeight:700,fontFamily:'var(--font-mono)',color:'var(--blue)'}}>{wo.id}</div>
                      </div>
                    </div>
                  </div>

                  {/* Team + Parts */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="panel-white">
                      <div style={{fontSize:12,fontWeight:700,marginBottom:8}} className="flex items-center gap-1.5"><Users style={{width:14,height:14,color:'var(--green)'}}/> Assigned Team ({1+wo.team.length})</div>
                      <div className="flex items-center gap-2" style={{marginBottom:6,padding:'6px 0',borderBottom:'1px solid var(--border-light)'}}>
                        <div className="avatar" style={{background:wo.lead.color,width:28,height:28,fontSize:10}}>{wo.lead.i}</div>
                        <div><div style={{fontSize:11,fontWeight:600}}>{wo.lead.n} <span style={{fontSize:9,color:'var(--blue)',fontWeight:700}}>LEAD</span></div><div style={{fontSize:10,color:'var(--text-3)'}}>{wo.lead.role} · {wo.lead.exp}</div></div>
                      </div>
                      {wo.team.map((m,i)=>(
                        <div key={i} className="flex items-center gap-2" style={{padding:'6px 0',borderBottom:'1px solid var(--border-light)'}}>
                          <div className="avatar" style={{background:m.color,width:28,height:28,fontSize:10}}>{m.i}</div>
                          <div><div style={{fontSize:11,fontWeight:600}}>{m.n}</div><div style={{fontSize:10,color:'var(--text-3)'}}>{m.role}</div></div>
                        </div>
                      ))}
                    </div>
                    <div className="panel-white">
                      <div style={{fontSize:12,fontWeight:700,marginBottom:8}} className="flex items-center gap-1.5"><Package style={{width:14,height:14,color:'var(--amber)'}}/> Required Parts ({wo.parts.length})</div>
                      {wo.parts.map((p,i)=>(
                        <div key={i} className="flex items-center justify-between" style={{padding:'6px 0',borderBottom:'1px solid var(--border-light)'}}>
                          <div><div style={{fontSize:11,fontWeight:600,fontFamily:'var(--font-mono)'}}>{p.pn}</div><div style={{fontSize:10,color:'var(--text-3)'}}>{p.d}</div></div>
                          <Tag t={p.ok?'success':'critical'}>{p.ok?'IN STOCK':'OUT OF STOCK'}</Tag>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Active Task Banner */}
                  <div style={{background:'var(--blue-light)',border:'1px solid #bdd5f0',borderRadius:5,padding:12}}>
                    <div className="flex items-center justify-between" style={{marginBottom:6}}>
                      <div style={{fontSize:13,fontWeight:700,color:'var(--blue)'}}>Active: {wo.task}</div>
                      <Tag t={wo.pri}>{wo.pri.toUpperCase()}</Tag>
                    </div>
                    <p style={{fontSize:11,color:'var(--text-3)',marginBottom:6}}>Aircraft {wo.ac} · {wo.sys} · Step {activeStep?activeStep.s:doneSteps} of {wo.steps.length}</p>
                    <div className="progress-bar"><div className="progress-fill" style={{width:`${stepProg}%`}}/></div>
                    <div className="flex justify-between" style={{marginTop:3}}>
                      <span style={{fontSize:10,color:'var(--text-3)'}}>{doneSteps} of {wo.steps.length} steps complete</span>
                      <span style={{fontSize:10,fontWeight:700,fontFamily:'var(--font-mono)',color:'var(--blue)'}}>{stepProg}%</span>
                    </div>
                  </div>

                  {/* Steps */}
                  <div className="panel">
                    <div style={{fontSize:12,fontWeight:700,marginBottom:8}} className="flex items-center gap-1.5"><BookOpen style={{width:14,height:14,color:'var(--purple)'}}/> Troubleshooting Steps</div>
                    {wo.steps.map(x=>(
                      <div key={x.s} className={`step ${x.st}`}>
                        <div className="step-num">{x.st==='done'?'✓':x.s}</div>
                        <span className="step-text" style={{flex:1}}>{x.t}</span>
                        {x.tm&&<span style={{fontSize:10,color:'var(--text-3)'}}>{x.tm}</span>}
                        {x.st==='active'&&<Tag t="info">ACTIVE</Tag>}
                      </div>
                    ))}
                  </div>

                  {/* WO Info footer */}
                  <div className="grid grid-cols-4 gap-2">
                    {[{l:'Aircraft',v:wo.ac,c:'var(--blue)'},{l:'System',v:wo.sys,c:'var(--purple)'},{l:'Location',v:wo.loc,c:'var(--text-1)'},{l:'Priority',v:wo.pri.toUpperCase(),c:wo.pri==='urgent'?'var(--red)':wo.pri==='high'?'var(--amber)':'var(--blue)'}].map(s=>(
                      <div key={s.l} style={{background:'var(--bg-white)',border:'1px solid var(--border)',borderRadius:5,padding:8,textAlign:'center'}}>
                        <div style={{fontSize:9,color:'var(--text-3)',textTransform:'uppercase',letterSpacing:0.5}}>{s.l}</div>
                        <div style={{fontSize:12,fontWeight:700,fontFamily:'var(--font-mono)',color:s.c}}>{s.v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              );
            })()}

            {/* ═══ AGENTIC FLOW ═══ */}
            {tab==='agentic-flow' && (
              <div className="flex flex-col gap-3">
                {/* Parallel Workflows */}
                <div className="panel">
                  <div className="panel-title flex items-center gap-2"><Activity style={{width:16,height:16,color:'var(--blue)'}}/> Parallel Workflows — All Active Jobs <span style={{marginLeft:'auto'}}><Tag t="info">{4+created.length} Active</Tag></span></div>
                  {[
                    {wo:'WO-0847',ac:'WN-7843',task:'Hydraulic Pump Replacement',pri:'urgent',ph:phase,prog:wfProg,el:fmt(elapsed),eta:'12:00 PM'},
                    {wo:'WO-0848',ac:'WN-4567',task:'Bleed Air Duct Repair',pri:'urgent',ph:'parts' as WorkflowPhase,prog:28,el:'01:12:45',eta:'6:00 PM'},
                    {wo:'WO-0849',ac:'WN-3421',task:'Fan Blade Inspection',pri:'high',ph:'alert' as WorkflowPhase,prog:5,el:'00:08:30',eta:'Tomorrow 7:00 PM'},
                    {wo:'WO-0850',ac:'WN-9014',task:'APU Overhaul',pri:'medium',ph:'procurement' as WorkflowPhase,prog:42,el:'02:38:10',eta:'Apr 18, 2:00 PM'},
                    ...created.map((o:any)=>({wo:o.id,ac:o.ac,task:o.task,pri:o.pri,ph:'alert' as WorkflowPhase,prog:2,el:'00:00:00',eta:'Pending'})),
                  ].map((job,idx)=>{
                    const jobPhases = phases;
                    const jobIdx = jobPhases.indexOf(job.ph);
                    return (
                      <div key={idx} className="panel-white" style={{padding:12,marginBottom:8}}>
                        <div className="flex items-center justify-between" style={{marginBottom:6}}>
                          <div className="flex items-center gap-3">
                            <span style={{fontSize:12,fontWeight:700,fontFamily:'var(--font-mono)',color:'var(--blue)'}}>{job.wo}</span>
                            <span style={{fontSize:12,fontWeight:600}}>{job.ac}</span>
                            <span style={{fontSize:11,color:'var(--text-3)'}}>{job.task}</span>
                            <Tag t={job.pri}>{job.pri}</Tag>
                          </div>
                          <div className="flex items-center gap-4" style={{fontSize:11}}>
                            <span style={{color:'var(--text-3)'}}>Elapsed: <strong>{job.el}</strong></span>
                            <span style={{color:'var(--text-3)'}}>ETA: <strong>{job.eta}</strong></span>
                            <Tag t="info">{job.ph}</Tag>
                          </div>
                        </div>
                        {/* Phase mini-pipeline */}
                        <div className="flex items-center gap-1" style={{marginBottom:4}}>
                          {jobPhases.map((ph,i)=>(
                            <div key={ph} style={{flex:1,height:6,borderRadius:3,background:i<jobIdx?'var(--green)':i===jobIdx?'var(--blue)':'var(--border)',transition:'all 0.3s'}} className={i===jobIdx?'pulse':''}/>
                          ))}
                        </div>
                        <div className="progress-bar"><div className="progress-fill" style={{width:`${job.prog}%`}}/></div>
                        <div className="flex justify-between" style={{fontSize:10,color:'var(--text-3)',marginTop:2}}>
                          <span>Progress: {Math.round(job.prog)}%</span>
                          <span>{job.prog>=100?'Completed':job.ph==='alert'?'Starting...':'In Progress'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Primary Workflow Detail */}
                <div style={{background:'var(--blue-light)',border:'2px solid #bdd5f0',borderRadius:6,padding:16}}>
                  <div className="flex items-center justify-between" style={{marginBottom:10}}>
                    <div><div style={{fontSize:14,fontWeight:700}}>Primary Workflow — WO-0847 / WN-7843</div><div style={{fontSize:11,color:'var(--text-3)'}}>Hydraulic Pump Replacement · Dallas Love Field</div></div>
                    <div className="flex items-center gap-6">
                      <div style={{textAlign:'right'}}><div style={{fontSize:9,color:'var(--text-3)',textTransform:'uppercase'}}>Elapsed</div><div style={{fontSize:18,fontWeight:700,fontFamily:'var(--font-mono)',color:'var(--blue)'}}>{fmt(elapsed)}</div></div>
                      <div style={{textAlign:'right'}}><div style={{fontSize:9,color:'var(--text-3)',textTransform:'uppercase'}}>Completion</div><div style={{fontSize:18,fontWeight:700,fontFamily:'var(--font-mono)',color:'var(--green)'}}>{Math.round(wfProg)}%</div></div>
                    </div>
                  </div>
                  <div style={{background:'var(--bg-white)',borderRadius:4,height:12,overflow:'hidden',marginBottom:8}}>
                    <div style={{height:'100%',borderRadius:4,background:'linear-gradient(90deg, var(--blue), var(--purple))',width:`${wfProg}%`,transition:'width 0.5s'}}/>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[{l:'Phase',v:phase.charAt(0).toUpperCase()+phase.slice(1),c:'var(--blue)'},{l:'Completed',v:`${pIdx}/7`,c:'var(--green)'},{l:'Remaining',v:'10h 20m',c:'var(--amber)'},{l:'Priority',v:'URGENT',c:'var(--red)'}].map(s=>(
                      <div key={s.l} style={{background:'var(--bg-white)',borderRadius:4,padding:8,textAlign:'center',border:'1px solid var(--border)'}}>
                        <div style={{fontSize:9,color:'var(--text-3)',textTransform:'uppercase'}}>{s.l}</div>
                        <div style={{fontSize:13,fontWeight:700,fontFamily:'var(--font-mono)',color:s.c}}>{s.v}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Workflow Timeline */}
                <div className="panel">
                  <div className="panel-title flex items-center gap-2"><Clock style={{width:16,height:16,color:'var(--purple)'}}/> Workflow Timeline</div>
                  {[{t:'Alert Detection',d:'15m',w:'5m',i:AlertTriangle},{t:'Engineer Assignment',d:'30m',w:'10m',i:Users},{t:'Diagnosis & Analysis',d:'1h',w:'5m',i:FileSearch},{t:'Parts Identification',d:'45m',w:'10m',i:Wrench},{t:'Procurement & ETR',d:'2h',w:'15m',i:ShoppingCart},{t:'Shipping & Delivery',d:'4h',w:'10m',i:Ship},{t:'Maintenance Execution',d:'6h',w:'0m',i:Settings}].map((stage,i)=>{
                    const st = pIdx>i?'done':pIdx===i?'active':'wait'; const I=stage.i;
                    return (
                      <div key={i} className="flex items-center gap-3" style={{marginBottom:8}}>
                        <div style={{width:130,display:'flex',alignItems:'center',gap:8}}>
                          <div style={{width:28,height:28,borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center',background:st==='done'?'var(--green)':st==='active'?'var(--blue)':'var(--border-light)',border:st==='wait'?'1px solid var(--border)':'none',flexShrink:0}}>
                            {st==='done'?<CheckCircle2 style={{width:14,height:14,color:'white'}}/>:<I style={{width:14,height:14,color:st==='active'?'white':'var(--text-3)'}}/>}
                          </div>
                          <span style={{fontSize:11,fontWeight:600,color:st==='done'?'var(--green)':st==='active'?'var(--blue)':'var(--text-3)'}}>{stage.t}</span>
                        </div>
                        <div style={{flex:1,display:'flex',gap:8}}>
                          <div style={{flex:1,background:st==='done'?'var(--green-bg)':st==='active'?'var(--blue-light)':'var(--bg)',border:`1px solid ${st==='done'?'var(--green-border)':st==='active'?'#bdd5f0':'var(--border-light)'}`,borderRadius:4,padding:'4px 8px'}}>
                            <div style={{fontSize:9,color:'var(--text-3)'}}>Process</div>
                            <div style={{fontSize:11,fontWeight:700,color:st==='done'?'var(--green)':st==='active'?'var(--blue)':'var(--text-3)'}}>{stage.d}</div>
                          </div>
                          <div style={{flex:1,background:st==='done'?'var(--green-bg)':st==='active'?'var(--amber-bg)':'var(--bg)',border:`1px solid ${st==='done'?'var(--green-border)':st==='active'?'var(--amber-border)':'var(--border-light)'}`,borderRadius:4,padding:'4px 8px'}}>
                            <div style={{fontSize:9,color:'var(--text-3)'}}>Wait</div>
                            <div style={{fontSize:11,fontWeight:700,color:st==='done'?'var(--green)':st==='active'?'var(--amber)':'var(--text-3)'}}>{stage.w}</div>
                          </div>
                          <div style={{flex:1,background:st==='done'?'var(--green-bg)':st==='active'?'var(--blue-light)':'var(--bg)',border:`1px solid ${st==='done'?'var(--green-border)':st==='active'?'#bdd5f0':'var(--border-light)'}`,borderRadius:4,padding:'4px 8px'}}>
                            <div style={{fontSize:9,color:'var(--text-3)'}}>Status</div>
                            <div style={{fontSize:11,fontWeight:700,color:st==='done'?'var(--green)':st==='active'?'var(--blue)':'var(--text-3)'}} className="flex items-center gap-1">
                              {st==='done'&&<CheckCircle2 style={{width:10,height:10}}/>}
                              {st==='active'&&<div style={{width:5,height:5,borderRadius:3,background:'var(--blue)'}} className="pulse"/>}
                              {st==='done'?'Completed':st==='active'?'Active':'Pending'}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div style={{marginTop:12,paddingTop:12,borderTop:'1px solid var(--border)'}} className="grid grid-cols-3 gap-3">
                    {[{l:'Total Process',v:'10h 42m',bg:'var(--blue-light)',c:'var(--blue)'},{l:'Total Wait',v:'55m',bg:'var(--amber-bg)',c:'var(--amber)'},{l:'Completion',v:'Mar 13, 8:30 AM',bg:'var(--green-bg)',c:'var(--green)'}].map(s=>(
                      <div key={s.l} style={{background:s.bg,borderRadius:5,padding:10,textAlign:'center'}}>
                        <div style={{fontSize:10,color:s.c}}>{s.l}</div>
                        <div style={{fontSize:16,fontWeight:700,color:s.c,fontFamily:'var(--font-mono)'}}>{s.v}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Agents + Orchestrator */}
                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-9 panel">
                    <div className="panel-title flex items-center gap-2"><TrendingUp style={{width:16,height:16,color:'var(--purple)'}}/> AI Agents Activity</div>
                    <div className="grid grid-cols-3 gap-2">
                      {[{n:'Maintenance Agent',k:'maintenance',i:Wrench,c:'var(--red)',ts:['Failure analysis','Engineer assign','Guidelines','Parts ID'],out:{completed:['✓ 3 engineers assigned','✓ Guide ready'],processing:['⟳ Scanning sensor data...']}},
                        {n:'Inventory Agent',k:'inventory',i:Package,c:'var(--green)',ts:['Parts availability','Stock levels','Procurement calc'],out:{completed:['✓ 2 parts in stock','✓ 1 order needed'],processing:['⟳ Checking warehouses...']}},
                        {n:'Route Agent',k:'route',i:Route,c:'var(--amber)',ts:['Route optimization','Delivery calc','Minimize delay'],out:{completed:['✓ Route optimized','✓ ETA: 4h 12m'],processing:['⟳ Calculating routes...']}},
                        {n:'Procurement Agent',k:'procurement',i:ShoppingCart,c:'var(--purple)',ts:['Auto ETR','Supplier ID','PO processing'],out:{completed:['✓ ETR-2847 created','✓ PO sent'],processing:['⟳ Creating ETR...']}},
                        {n:'Compliance Agent',k:'compliance',i:Shield,c:'#ec4899',ts:['FAA check','Airworthiness','Doc validation'],out:{completed:['✓ FAA approved','✓ Docs validated'],processing:['⟳ Verifying FAA regs...']}},
                        {n:'Shipping Agent',k:'shipping',i:Ship,c:'var(--cyan)',ts:['Track shipment','Monitor status','Alert delays'],out:{completed:['✓ Parts delivered'],processing:['⟳ Tracking shipment...']}},
                      ].map(ag=>{
                        const st=agents[ag.k]; const I=ag.i;
                        const stCfg={idle:{bg:'var(--bg-white)',bdr:'var(--border)'},processing:{bg:'var(--blue-light)',bdr:'#bdd5f0'},completed:{bg:'var(--green-bg)',bdr:'var(--green-border)'}}[st];
                        const outputs = st==='completed'?ag.out.completed:st==='processing'?ag.out.processing:[];
                        return (
                          <div key={ag.k} style={{background:stCfg.bg,border:`1px solid ${stCfg.bdr}`,borderRadius:5,padding:10}}>
                            <div className="flex items-center gap-2" style={{marginBottom:6}}>
                              <div style={{width:24,height:24,borderRadius:5,background:ag.c,display:'flex',alignItems:'center',justifyContent:'center'}}><I style={{width:12,height:12,color:'white'}}/></div>
                              <span style={{fontSize:11,fontWeight:700,flex:1}}>{ag.n}</span>
                              <Tag t={st==='completed'?'success':st==='processing'?'info':'medium'}>{st}</Tag>
                            </div>
                            {ag.ts.map((t,j)=>(
                              <div key={j} style={{fontSize:10,color:'var(--text-3)',padding:'1px 0'}} className="flex items-center gap-1">
                                {st==='completed'?<CheckCircle2 style={{width:10,height:10,color:'var(--green)'}}/>:<CircleDot style={{width:10,height:10}}/>}
                                {t}
                              </div>
                            ))}
                            {outputs.length>0&&<div style={{marginTop:4,paddingTop:4,borderTop:'1px solid var(--border-light)'}}>
                              {outputs.map((o,j)=><div key={j} style={{fontSize:10,fontWeight:600,color:st==='completed'?'var(--green)':'var(--blue)'}}>{o}</div>)}
                            </div>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="col-span-3">
                    <div className="panel-white" style={{height:'100%'}}>
                      <div className="panel-title flex items-center gap-2"><Cpu style={{width:16,height:16,color:'var(--blue)'}}/> Orchestrator Hub</div>
                      <div style={{textAlign:'center',marginBottom:10}}>
                        <div style={{width:56,height:56,borderRadius:28,background:'var(--blue-light)',border:'2px solid var(--blue)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 6px'}}>
                          <Cpu style={{width:24,height:24,color:'var(--blue)'}}/>
                        </div>
                        <div style={{fontSize:12,fontWeight:700}}>Central Orchestrator</div>
                        <div style={{fontSize:10,color:'var(--text-3)'}}>Coordinating {Object.values(agents).filter(s=>s!=='idle').length} agents</div>
                      </div>
                      <div style={{fontSize:10,fontWeight:700,color:'var(--text-3)',textTransform:'uppercase',letterSpacing:0.5,marginBottom:6}}>Decision Log</div>
                      {[
                        {t:'Alert received — WN-7843',tm:'00:00',c:'var(--red)'},
                        {t:'Dispatched Maintenance Agent',tm:'00:02',c:'var(--blue)'},
                        {t:'Engineers auto-assigned',tm:'00:15',c:'var(--green)'},
                        {t:'Parts check initiated',tm:'00:18',c:'var(--amber)'},
                        {t:'iNXT procurement started',tm:'00:25',c:'var(--purple)'},
                        {t:'FAA compliance verified',tm:'00:30',c:'var(--green)'},
                      ].map((log,i)=>(
                        <div key={i} style={{fontSize:10,padding:'3px 0',borderBottom:'1px solid var(--border-light)'}} className="flex items-start gap-2">
                          <span style={{fontFamily:'var(--font-mono)',color:'var(--text-3)',flexShrink:0}}>{log.tm}</span>
                          <span style={{color:log.c,fontWeight:500}}>{log.t}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottlenecks */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="panel-white">
                    <div className="panel-title flex items-center gap-2"><AlertTriangle style={{width:16,height:16,color:'var(--amber)'}}/> Potential Bottlenecks</div>
                    {[{t:'O-Ring Seal Kit out of stock',sev:'High',impact:'Could delay WO-0847 by 18-24h',act:'iNXT procurement initiated'},
                      {t:'Engineer overlap on WO-0848',sev:'Medium',impact:'Mike Torres double-booked',act:'AI rescheduling in progress'},
                      {t:'Shipping delay from Cincinnati',sev:'Low',impact:'Fan blade delivery +6h',act:'Route Agent optimizing'},
                    ].map((b,i)=>(
                      <div key={i} style={{background:'var(--bg)',borderRadius:4,padding:8,border:'1px solid var(--border-light)',marginBottom:6}}>
                        <div className="flex items-center justify-between" style={{marginBottom:2}}><span style={{fontSize:11,fontWeight:600}}>{b.t}</span><Tag t={b.sev==='High'?'critical':b.sev==='Medium'?'warning':'info'}>{b.sev}</Tag></div>
                        <div style={{fontSize:10,color:'var(--text-3)'}}>{b.impact}</div>
                        <div style={{fontSize:10,color:'var(--green)',fontWeight:600,marginTop:2}}>↳ {b.act}</div>
                      </div>
                    ))}
                  </div>
                  <div className="panel-white">
                    <div className="panel-title flex items-center gap-2"><TrendingUp style={{width:16,height:16,color:'var(--green)'}}/> AI Optimization Metrics</div>
                    {[{l:'Time Saved vs Manual',v:'4.2 hours',c:'var(--green)'},{l:'Cost Optimization',v:'$12,400 saved',c:'var(--green)'},{l:'Agent Coordination',v:'98.2% efficiency',c:'var(--blue)'},{l:'Parallel Processing',v:'6 agents simultaneous',c:'var(--purple)'},{l:'Human Touchpoints',v:'2 (approval + signoff)',c:'var(--amber)'}].map(m=>(
                      <div key={m.l} className="info-row"><span style={{color:'var(--text-3)'}}>{m.l}</span><span style={{fontWeight:700,fontFamily:'var(--font-mono)',color:m.c}}>{m.v}</span></div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ═══ PIPELINE ═══ */}
            {tab==='pipeline' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between" style={{marginBottom:4}}>
                  <div style={{fontSize:14,fontWeight:700}} className="flex items-center gap-2"><Kanban style={{width:16,height:16,color:'var(--amber)'}}/> Maintenance Pipeline</div>
                  <div className="flex gap-1">
                    {(['all','urgent','high','medium'] as const).map(f=>(
                      <button key={f} className={`btn ${pipeFilter===f?'btn-primary':'btn-outline'}`} style={{padding:'4px 12px',fontSize:11}} onClick={()=>setPipeFilter(f)}>{f==='all'?'All':f[0].toUpperCase()+f.slice(1)}</button>
                    ))}
                  </div>
                </div>
                {pipeline.filter(c=>pipeFilter==='all'||c.pri===pipeFilter).map(c=>{
                  const sc:Record<string,{l:string;t:string}>={'in-progress':{l:'In Progress',t:'info'},approved:{l:'Approved',t:'success'},queued:{l:'Queued',t:'medium'},'parts-pending':{l:'Parts Pending',t:'warning'},completed:{l:'Completed',t:'success'}};
                  const cfg=sc[c.st]||sc.queued;
                  return (
                    <div key={c.id} className="panel-white flex items-center gap-4" style={{padding:12}}>
                      <div style={{width:70}}><div style={{fontSize:12,fontWeight:700,fontFamily:'var(--font-mono)'}}>{c.id}</div><div style={{fontSize:10,color:'var(--text-3)'}}>{c.ac}</div></div>
                      <div style={{flex:1,fontSize:12,fontWeight:500}}>{c.task}</div>
                      <Tag t={c.pri}>{c.pri}</Tag>
                      <div style={{width:80}}>
                        <div className="progress-bar"><div className="progress-fill" style={{width:`${c.prog}%`}}/></div>
                        <div style={{textAlign:'right',fontSize:10,color:'var(--text-3)',marginTop:2,fontFamily:'var(--font-mono)'}}>{c.prog}%</div>
                      </div>
                      <Tag t={cfg.t}>{cfg.l}</Tag>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ═══ COMPLETE & NEW ═══ */}
            {tab==='complete' && (()=>{
              const compWO = workOrders.find(w=>w.id===selCompWO)||workOrders[0];
              const myChecks = checksMap[selCompWO]||{};
              const myCompSt = compStMap[selCompWO]||'active';
              const checkItems = [{k:'systemTest',l:`${compWO.sys} functional test passed`},{k:'pressureTest',l:'Pressure / performance test'},{k:'leakCheck',l:'Zero-leak / defect verification'},{k:'opVerify',l:'Operational flight check'},{k:'docsComplete',l:'Documentation complete'},{k:'superSignoff',l:'Supervisor sign-off'}];
              const myAllChecked = checkItems.every(ch=>myChecks[ch.k]);
              return (
              <div className="grid grid-cols-2 gap-4">
                {/* Sign-off */}
                <div className="panel">
                  <div className="flex items-center justify-between" style={{marginBottom:8}}>
                    <div className="panel-title flex items-center gap-2" style={{marginBottom:0}}><ClipboardCheck style={{width:16,height:16,color:'var(--green)'}}/> Sign-off Checklist</div>
                    <div className="flex gap-1">
                      {workOrders.map(w=>(
                        <button key={w.id} className={`btn ${selCompWO===w.id?'btn-primary':'btn-outline'}`} style={{padding:'3px 8px',fontSize:10}} onClick={()=>setSelCompWO(w.id)}>{w.id}</button>
                      ))}
                    </div>
                  </div>
                  <div style={{fontSize:12,color:'var(--text-3)',marginBottom:8}}>{compWO.task} · {compWO.ac} · {compWO.loc}</div>
                  {checkItems.map(ch=>(
                    <button key={ch.k} onClick={()=>setChecksMap(p=>({...p,[selCompWO]:{...(p[selCompWO]||{}),[ch.k]:!(p[selCompWO]||{})[ch.k]}}))} className={`step ${myChecks[ch.k]?'done':''}`} style={{cursor:'pointer',width:'100%',textAlign:'left',background:myChecks[ch.k]?'var(--green-bg)':'var(--bg-white)'}}>
                      <div className="step-num" style={{width:20,height:20,fontSize:10}}>{myChecks[ch.k]?'✓':''}</div>
                      <span style={{fontSize:12,color:myChecks[ch.k]?'var(--text-1)':'var(--text-3)'}}>{ch.l}</span>
                    </button>
                  ))}
                  {myAllChecked&&myCompSt==='active'&&<button className="btn btn-success" style={{width:'100%',marginTop:10}} onClick={()=>setCompStMap(p=>({...p,[selCompWO]:'completed'}))}>✓ Mark {selCompWO} Complete</button>}
                  {myCompSt==='completed'&&<div style={{padding:14,borderRadius:5,background:'var(--green-bg)',border:'1px solid var(--green-border)',textAlign:'center',marginTop:10}}><CheckCircle2 style={{width:28,height:28,color:'var(--green)',margin:'0 auto 4px'}}/><p style={{fontSize:12,fontWeight:700,color:'var(--green)'}}>Work Order Completed</p></div>}
                </div>

                {/* New WO */}
                <div className="panel">
                  <div className="panel-title flex items-center gap-2"><PlusCircle style={{width:16,height:16,color:'var(--blue)'}}/> Create New Work Order</div>
                  <div style={{display:'flex',flexDirection:'column',gap:10}}>
                    {[{l:'Aircraft ID',opts:['','WN-7843','WN-3421','WN-5692','WN-2183','WN-9014','WN-4567'],k:'ac',v:newForm.ac},{l:'System',opts:['','Hydraulic System','Engine #1','Landing Gear','Avionics','Bleed Air System','Braking System','APU'],k:'sys',v:newForm.sys},{l:'Priority',opts:['urgent','high','medium'],k:'pri',v:newForm.pri}].map(f=>(
                      <div key={f.k}>
                        <label className="form-label">{f.l} <span style={{color:'var(--red)'}}>*</span></label>
                        <select className="form-select" value={f.v} onChange={e=>setNewForm(p=>({...p,[f.k]:e.target.value}))}>
                          {f.opts.map(o=><option key={o} value={o}>{o||`Select ${f.l}`}</option>)}
                        </select>
                      </div>
                    ))}
                    <div>
                      <label className="form-label">Description <span style={{color:'var(--red)'}}>*</span></label>
                      <textarea className="form-textarea" value={newForm.desc} onChange={e=>setNewForm(p=>({...p,desc:e.target.value}))} placeholder="Describe the maintenance task..." style={{height:56,resize:'none'}}/>
                    </div>
                    <button className="btn btn-primary" style={{width:'100%'}} onClick={submitWO} disabled={!newForm.ac||!newForm.sys||!newForm.desc}><Send style={{width:14,height:14}}/> Submit Work Order</button>
                  </div>
                  {newSubmit&&<div style={{padding:14,borderRadius:5,background:'var(--green-bg)',border:'1px solid var(--green-border)',textAlign:'center',marginTop:10}}><CheckCircle2 style={{width:24,height:24,color:'var(--green)',margin:'0 auto 4px'}}/><p style={{fontSize:12,fontWeight:700,color:'var(--green)'}}>Work Order Created</p></div>}
                </div>
              </div>
              );
            })()}

            {/* ═══ ENGINEERING AUTHORIZATION ═══ */}
            {tab==='eng-auth' && (
              <div className="flex flex-col gap-3">
                {/* Stats */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    {l:'Pending',v:String(engAuthReqs.filter(r=>r.status==='pending').length),c:'var(--amber)',bg:'#fff8e1',I:Clock},
                    {l:'Approved',v:String(engAuthReqs.filter(r=>r.status==='approved').length),c:'var(--green)',bg:'var(--green-bg)',I:CheckCircle2},
                    {l:'Rejected',v:String(engAuthReqs.filter(r=>r.status==='rejected').length),c:'var(--red)',bg:'var(--red-bg)',I:AlertTriangle},
                    {l:'Service Bulletins',v:'6',c:'var(--blue)',bg:'var(--blue-light)',I:BookOpen},
                  ].map(s=>(
                    <div key={s.l} className="panel-white" style={{padding:14}}>
                      <div className="flex items-center gap-2">
                        <div style={{width:36,height:36,borderRadius:8,background:s.bg,display:'flex',alignItems:'center',justifyContent:'center'}}><s.I style={{width:18,height:18,color:s.c}}/></div>
                        <div><div style={{fontSize:22,fontWeight:800,fontFamily:'var(--font-mono)',color:s.c}}>{s.v}</div><div style={{fontSize:10,color:'var(--text-3)'}}>{s.l}</div></div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{display:'grid',gridTemplateColumns:'2fr 3fr',gap:12}}>
                  {/* Request List */}
                  <div className="flex flex-col gap-2">
                    <div className="panel-title flex items-center gap-2"><Shield style={{width:15,height:15,color:'var(--blue)'}}/> Authorization Requests</div>
                    {engAuthReqs.map(r=>{
                      const ss = r.status==='approved'?{c:'var(--green)',bg:'var(--green-bg)',bdr:'var(--green-border)',l:'Approved'}:r.status==='rejected'?{c:'var(--red)',bg:'var(--red-bg)',bdr:'#fca5a5',l:'Rejected'}:{c:'#b45309',bg:'#fff8e1',bdr:'#ffe082',l:'Pending'};
                      return (
                        <div key={r.id} className="panel-white" style={{padding:12,cursor:'pointer',border:selEngAuth===r.id?'2px solid var(--blue)':'1px solid var(--border)'}} onClick={()=>setSelEngAuth(r.id)}>
                          <div className="flex items-start justify-between" style={{marginBottom:4}}>
                            <span style={{fontSize:11,fontWeight:700,fontFamily:'var(--font-mono)',color:'var(--blue)'}}>{r.id}</span>
                            <span style={{fontSize:9,fontWeight:700,padding:'2px 8px',borderRadius:10,background:ss.bg,color:ss.c,border:`1px solid ${ss.bdr}`}}>{ss.l}</span>
                          </div>
                          <div style={{fontSize:11,fontWeight:600,marginBottom:3}}>{r.type}</div>
                          <div className="flex items-center gap-2" style={{marginBottom:2}}>
                            <span style={{fontSize:9,fontWeight:700,padding:'1px 6px',borderRadius:4,background:r.team==='Boeing'?'#dbeafe':'#f3e8ff',color:r.team==='Boeing'?'var(--blue)':'var(--purple)'}}>{r.team}</span>
                            <span style={{fontSize:10,color:'var(--text-3)'}}>{r.wo} · {r.ac}</span>
                          </div>
                          <div style={{fontSize:10,color:'var(--text-3)'}}>{r.engineer}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Detail + Bulletins */}
                  <div className="flex flex-col gap-3">
                    {(()=>{
                      const req = engAuthReqs.find(r=>r.id===selEngAuth)||engAuthReqs[0];
                      const isBoeing = req.team==='Boeing';
                      return (
                        <div className="panel-white">
                          <div className="flex items-center justify-between" style={{marginBottom:10}}>
                            <div className="panel-title flex items-center gap-2" style={{marginBottom:0}}><ShieldCheck style={{width:15,height:15,color:'var(--blue)'}}/>{req.id} — {req.type}</div>
                            <span style={{fontSize:10,fontWeight:700,padding:'3px 10px',borderRadius:10,background:isBoeing?'#dbeafe':'#f3e8ff',color:isBoeing?'var(--blue)':'var(--purple)'}}>{req.team} Maintenance Team</span>
                          </div>
                          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:4,marginBottom:10}}>
                            {[{l:'Work Order',v:req.wo},{l:'Aircraft',v:req.ac},{l:'Aircraft Type',v:req.acType},{l:'Lead Engineer',v:req.engineer},{l:'Submitted',v:req.submittedAt},{l:'Priority',v:req.priority}].map(f=>(
                              <div key={f.l} className="info-row"><span style={{color:'var(--text-3)',fontSize:11}}>{f.l}</span><span style={{fontWeight:600,fontSize:11}}>{f.v}</span></div>
                            ))}
                          </div>
                          <div style={{padding:'10px 12px',background:'var(--bg)',borderRadius:5,marginBottom:10,border:'1px solid var(--border)'}}>
                            <div style={{fontSize:10,fontWeight:700,color:'var(--text-3)',marginBottom:4}}>AUTHORIZATION REQUEST</div>
                            <p style={{fontSize:11,color:'var(--text-2)',lineHeight:'1.6'}}>{req.desc}</p>
                          </div>
                          {req.status==='approved'&&req.authCode&&(
                            <div style={{padding:'8px 12px',background:'var(--green-bg)',border:'1px solid var(--green-border)',borderRadius:5,marginBottom:10}}>
                              <div className="flex items-center gap-2"><CheckCircle2 style={{width:14,height:14,color:'var(--green)'}}/><span style={{fontSize:11,fontWeight:700,color:'var(--green)'}}>Authorization Granted</span></div>
                              <div style={{fontSize:11,color:'var(--text-2)',marginTop:2}}>Auth Code: <strong style={{fontFamily:'var(--font-mono)',color:'var(--green)'}}>{req.authCode}</strong> · {req.responseAt}</div>
                            </div>
                          )}
                          {req.status==='rejected'&&(
                            <div style={{padding:'8px 12px',background:'var(--red-bg)',border:'1px solid #fca5a5',borderRadius:5,marginBottom:10}}>
                              <div className="flex items-center gap-2"><AlertTriangle style={{width:14,height:14,color:'var(--red)'}}/><span style={{fontSize:11,fontWeight:700,color:'var(--red)'}}>Authorization Rejected</span></div>
                              <div style={{fontSize:11,color:'var(--text-2)',marginTop:2}}>Responded: {req.responseAt} · Component must be replaced per standard AMM procedure.</div>
                            </div>
                          )}
                          {req.status==='pending'&&(
                            <div style={{display:'flex',gap:8}}>
                              <textarea className="form-textarea" placeholder={`Add technical notes for ${req.team} team...`} value={engAuthNote} onChange={e=>setEngAuthNote(e.target.value)} style={{flex:1,height:44,resize:'none',fontSize:11}}/>
                              <button className="btn btn-primary" style={{padding:'8px 14px',fontSize:11,whiteSpace:'nowrap'}} onClick={()=>{setEngAuthNote('');setToast(req.id);setTimeout(()=>setToast(null),3000);}}>
                                <Send style={{width:12,height:12}}/> Send to {req.team}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Service Bulletins */}
                    <div className="panel-white">
                      <div className="panel-title flex items-center gap-2" style={{marginBottom:10}}><BookOpen style={{width:15,height:15,color:'var(--purple)'}}/> Boeing / Airbus Service Bulletins</div>
                      <div className="flex flex-col gap-2">
                        {[
                          {id:'SB-737-29-1543',team:'Boeing',aircraft:'737 MAX 8 / 737-800',title:'Hydraulic System A — Pump Replacement Inspection Criteria',cat:'Mandatory',status:'applicable',rev:'Rev 3',date:'Mar 2026'},
                          {id:'SB-737-75-1120',team:'Boeing',aircraft:'737-800',title:'Bleed Air Duct Section 4B Structural Inspection',cat:'Mandatory',status:'applicable',rev:'Rev 1',date:'Jan 2026'},
                          {id:'SB-737-72-1287',team:'Boeing',aircraft:'737 MAX 8',title:'Engine Fan Blade Retirement Criteria Update',cat:'Mandatory',status:'applicable',rev:'Rev 5',date:'Feb 2026'},
                          {id:'SB-737-32-1098',team:'Boeing',aircraft:'737-700',title:'Landing Gear Position Sensor Calibration Procedure',cat:'Optional',status:'complied',rev:'Rev 2',date:'Nov 2025'},
                          {id:'SB-A320-49-1144',team:'Airbus',aircraft:'A320neo',title:'APU Oil Filter Housing — Damage Assessment & Repair Limits',cat:'Mandatory',status:'applicable',rev:'Rev 1',date:'Apr 2026'},
                          {id:'SB-A320-29-0875',team:'Airbus',aircraft:'A320neo',title:'Hydraulic System Check Valve Inspection',cat:'Optional',status:'not-applicable',rev:'Rev 2',date:'Dec 2025'},
                        ].map(b=>{
                          const bs = b.status==='complied'?{c:'var(--green)',bg:'var(--green-bg)',l:'Complied'}:b.status==='not-applicable'?{c:'var(--text-3)',bg:'var(--bg)',l:'N/A'}:{c:'#b45309',bg:'#fff8e1',l:'Applicable'};
                          return (
                            <div key={b.id} style={{padding:'8px 12px',borderRadius:5,border:'1px solid var(--border)',background:'var(--bg)'}}>
                              <div className="flex items-center justify-between" style={{marginBottom:3}}>
                                <div className="flex items-center gap-2">
                                  <span style={{fontSize:9,fontWeight:700,padding:'1px 6px',borderRadius:4,background:b.team==='Boeing'?'#dbeafe':'#f3e8ff',color:b.team==='Boeing'?'var(--blue)':'var(--purple)'}}>{b.team}</span>
                                  <span style={{fontSize:11,fontWeight:700,fontFamily:'var(--font-mono)',color:'var(--text-2)'}}>{b.id}</span>
                                  <span style={{fontSize:9,color:'var(--text-3)'}}>{b.rev} · {b.date}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span style={{fontSize:9,padding:'1px 6px',borderRadius:4,background:'var(--bg-card)',color:'var(--text-3)',border:'1px solid var(--border)'}}>{b.cat}</span>
                                  <span style={{fontSize:9,fontWeight:700,padding:'1px 8px',borderRadius:10,background:bs.bg,color:bs.c}}>{bs.l}</span>
                                </div>
                              </div>
                              <div style={{fontSize:11,fontWeight:500,color:'var(--text-1)',marginBottom:1}}>{b.title}</div>
                              <div style={{fontSize:10,color:'var(--text-3)'}}>Aircraft: {b.aircraft}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* NOTIFICATION */}
      {notif&&!notifDone&&(
        <div className="notif-card">
          <div className="flex items-start justify-between" style={{marginBottom:8}}>
            <div className="flex items-center gap-2"><div style={{width:28,height:28,borderRadius:6,background:'var(--red-bg)',display:'flex',alignItems:'center',justifyContent:'center'}}><AlertTriangle style={{width:14,height:14,color:'var(--red)'}}/></div><div><div style={{fontSize:12,fontWeight:700}}>Maintenance Alert</div><div style={{fontSize:10,color:'var(--text-3)'}}>Requires immediate approval</div></div></div>
            <button onClick={()=>setNotif(false)} style={{background:'none',border:'none',cursor:'pointer',padding:2}}><X style={{width:14,height:14,color:'var(--text-3)'}}/></button>
          </div>
          <p style={{fontSize:11,color:'var(--text-2)',marginBottom:10}}><strong style={{color:'var(--red)'}}>WN-7843</strong> — Hydraulic Pump Failure. Cost: <strong style={{color:'var(--amber)'}}>$28,500</strong></p>
          <div className="flex gap-2">
            <button className="btn btn-success" style={{flex:1,padding:'6px 12px'}} onClick={()=>setNotifDone(true)}>Approve</button>
            <button className="btn btn-outline" style={{flex:1,padding:'6px 12px'}} onClick={()=>setNotif(false)}>Review</button>
          </div>
        </div>
      )}
      {toast&&<div className="toast"><CheckCircle2 style={{width:14,height:14,color:'var(--green)'}}/><span style={{fontSize:12,fontWeight:600}}>{toast} created</span></div>}

      {/* CHATBOT */}
      {chatOpen && (
        <div style={{position:'fixed',bottom:70,right:16,zIndex:60,width:360,height:460,background:'var(--bg-white)',border:'1px solid var(--border)',borderRadius:10,boxShadow:'0 8px 30px rgba(0,0,0,0.12)',display:'flex',flexDirection:'column',overflow:'hidden'}}>
          <div style={{padding:'10px 14px',background:'var(--blue)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <div className="flex items-center gap-2">
              <Bot style={{width:18,height:18,color:'white'}}/>
              <div><div style={{fontSize:13,fontWeight:700,color:'white'}}>Maintenance AI Assistant</div><div style={{fontSize:9,color:'rgba(255,255,255,0.7)'}}>Powered by Agentic AI · Online</div></div>
            </div>
            <button onClick={()=>setChatOpen(false)} style={{background:'none',border:'none',cursor:'pointer'}}><X style={{width:16,height:16,color:'rgba(255,255,255,0.8)'}}/></button>
          </div>
          <div style={{flex:1,overflowY:'auto',padding:12,display:'flex',flexDirection:'column',gap:8}}>
            {chatMessages.map((m,i)=>(
              <div key={i} style={{display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start'}}>
                <div style={{maxWidth:'80%',padding:'8px 12px',borderRadius:m.role==='user'?'10px 10px 2px 10px':'10px 10px 10px 2px',background:m.role==='user'?'var(--blue)':'var(--bg-card)',color:m.role==='user'?'white':'var(--text-1)',fontSize:12,lineHeight:'1.5',whiteSpace:'pre-line'}}>
                  {m.role==='ai'&&<div className="flex items-center gap-1" style={{marginBottom:3}}><Bot style={{width:10,height:10,color:'var(--blue)'}}/><span style={{fontSize:9,fontWeight:700,color:'var(--blue)'}}>AI Assistant</span></div>}
                  {m.text}
                </div>
              </div>
            ))}
            {chatTyping&&<div style={{display:'flex'}}><div style={{padding:'8px 12px',borderRadius:'10px 10px 10px 2px',background:'var(--bg-card)',fontSize:12,color:'var(--text-3)'}}>Analyzing... <span className="pulse">●●●</span></div></div>}
          </div>
          <div style={{padding:10,borderTop:'1px solid var(--border)',display:'flex',gap:6}}>
            <input className="form-input" value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')sendChat()}} placeholder="Ask about maintenance, parts, status..." style={{flex:1,fontSize:12}}/>
            <button className="btn btn-primary" style={{padding:'6px 12px'}} onClick={sendChat}><Send style={{width:14,height:14}}/></button>
          </div>
          <div style={{padding:'4px 10px 8px',display:'flex',gap:4,flexWrap:'wrap'}}>
            {['hydraulic status','parts availability','engineer info','troubleshooting','FAA compliance'].map(q=>(
              <button key={q} onClick={()=>{setChatInput(q);}} style={{fontSize:9,padding:'2px 8px',borderRadius:10,background:'var(--bg-card)',border:'1px solid var(--border)',color:'var(--text-3)',cursor:'pointer',fontFamily:'inherit'}}>{q}</button>
            ))}
          </div>
        </div>
      )}

      {/* Chat FAB */}
      <button onClick={()=>setChatOpen(p=>!p)} style={{position:'fixed',bottom:16,right:16,zIndex:55,width:48,height:48,borderRadius:24,background:'var(--blue)',border:'none',cursor:'pointer',boxShadow:'0 4px 16px rgba(13,92,168,0.3)',display:'flex',alignItems:'center',justifyContent:'center',transition:'transform 0.2s'}}>
        {chatOpen?<X style={{width:22,height:22,color:'white'}}/>:<MessageSquare style={{width:22,height:22,color:'white'}}/>}
      </button>
    </div>
  );
}
