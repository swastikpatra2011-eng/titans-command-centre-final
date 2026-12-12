import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Activity, AlertTriangle, Antenna, Mic, BatteryCharging, Camera, CheckCircle2, CircleDot, Clock3, Cpu, Gauge, LayoutDashboard, Maximize2, Radio, Radar, ScanLine, Settings, ShieldCheck, Signal, Thermometer, Video, Wind, Wifi, Menu, X, ChevronRight, ArrowUpRight, Server, Network, SlidersHorizontal, History, Shield, Zap } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'


const PiContext = createContext(null)
function usePi(){ return useContext(PiContext) || {connected:false,data:{},history:[],url:'',setUrl:()=>{},error:'Not configured'} }

const navItems = [
 { label:'Mission overview', icon:LayoutDashboard, key:'overview', group:'COMMAND' },
 { label:'Camera system', icon:Camera, key:'camera', group:'PERCEPTION' },
 { label:'Radar & mapping', icon:Radar, key:'radar', group:'PERCEPTION' },
 { label:'Sensor telemetry', icon:Activity, key:'telemetry', group:'INTELLIGENCE' },
 { label:'Alerts & events', icon:AlertTriangle, key:'alerts', group:'INTELLIGENCE' },
 { label:'Diagnostics', icon:Cpu, key:'diagnostics', group:'SYSTEM' },
 { label:'Configuration', icon:Settings, key:'configuration', group:'SYSTEM' },
]
const chartData=[{t:'09:40',d1:34,d2:42,voc:24},{t:'09:42',d1:31,d2:38,voc:28},{t:'09:44',d1:39,d2:44,voc:26},{t:'09:46',d1:25,d2:31,voc:32},{t:'09:48',d1:28,d2:35,voc:30},{t:'09:50',d1:25,d2:31,voc:34},{t:'09:52',d1:29,d2:37,voc:29}]
const events=[
 {time:'09:52:18',title:'Telemetry preview active',detail:'Dashboard is displaying sample values.',type:'info'},
 {time:'09:51:42',title:'Sensor baseline captured',detail:'VOC and microphone baseline placeholders.',type:'success'},
 {time:'09:49:06',title:'Camera stream waiting',detail:'Connect Raspberry Pi video service to enable feed.',type:'warning'},
 {time:'09:47:31',title:'NRL link not connected',detail:'Robot control is intentionally unavailable in preview.',type:'warning'},
]
function cn(...v){return v.filter(Boolean).join(' ')}
const brandImage = (name) => `${import.meta.env.BASE_URL}brand/${name}`
function SectionTitle({eyebrow, title, right}) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><div className="mono mb-1 text-[9px] tracking-[.22em] text-pink-500/80">{eyebrow}</div><h2 className="text-[19px] font-extrabold tracking-tight text-slate-100">{title}</h2></div>{right}</div>
}

function StatusPill({children, color='green'}) {
  const styles = { green:'border-amber-400/20 bg-amber-400/[.08] text-amber-300', amber:'border-amber-400/20 bg-amber-400/[.08] text-amber-300', cyan:'border-pink-400/20 bg-pink-400/[.08] text-pink-300', slate:'border-slate-500/20 bg-slate-500/[.08] text-slate-400' }
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 mono text-[9px] tracking-wide', styles[color])}><span className={cn('h-1.5 w-1.5 rounded-full', color==='green'?'bg-amber-400':color==='amber'?'bg-amber-400':color==='cyan'?'bg-pink-400':'bg-slate-500')}/>{children}</span>
}

function Metric({icon: Icon, label, value, unit, sub, accent='cyan'}) {
  const colors = {cyan:'text-pink-300 bg-pink-400/10', green:'text-amber-300 bg-amber-400/10', amber:'text-amber-300 bg-amber-400/10', violet:'text-pink-300 bg-pink-400/10'}
  return <div className="panel rounded-xl p-4">
    <div className="flex items-center justify-between"><span className="text-[10px] font-semibold tracking-wide text-slate-500">{label}</span><span className={cn('grid h-8 w-8 place-items-center rounded-lg',colors[accent])}><Icon size={16}/></span></div>
    <div className="mt-4 flex items-baseline gap-1.5"><span className="mono text-[25px] font-medium tracking-tight text-slate-100">{value}</span><span className="mono text-[10px] text-slate-500">{unit}</span></div>
    <div className="mt-2 text-[10px] text-slate-600">{sub}</div>
  </div>
}

function CameraPanel() {
  return <section id="camera-system" className="panel scroll-mt-24 overflow-hidden rounded-xl">
    <div className="flex items-center justify-between border-b border-white/[.06] px-4 py-3">
      <div className="flex items-center gap-2"><Video size={15} className="text-pink-300"/><span className="text-[11px] font-bold tracking-wide">FORWARD CAMERA</span><span className="mono text-[8px] text-slate-600">CAM-01</span></div>
      <StatusPill color="amber">AWAITING PI STREAM</StatusPill>
    </div>
    <div className="relative grid-bg flex aspect-video min-h-[210px] items-center justify-center overflow-hidden bg-[#07101a]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,105,125,.12),transparent_60%)]"/>
      <div className="absolute left-4 top-4 mono text-[8px] leading-4 text-slate-600">CH 01 / FRONT<br/>SIGNAL: NO INPUT</div>
      <div className="absolute right-4 top-4 flex gap-2"><span className="mono rounded border border-white/10 bg-black/30 px-2 py-1 text-[8px] text-slate-500">1080P TARGET</span><span className="mono rounded border border-white/10 bg-black/30 px-2 py-1 text-[8px] text-slate-500">60 FPS TARGET</span></div>
      <div className="relative flex flex-col items-center gap-3 text-center"><div className="grid h-16 w-16 place-items-center rounded-2xl border border-pink-400/15 bg-pink-400/[.04] text-pink-400/60"><Camera size={28}/></div><div className="text-[11px] font-semibold text-slate-400">Video stream unavailable</div><div className="mono text-[9px] text-slate-600">Connect Raspberry Pi camera service</div></div>
      <div className="absolute bottom-4 left-4 mono text-[8px] text-slate-600">LATENCY -- MS</div><div className="absolute bottom-4 right-4 mono text-[8px] text-slate-600">BITRATE -- MBPS</div>
      <div className="scanline absolute left-0 right-0 top-1/2 h-px opacity-50"/>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[.06] px-4 py-2.5"><span className="text-[9px] text-slate-600">LIVE VIDEO · H.264 / WEBRTC PLANNED</span><button className="flex items-center gap-1 text-[9px] font-bold text-slate-500"><Maximize2 size={12}/> EXPAND VIEW</button></div>
  </section>
}

function RadarPanel() {
  const points = [{x:28,y:31},{x:69,y:24},{x:76,y:61},{x:35,y:72},{x:56,y:44}]
  return <section id="radar-mapping" className="panel scroll-mt-24 rounded-xl p-4">
    <div className="mb-2 flex items-center justify-between"><div className="flex items-center gap-2"><Radar size={15} className="text-stone-200"/><span className="text-[11px] font-bold tracking-wide">360° RADAR SCANNER</span></div><StatusPill color="amber">SIMULATED SWEEP</StatusPill></div>
    <div className="relative mx-auto mt-2 aspect-square w-full max-w-[340px] overflow-hidden">
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <defs>
          <radialGradient id="radarGlow"><stop offset="0%" stopColor="#d7e4df" stopOpacity=".10"/><stop offset="100%" stopColor="#d7e4df" stopOpacity="0"/></radialGradient>
          <linearGradient id="radarBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#d6e4dc" stopOpacity=".02"/><stop offset="100%" stopColor="#d6e4dc" stopOpacity=".42"/></linearGradient>
        </defs>
        <circle cx="50" cy="50" r="47" fill="url(#radarGlow)" stroke="#b7c8bd" strokeOpacity=".24" strokeWidth=".35"/>
        <g fill="none" stroke="#b7c8bd" strokeOpacity=".28" strokeWidth=".35">
          <circle cx="50" cy="50" r="11"/><circle cx="50" cy="50" r="22"/><circle cx="50" cy="50" r="33"/><circle cx="50" cy="50" r="44"/>
          <path d="M6 50H94 M50 6V94 M18.9 18.9L81.1 81.1 M81.1 18.9L18.9 81.1"/>
        </g>
        <g fill="#a8b9ae" fontSize="3" fontFamily="monospace"><text x="47" y="4">N</text><text x="95" y="51">E</text><text x="48" y="99">S</text><text x="2" y="51">W</text></g>
        {points.map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r="1.25" fill={i===2?'#d6b979':'#c9ded0'}/><circle cx={p.x} cy={p.y} r="3" fill="none" stroke={i===2?'#d6b979':'#c9ded0'} strokeOpacity=".48" strokeWidth=".45"/></g>)}
        <g className="radar-rotor">
          <path d="M50 50 L50 6 A44 44 0 0 1 81.1 18.9 Z" fill="url(#radarBeam)"/>
          <path d="M50 50 L50 6" stroke="#e1ece4" strokeWidth=".65" strokeOpacity=".9"/>
        </g>
        <circle cx="50" cy="50" r="2.8" fill="#d8e3dc" fillOpacity=".12" stroke="#d8e3dc" strokeOpacity=".6" strokeWidth=".45"/>
      </svg>
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 mono text-[8px] tracking-[.2em] text-slate-500">FULL AZIMUTH · 0—360°</div>
    </div>
    <div className="mt-2 grid grid-cols-3 gap-2 border-t border-white/[.08] pt-3 text-center"><div><div className="mono text-[15px] text-slate-200">360°</div><div className="text-[8px] text-slate-500">COVERAGE</div></div><div><div className="mono text-[15px] text-slate-200">5</div><div className="text-[8px] text-slate-500">DEMO TARGETS</div></div><div><div className="mono text-[15px] text-slate-200">4 m</div><div className="text-[8px] text-slate-500">DISPLAY RANGE</div></div></div>
    <p className="mt-2 text-center text-[8px] text-slate-600">Visual sweep preview only · actual coverage depends on scanner hardware and servo movement.</p>
  </section>
}

function TelemetryChart() {
  return <section className="panel rounded-xl p-4">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><div className="text-[11px] font-bold">DISTANCE HISTORY</div><div className="mt-1 text-[9px] text-slate-600">Illustrative sample series · not live hardware data</div></div><div className="flex gap-3 mono text-[9px]"><span className="text-pink-300">● D1</span><span className="text-amber-300">● D2</span></div></div>
    <div className="h-[190px] w-full">
      <ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{top:5,right:5,left:-22,bottom:0}}>
        <defs><linearGradient id="d1fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity=".2"/><stop offset="100%" stopColor="#22d3ee" stopOpacity="0"/></linearGradient><linearGradient id="d2fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#34d399" stopOpacity=".16"/><stop offset="100%" stopColor="#34d399" stopOpacity="0"/></linearGradient></defs>
        <CartesianGrid stroke="#26384a" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="t" tick={{fill:'#64748b',fontSize:9}} axisLine={false} tickLine={false}/><YAxis tick={{fill:'#64748b',fontSize:9}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:'#0b1420',border:'1px solid #294155',borderRadius:8,fontSize:10}}/>
        <Area type="monotone" dataKey="d1" stroke="#22d3ee" fill="url(#d1fill)" strokeWidth={2} name="Ultrasonic 1"/><Area type="monotone" dataKey="d2" stroke="#34d399" fill="url(#d2fill)" strokeWidth={2} name="Ultrasonic 2"/>
      </AreaChart></ResponsiveContainer>
    </div>
  </section>
}

function EventLog() {
  const iconMap = {info:CircleDot,success:CheckCircle2,warning:AlertTriangle}
  const colorMap = {info:'text-pink-300',success:'text-amber-300',warning:'text-amber-300'}
  return <section id="alerts-events" className="panel scroll-mt-24 rounded-xl p-4">
    <div className="mb-4 flex items-center justify-between"><div className="text-[11px] font-bold">EVENT TIMELINE</div><span className="mono text-[8px] text-slate-600">LATEST ACTIVITY</span></div>
    <div className="space-y-4">{events.map((e,i)=>{const Icon=iconMap[e.type];return <div className="flex gap-3" key={i}><div className={cn('mt-0.5',colorMap[e.type])}><Icon size={14}/></div><div className="min-w-0 flex-1"><div className="flex flex-wrap justify-between gap-2"><div className="text-[10px] font-semibold text-slate-300">{e.title}</div><time className="mono text-[8px] text-slate-600">{e.time}</time></div><p className="mt-1 text-[9px] leading-relaxed text-slate-500">{e.detail}</p></div></div>})}</div>
  </section>
}

function SensorGrid() {
  const {data,connected}=usePi()
  const items = [
    {name:'ULTRASONIC 01',key:'ultrasonic_1_cm',fallback:'--',unit:'CM',icon:ScanLine,accent:'cyan'},
    {name:'ULTRASONIC 02',key:'ultrasonic_2_cm',fallback:'--',unit:'CM',icon:ScanLine,accent:'cyan'},
    {name:'IR OBSTACLE',key:'ir_obstacle',fallback:'--',unit:'',icon:Activity,accent:'green'},
    {name:'PIR MOTION',key:'pir_motion',fallback:'--',unit:'',icon:CircleDot,accent:'green'},
    {name:'MS1100 VOC',key:'ms1100_raw',fallback:'--',unit:'RAW',icon:Wind,accent:'amber'},
    {name:'KY-038 AUDIO',key:'ky038_raw',fallback:'--',unit:'RAW',icon:Mic,accent:'violet'},
  ]
  return <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">{items.map((item)=>{const Icon=item.icon;const value=data[item.key]??item.fallback;return <div key={item.name} className="panel rounded-xl p-3.5"><div className="flex items-center justify-between gap-2"><span className="text-[8px] font-bold tracking-[.12em] text-slate-500">{item.name}</span><Icon size={14} className={item.accent==='cyan'?'text-pink-300':item.accent==='green'?'text-amber-300':item.accent==='amber'?'text-amber-300':'text-pink-300'}/></div><div className="mt-4 flex items-baseline gap-1"><span className="mono text-[21px] font-medium text-slate-100">{String(value)}</span><span className="mono text-[8px] text-slate-500">{item.unit}</span></div><div className="mt-2 flex items-center justify-between"><span className="text-[8px] text-slate-600">{connected?'LIVE TELEMETRY':'WAITING FOR PI'}</span><span className="mono text-[8px] text-slate-600">{connected?'STREAM':'OFFLINE'}</span></div></div>})}</div>
}


function TitansMark({size=38}) { return <img src={brandImage('titans-emblem.jpg')} width={size} height={size} className="rounded-full object-contain" alt="DPSBE Titans emblem"/> }
function BrandStrip(){return <div className="flex items-center gap-3"><div className="flex items-center gap-2"><TitansMark size={38}/><div><div className="text-[11px] font-extrabold tracking-[.18em]">DPSBE TITANS</div><div className="mono text-[8px] tracking-[.2em] text-amber-300">TEAM 174</div></div></div><div className="h-8 w-px bg-white/15"/><img src={brandImage('nrl-logo.png')} alt="National Robotics League" className="h-8 w-auto max-w-[112px] object-contain"/></div>}
function Sidebar({active,setActive,open,setOpen}){
 let last=''
 return <><button className={cn('fixed inset-0 z-30 bg-black/70 lg:hidden',open?'block':'hidden')} onClick={()=>setOpen(false)} aria-label="Close navigation"/><aside className={cn('sidebar fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-white/[.08] px-5 py-6 transition-transform lg:static lg:translate-x-0',open?'translate-x-0':'-translate-x-full')}>
 <div className="mb-10 flex items-center justify-between"><BrandStrip/><button className="text-slate-500 lg:hidden" onClick={()=>setOpen(false)}><X size={18}/></button></div>
 <div className="mono mb-3 px-3 text-[9px] tracking-[.24em] text-slate-600">NAVIGATION</div>
 <nav className="space-y-1">{navItems.map(({label,icon:Icon,key,group},i)=>{const show=group!==last;last=group;return <div key={key}>{show&&<div className={cn('mono px-3 pb-2 pt-5 text-[8px] tracking-[.22em]',i?'text-slate-700':'hidden')}>{group}</div>}<button onClick={()=>{setActive(key);setOpen(false);window.scrollTo({top:0,behavior:'smooth'})}} className={cn('nav-link group flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition',active===key?'nav-active':'border-transparent text-slate-500 hover:bg-white/[.035] hover:text-slate-200')}><span className={cn('grid h-8 w-8 place-items-center rounded-lg',active===key?'bg-pink-500/10 text-pink-300':'bg-white/[.035] text-slate-500 group-hover:text-slate-300')}><Icon size={15}/></span><span className="flex-1 text-[11px] font-semibold">{label}</span>{active===key&&<ChevronRight size={14} className="text-amber-300"/>}</button></div>})}</nav>
 <div className="mt-auto space-y-4 pt-8"><div className="sidebar-status rounded-2xl p-4"><div className="mb-3 flex items-center gap-2 text-[9px] font-bold tracking-[.14em] text-slate-300"><ShieldCheck size={14} className="text-amber-300"/> PLATFORM STATUS</div>{[['NRL HEXA','Awaiting link'],['RASPBERRY PI 5','Not connected'],['ARDUINO MEGA','Not connected']].map(([n,s])=><div key={n} className="flex items-center justify-between border-t border-white/[.06] py-2"><span className="mono text-[8px] text-slate-500">{n}</span><span className="text-[8px] text-amber-300">{s}</span></div>)}<div className="mono mt-2 text-[8px] tracking-wide text-slate-700">OFFLINE PREVIEW BUILD</div></div><div className="flex items-center justify-between px-2"><span className="mono text-[8px] tracking-[.16em] text-slate-700">DPSBE TITANS · 2026</span><span className="text-[9px] text-amber-300">●</span></div></div>
 </aside></>
}
function MatrixRain(){
 const ref=useRef(null)
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return
  const ctx=canvas.getContext('2d');let w=0,h=0,raf=0,drops=[],last=0
  const chars='01アイウエオカキクケコサシスセソタチツテトABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const resize=()=>{const dpr=Math.min(window.devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);const cols=Math.ceil(w/18);drops=Array.from({length:cols},()=>({y:Math.random()*-h/14,speed:1.5+Math.random()*3.4,trail:8+Math.random()*18}))}
  const draw=t=>{const dt=Math.min((t-last)/16.67||1,2);last=t;ctx.fillStyle='rgba(3,4,5,.17)';ctx.fillRect(0,0,w,h);ctx.font='12px monospace';drops.forEach((d,i)=>{const x=i*18;for(let j=0;j<d.trail;j++){const y=(d.y-j*15)% (h+ d.trail*15);if(y<0)continue;const char=chars[Math.floor(Math.random()*chars.length)];const alpha=(1-j/d.trail)*(.2+(i%7===0?.28:0));ctx.fillStyle=i%11===0?`rgba(255,35,150,${alpha})`:`rgba(220,177,91,${alpha})`;ctx.fillText(char,x,y)}ctx.fillStyle=i%9===0?'rgba(255,190,110,.9)':'rgba(255,230,185,.72)';ctx.fillText(chars[Math.floor(Math.random()*chars.length)],x,d.y);d.y+=d.speed*dt;if(d.y>h+d.trail*15&&Math.random()>.975)d.y=-Math.random()*160}) ;raf=requestAnimationFrame(draw)}
  resize();window.addEventListener('resize',resize);raf=requestAnimationFrame(draw)
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize)}
 },[])
 return <canvas ref={ref} className="matrix-rain" aria-hidden="true"/>
}
function LoadingScreen(){return <div className="loading-screen fixed inset-0 z-[100] flex items-center justify-center overflow-hidden px-5"><MatrixRain/><div className="loading-vignette absolute inset-0"/><div className="loading-grid absolute inset-0"/><div className="relative flex w-full max-w-[900px] flex-col items-center text-center"><div className="mb-8 flex items-center gap-4"><img src={brandImage('nrl-logo.png')} className="h-9 w-auto opacity-90" alt="NRL logo"/><span className="h-7 w-px bg-white/20"/><img src={brandImage('titans-emblem.jpg')} className="h-9 w-9 rounded-full border border-amber-300/30 object-cover" alt="Titans emblem"/></div><div className="mono mb-4 text-[9px] tracking-[.55em] text-amber-200/70">SYSTEM BOOT SEQUENCE / NRL 2K26</div><div className="loading-wordmark"><div className="loading-prefix">DPSBE<span>_</span></div><div className="loading-title">TITANS COMMAND CENTRE</div></div><div className="loading-rule"><span/></div><div className="mono mt-4 text-[8px] tracking-[.32em] text-slate-400/80">ESTABLISHING COMMAND LINK <span className="loading-dots">···</span></div><div className="mono mt-2 text-[7px] tracking-[.22em] text-amber-100/35">TEAM 174 <span className="mx-2 text-pink-400/70">/</span> DPSBE TITANS <span className="mx-2 text-pink-400/70">/</span> HYPERDRIVE</div></div></div>}

function PageHeading({eyebrow,title,description,number}){return <div className="page-heading mb-7 flex flex-wrap items-end justify-between gap-4"><div><div className="mono mb-3 flex items-center gap-2 text-[9px] tracking-[.26em] text-pink-300"><span className="h-px w-6 bg-pink-400"/>{eyebrow}</div><h1 className="text-[30px] font-extrabold tracking-[-.04em] sm:text-[38px]">{title}<span className="text-amber-300">.</span></h1><p className="mt-2 max-w-2xl text-[11px] leading-6 text-slate-500">{description}</p></div><div className="mono text-[9px] tracking-[.2em] text-slate-700">SECTION / {number}</div></div>}
function Panel({children,className=''}){return <section className={cn('panel rounded-2xl p-5 sm:p-6',className)}>{children}</section>}
function Footer(){return <footer className="mt-10 flex flex-wrap justify-between gap-3 border-t border-white/[.07] py-6 mono text-[8px] tracking-[.14em] text-slate-700"><span>DPSBE TITANS · NRL 2K26</span><span>COMMAND CENTRE / DEVELOPMENT BUILD</span><span>HARDWARE LINKS NOT CONFIGURED</span></footer>}

function OverviewPage({go}){return <><PageHeading eyebrow="ROBOTICS OPERATIONS / COMMAND" title="Mission overview" number="01" description="A single operational picture of the robot platform, perception systems and mission telemetry."/><div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4"><Metric icon={Radio} label="NRL HEXA LINK" value="OFFLINE" unit="" sub="Existing NRL control connection" accent="amber"/><Metric icon={Cpu} label="RASPBERRY PI 5" value="WAITING" unit="" sub="Camera and telemetry bridge" accent="violet"/><Metric icon={Activity} label="ARDUINO MEGA" value="WAITING" unit="" sub="USB serial sensor controller" accent="cyan"/><Metric icon={Signal} label="VIDEO STREAM" value="--" unit="FPS" sub="60 FPS target · not connected" accent="green"/></div><div className="grid gap-4 2xl:grid-cols-[1.45fr_.85fr]"><Panel><div className="mb-4 flex items-center justify-between"><div><div className="mono text-[8px] tracking-[.2em] text-pink-300">MISSION FEED</div><h3 className="mt-1 text-[15px] font-bold">Forward camera</h3></div><StatusPill color="amber">AWAITING PI STREAM</StatusPill></div><CameraPanel/><button onClick={()=>go('camera')} className="mt-4 flex w-full items-center justify-between rounded-xl border border-amber-300/15 bg-amber-300/[.04] px-4 py-3 text-[10px] font-bold text-amber-200 hover:bg-amber-300/[.08]">OPEN CAMERA SYSTEM <ArrowUpRight size={14}/></button></Panel><div className="space-y-4"><Panel><div className="mono mb-2 text-[8px] tracking-[.2em] text-pink-300">SPATIAL AWARENESS</div><h3 className="mb-4 text-[15px] font-bold">Radar overview</h3><RadarPanel/><button onClick={()=>go('radar')} className="mt-4 flex w-full items-center justify-between rounded-xl border border-pink-400/15 bg-pink-400/[.04] px-4 py-3 text-[10px] font-bold text-pink-200">OPEN RADAR & MAPPING <ArrowUpRight size={14}/></button></Panel><Panel><div className="mono mb-3 text-[8px] tracking-[.2em] text-pink-300">RECENT ACTIVITY</div><EventLog/><button onClick={()=>go('alerts')} className="mt-3 flex w-full items-center justify-between text-[9px] font-bold text-amber-300">VIEW EVENT LOG <ChevronRight size={13}/></button></Panel></div></div><div className="mt-4 grid gap-4 lg:grid-cols-2"><Panel><SectionTitle eyebrow="LIVE INSTRUMENTATION" title="Sensor snapshot" right={<span className="mono text-[8px] text-slate-600">SAMPLE DATA</span>}/><SensorGrid/><button onClick={()=>go('telemetry')} className="mt-4 text-[9px] font-bold text-pink-300">EXPLORE TELEMETRY →</button></Panel><Panel><SectionTitle eyebrow="PLATFORM HEALTH" title="System readiness"/><div className="space-y-4">{[['NRL command link','Awaiting connection'],['Video pipeline','Not configured'],['Sensor transport','Not configured'],['Power diagnostics','No data reported']].map(([a,b])=><div key={a} className="flex items-center justify-between border-b border-white/[.06] pb-3"><span className="text-[10px] text-slate-400">{a}</span><span className="mono text-[8px] text-amber-300">{b}</span></div>)}</div><button onClick={()=>go('diagnostics')} className="mt-4 text-[9px] font-bold text-amber-300">OPEN DIAGNOSTICS →</button></Panel></div></>}
function CameraPage(){return <><PageHeading eyebrow="PERCEPTION / OPTICAL SYSTEM" title="Camera system" number="02" description="Forward visual feed, stream health and video transport status. The live feed will appear here after the Raspberry Pi service is connected."/><div className="grid gap-4 xl:grid-cols-[1.6fr_.7fr]"><div><CameraPanel/><div className="mt-4 grid grid-cols-3 gap-3">{[['RESOLUTION','1080p','TARGET'],['FRAME RATE','60 FPS','TARGET'],['TRANSPORT','WEBRTC','PLANNED']].map(([a,b,c])=><Panel key={a} className="p-4"><div className="mono text-[8px] text-slate-500">{a}</div><div className="mt-3 text-[17px] font-bold text-white">{b}</div><div className="mono mt-1 text-[8px] text-amber-300">{c}</div></Panel>)}</div></div><div className="space-y-4"><Panel><SectionTitle eyebrow="STREAM STATUS" title="Connection details"/><div className="space-y-4">{[['Camera source','Raspberry Pi 5'],['Stream state','Waiting for source'],['Latency','-- ms'],['Bitrate','-- Mbps'],['Codec','H.264 planned']].map(([a,b])=><div key={a} className="border-b border-white/[.06] pb-3"><div className="text-[9px] text-slate-600">{a}</div><div className="mt-1 text-[11px] text-slate-300">{b}</div></div>)}</div></Panel><Panel><div className="flex items-center gap-2 text-[10px] font-bold"><Shield size={14} className="text-amber-300"/> CONNECTION NOTE</div><p className="mt-3 text-[10px] leading-6 text-slate-500">Camera streaming is a separate Raspberry Pi network service. It is not carried by the NRL Hexa control link in this preview.</p></Panel></div></div></>}
function RadarPage(){return <><PageHeading eyebrow="PERCEPTION / SPATIAL AWARENESS" title="Radar & mapping" number="03" description="Visual radar workspace for obstacle awareness. Current targets and sweep are illustrative placeholders, not physical sensor readings."/><div className="grid gap-4 xl:grid-cols-[1.25fr_.75fr]"><Panel><SectionTitle eyebrow="360° SCAN VISUALISATION" title="Environment radar" right={<StatusPill color="amber">SIMULATION</StatusPill>}/><RadarPanel/></Panel><div className="space-y-4"><Panel><SectionTitle eyebrow="TARGET REGISTER" title="Detected objects"/><div className="space-y-3">{[['T-01','Front sector','Demo target'],['T-02','Starboard','Demo target'],['T-03','Port sector','Demo target'],['T-04','Rear sector','Demo target']].map(([id,loc,st])=><div key={id} className="flex items-center justify-between rounded-xl border border-white/[.06] bg-white/[.02] p-3"><div><div className="mono text-[9px] text-amber-300">{id}</div><div className="mt-1 text-[10px] text-slate-300">{loc}</div></div><span className="mono text-[8px] text-slate-600">{st}</span></div>)}</div></Panel><Panel><SectionTitle eyebrow="SCAN HARDWARE" title="Scanner status"/><div className="space-y-3 text-[10px]">{[['Sensor input','Not connected'],['Servo angle','--°'],['Coverage','Visual 360°'],['Map output','Not available']].map(([a,b])=><div className="flex justify-between border-b border-white/[.06] pb-3" key={a}><span className="text-slate-500">{a}</span><span className="mono text-slate-300">{b}</span></div>)}</div></Panel></div></div></>}
function TelemetryPage(){return <><PageHeading eyebrow="INTELLIGENCE / SENSOR NETWORK" title="Sensor telemetry" number="04" description="Readouts from the planned Arduino Mega sensor array. Values shown below are sample placeholders until serial telemetry is integrated."/><div className="mb-4 flex items-center justify-between"><div className="mono text-[8px] tracking-[.18em] text-slate-600">SENSOR ARRAY / 06 CHANNELS</div><StatusPill color="amber">SAMPLE DATA · NOT LIVE</StatusPill></div><SensorGrid/><div className="mt-4"><TelemetryChart/></div><Panel className="mt-4"><SectionTitle eyebrow="DATA TRANSPORT" title="Telemetry pipeline"/><div className="grid gap-3 md:grid-cols-3">{[['01','ARDUINO MEGA','Sensor sampling'],['02','RASPBERRY PI 5','USB serial bridge'],['03','COMMAND CENTRE','Wireless dashboard']].map(([n,a,b])=><div className="rounded-xl border border-white/[.07] bg-black/20 p-4" key={n}><div className="mono text-[9px] text-pink-300">{n}</div><div className="mt-3 text-[11px] font-bold">{a}</div><div className="mt-1 text-[9px] text-slate-500">{b}</div></div>)}</div></Panel></>}
function AlertsPage(){return <><PageHeading eyebrow="INTELLIGENCE / EVENT RECORD" title="Alerts & events" number="05" description="A chronological record of system notices, connection states and sensor events. Entries are demonstration data."/><Panel><SectionTitle eyebrow="EVENT STREAM" title="Mission activity log" right={<StatusPill color="amber">PREVIEW LOG</StatusPill>}/><div className="space-y-0">{events.map((e,i)=><div className="relative flex gap-4 border-b border-white/[.06] py-5 last:border-0" key={e.time}><div className="flex flex-col items-center"><span className={cn('mt-1 h-2.5 w-2.5 rounded-full',e.type==='success'?'bg-amber-300':e.type==='warning'?'bg-pink-400':'bg-slate-400')}/>{i!==events.length-1&&<span className="mt-2 w-px flex-1 bg-white/[.08]"/>}</div><div className="flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><div className="text-[12px] font-bold text-slate-200">{e.title}</div><span className="mono text-[8px] text-slate-600">{e.time}</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">{e.detail}</p></div></div>)}</div></Panel></>}
function DiagnosticsPage(){return <><PageHeading eyebrow="SYSTEM / PLATFORM HEALTH" title="Diagnostics" number="06" description="Hardware and communication health checks for the onboard compute, sensor controller and NRL control platform."/><div className="grid gap-4 lg:grid-cols-2">{[{title:'Compute platform',icon:Cpu,rows:[['Raspberry Pi 5','Not connected'],['CPU temperature','-- °C'],['Memory utilisation','-- %'],['Storage','Not reported']]},{title:'Network & communications',icon:Network,rows:[['Wireless link','Not connected'],['Signal strength','-- dBm'],['Video transport','Not configured'],['Telemetry transport','Not configured']]},{title:'Sensor controller',icon:Activity,rows:[['Arduino Mega','Not connected'],['Serial port','Not detected'],['Baud rate','115200 planned'],['Sensor channels','6 planned']]},{title:'Power & safety',icon:BatteryCharging,rows:[['Battery voltage','Not reported'],['Power state','Unknown'],['Fail-safe state','Not verified'],['Emergency stop','Hardware check required']]}].map(card=><Panel key={card.title}><div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-300/[.08] text-amber-300"><card.icon size={18}/></span><h3 className="text-[14px] font-bold">{card.title}</h3></div><div className="space-y-3">{card.rows.map(([a,b])=><div className="flex justify-between border-b border-white/[.06] pb-3" key={a}><span className="text-[10px] text-slate-500">{a}</span><span className="mono text-[9px] text-slate-300">{b}</span></div>)}</div></Panel>)}</div></>}
function ConfigurationPage(){const {connected,url,setUrl,error,lastSeen}=usePi();const [draft,setDraft]=useState(url);useEffect(()=>setDraft(url),[url]);return <><PageHeading eyebrow="SYSTEM / INTEGRATION SETTINGS" title="Configuration" number="07" description="Integration architecture and setup checklist for bringing the dashboard online. No hardware settings are being changed from this preview."/><Panel className="mb-4"><SectionTitle eyebrow="LIVE HARDWARE BRIDGE" title="Raspberry Pi 5 connection" right={<StatusPill color={connected?'green':'amber'}>{connected?'PI CONNECTED':'WAITING FOR PI'}</StatusPill>}/><p className="mb-4 text-[10px] leading-5 text-slate-500">Enter the WebSocket address of the bridge service running on the Raspberry Pi 5. The browser connects directly over your local Wi-Fi network.</p><div className="flex flex-col gap-2 sm:flex-row"><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="ws://192.168.1.50:8765/ws" className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/40 px-3 py-3 font-mono text-[11px] text-slate-200 outline-none focus:border-amber-300/50"/><button onClick={()=>setUrl(draft.trim())} className="rounded-lg border border-amber-300/20 bg-amber-300/10 px-5 py-3 text-[10px] font-bold tracking-wider text-amber-200 hover:bg-amber-300/15">SAVE & CONNECT</button></div><div className="mt-3 flex flex-wrap items-center justify-between gap-2 mono text-[8px] text-slate-600"><span>{error||'Bridge expects JSON telemetry messages.'}</span><span>{lastSeen?`LAST PACKET ${new Date(lastSeen).toLocaleTimeString()}`:'NO TELEMETRY RECEIVED'}</span></div><div className="mt-4 rounded-lg border border-white/[.06] bg-black/30 p-3"><div className="mono mb-2 text-[8px] text-pink-300">EXPECTED MESSAGE FORMAT</div><pre className="overflow-x-auto whitespace-pre text-[9px] leading-5 text-slate-400">{`{"type":"telemetry","ultrasonic_1_cm":25.4,"ultrasonic_2_cm":31.2,"ir_obstacle":"CLEAR","pir_motion":"IDLE","ms1100_raw":245,"ky038_raw":512,"cpu_temp_c":48.2,"cpu_percent":23,"ram_percent":41,"battery_v":7.4}`}</pre></div></Panel><Panel><SectionTitle eyebrow="INTEGRATION ARCHITECTURE" title="System connections"/><div className="grid gap-3 lg:grid-cols-3">{[{n:'01',title:'Video pipeline',desc:'Raspberry Pi camera → video service → wireless network → PC dashboard.',state:'NOT CONFIGURED',icon:Camera},{n:'02',title:'Sensor telemetry',desc:'Arduino Mega → USB serial → Raspberry Pi → dashboard telemetry.',state:'NOT CONFIGURED',icon:Activity},{n:'03',title:'NRL drive link',desc:'Robot driving remains on the existing NRL Hexa control system and OpMode.',state:'SEPARATE CONTROL PATH',icon:Radio}].map(x=><div className="rounded-2xl border border-white/[.08] bg-black/20 p-5" key={x.n}><div className="flex items-center justify-between"><span className="mono text-[9px] text-amber-300">{x.n} / INTEGRATION</span><x.icon size={17} className="text-pink-300"/></div><h3 className="mt-5 text-[13px] font-bold">{x.title}</h3><p className="mt-2 min-h-[58px] text-[10px] leading-6 text-slate-500">{x.desc}</p><div className="mt-4 border-t border-white/[.07] pt-3 mono text-[8px] text-amber-300">{x.state}</div></div>)}</div></Panel><Panel className="mt-4"><SectionTitle eyebrow="PLATFORM PROFILE" title="Current build information"/><div className="grid gap-4 sm:grid-cols-2">{[['Platform','NRL 2K26'],['Team','DPSBE Titans · #174'],['Build','Command Centre UI Preview'],['Operating mode','Offline demonstration'],['Control system','NRL Hexa (independent)'],['Data backend','Not implemented']].map(([a,b])=><div className="border-b border-white/[.06] pb-3" key={a}><div className="text-[9px] text-slate-600">{a}</div><div className="mt-1 text-[11px] text-slate-300">{b}</div></div>)}</div></Panel></>}


function AxonField(){
 const canvasRef=useRef(null)
 useEffect(()=>{
  const canvas=canvasRef.current
  if(!canvas)return
  const ctx=canvas.getContext('2d',{alpha:true})
  let w=0,h=0,raf=0,particles=[],stars=[],mouse={x:-1000,y:-1000},last=0
  const rand=(a,b)=>a+Math.random()*(b-a)
  const resize=()=>{
   const dpr=Math.min(window.devicePixelRatio||1,1.6)
   w=window.innerWidth;h=window.innerHeight
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
   ctx.setTransform(dpr,0,0,dpr,0,0)
   const count=Math.min(11500,Math.max(6200,Math.floor(w*h/125)))
   particles=Array.from({length:count},()=>{
    const u=Math.random()*Math.PI*2,v=Math.random()*Math.PI*2
    return {u,v,phase:rand(0,Math.PI*2),size:rand(.48,1.75),speed:rand(.000025,.00009),tone:Math.random()}
   })
   stars=Array.from({length:Math.floor(w*h/2200)},()=>({x:Math.random()*w,y:Math.random()*h,r:rand(.25,.8),a:rand(.08,.32),p:rand(0,6.28)}))
  }
  const onMove=e=>{mouse.x=e.clientX;mouse.y=e.clientY}
  const draw=t=>{
   const dt=Math.min((t-last)/1000||0,.04);last=t
   ctx.clearRect(0,0,w,h)
   // faint atmospheric light behind the particle sculpture
   const cx=w*.55,cy=h*.49,scale=Math.min(w*.56,h*.78)
   const halo=ctx.createRadialGradient(cx,cy,scale*.04,cx,cy,scale*1.55)
   halo.addColorStop(0,'rgba(231,185,94,.13)');halo.addColorStop(.48,'rgba(255,21,159,.075)');halo.addColorStop(1,'rgba(0,0,0,0)')
   ctx.fillStyle=halo;ctx.fillRect(0,0,w,h)
   for(const s of stars){
    const a=s.a*(.72+.28*Math.sin(t*.0005+s.p))
    ctx.fillStyle=`rgba(230,218,198,${a})`;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()
   }
   const rot=t*.000075
   // Sculpted, twisted torus cloud. Multiple soft shells create depth and volume.
   for(const p of particles){
    const u=p.u+rot*(p.tone>.5?1:-.72)
    const v=p.v+Math.sin(t*.00017+p.phase)*.055
    const tube=.24*Math.cos(v)
    const ring=.73+tube
    let x=ring*Math.cos(u), y=ring*Math.sin(u)*.78, z=.31*Math.sin(v)+.13*Math.sin(u*2+v)
    const twist=u*.42
    const xx=x*Math.cos(twist)-z*Math.sin(twist)
    const zz=x*Math.sin(twist)+z*Math.cos(twist)
    const perspective=1.12/(1.45-zz*.22)
    const px=cx+(xx*Math.cos(.18)-y*Math.sin(.18))*scale*perspective
    const py=cy+(xx*Math.sin(.18)+y*Math.cos(.18))*scale*perspective
    const dx=px-mouse.x,dy=py-mouse.y,dist=Math.hypot(dx,dy)
    const influence=dist<125?(1-dist/125):0
    const ripple=influence*7
    const sx=px+(dist>0?dx/dist*ripple:0),sy=py+(dist>0?dy/dist*ripple:0)
    const depth=.55+Math.max(0,Math.min(1,(zz+1)/2))*.45
    const pulse=.62+.38*Math.sin(t*.0008+p.phase)
    const alpha=(.24+p.tone*.43)*depth*pulse
    const color=p.tone<.58?'231,185,94':p.tone<.88?'255,28,153':'192,166,255'
    ctx.fillStyle=`rgba(${color},${alpha})`
    ctx.beginPath();ctx.arc(sx,sy,p.size*depth,0,Math.PI*2);ctx.fill()
   }
   // Delicate orbit arcs, kept very low contrast for a background treatment.
   ctx.save();ctx.translate(cx,cy);ctx.rotate(-.19+Math.sin(t*.00012)*.035)
   ctx.strokeStyle='rgba(231,185,94,.13)';ctx.lineWidth=1.25
   for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(0,0,scale*(.76+i*.11),scale*(.29+i*.055),i*.09,0,Math.PI*2);ctx.stroke()}
   ctx.restore()
   raf=requestAnimationFrame(draw)
  }
  resize();window.addEventListener('resize',resize);window.addEventListener('pointermove',onMove,{passive:true})
  raf=requestAnimationFrame(draw)
  return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',onMove)}
 },[])
 return <canvas ref={canvasRef} className="axon-field axon-field-global" aria-hidden="true"/>
}

function LeanBackView({clock,onExit}) {
  const compactSensors=[['ULTRASONIC 01','-- cm'],['ULTRASONIC 02','-- cm'],['IR OBSTACLE','CLEAR*'],['PIR MOTION','IDLE*'],['MS1100 VOC','-- RAW'],['KY-038 AUDIO','-- RAW']]
  const health=[['NRL HEXA','AWAITING LINK'],['RASPBERRY PI 5','NOT CONNECTED'],['ARDUINO MEGA','NOT CONNECTED'],['VIDEO STREAM','NOT CONNECTED']]
  return <div className="leanback-screen">
    <header className="leanback-header">
      <div className="flex min-w-0 items-center gap-3"><TitansMark size={42}/><div><div className="text-[13px] font-extrabold tracking-[.19em]">DPSBE TITANS</div><div className="mono text-[8px] tracking-[.25em] text-amber-300">NRL 2K26 · TEAM 174</div></div><span className="mx-2 hidden h-8 w-px bg-white/10 sm:block"/><img src={brandImage('nrl-logo.png')} className="hidden h-8 w-auto max-w-[115px] object-contain sm:block" alt="NRL"/></div>
      <div className="flex items-center gap-3"><span className="leanback-live"><i/> PREVIEW MODE</span><span className="mono text-[11px] text-slate-300">{clock}</span><button onClick={onExit} className="leanback-exit"><X size={14}/> EXIT LEAN-BACK</button></div>
    </header>
    <div className="leanback-title"><div className="leanback-title-copy"><div className="mono text-[8px] tracking-[.3em] text-pink-300">MISSION CONTROL / FULL-SCREEN OVERVIEW</div><h1>COMMAND <span>OVERVIEW</span></h1><div className="mono mt-2 text-[7px] tracking-[.2em] text-slate-600">PERCEPTION · SPATIAL INTELLIGENCE · TELEMETRY</div></div><div className="axon-caption"><span>AXON / FIELD STUDY 07</span><b>PARTICLE MORPHOLOGY</b></div><div className="leanback-title-note mono text-[8px] tracking-[.2em] text-slate-500">ALL SYSTEMS AT A GLANCE <b>·</b> SAMPLE DATA</div></div>
    <div className="leanback-metrics">{health.map(([label,value],i)=><div className="leanback-metric" key={label}><div className="mono text-[8px] tracking-[.16em] text-slate-500">{label}</div><div className={i===0?'metric-pink':'metric-gold'}>{value}</div><div className="metric-foot">{['EXISTING CONTROL LINK','ONBOARD COMPUTE','SENSOR CONTROLLER','CAMERA PIPELINE'][i]}</div></div>)}</div>
    <div className="leanback-grid">
      <section className="leanback-card camera-card"><div className="leanback-card-head"><div><span className="mono text-[8px] tracking-[.2em] text-pink-300">01 / PERCEPTION</span><h2>FORWARD CAMERA</h2></div><StatusPill color="amber">AWAITING PI STREAM</StatusPill></div><div className="leanback-camera"><div className="camera-crosshair"/><div className="camera-placeholder"><Camera size={27}/><strong>VIDEO FEED UNAVAILABLE</strong><span>Connect Raspberry Pi camera service</span></div><div className="camera-meta mono">CAM-01 / 1080P TARGET <span>60 FPS TARGET</span></div></div><div className="leanback-foot"><span>TRANSPORT <b>WEBRTC PLANNED</b></span><span>LATENCY <b>-- MS</b></span><span>BITRATE <b>-- MBPS</b></span></div></section>
      <section className="leanback-card radar-card"><div className="leanback-card-head"><div><span className="mono text-[8px] tracking-[.2em] text-pink-300">02 / SPATIAL AWARENESS</span><h2>360° RADAR</h2></div><StatusPill color="amber">SIMULATED</StatusPill></div><div className="leanback-radar"><svg viewBox="0 0 100 100"><defs><radialGradient id="lbGlow"><stop offset="0" stopColor="#d7ad57" stopOpacity=".14"/><stop offset="1" stopColor="#d7ad57" stopOpacity="0"/></radialGradient><linearGradient id="lbBeam"><stop offset="0" stopColor="#ff168f" stopOpacity=".02"/><stop offset="1" stopColor="#e8bb62" stopOpacity=".42"/></linearGradient></defs><circle cx="50" cy="50" r="47" fill="url(#lbGlow)" stroke="#d9b15f" strokeOpacity=".35" strokeWidth=".4"/><g fill="none" stroke="#d9b15f" strokeOpacity=".3" strokeWidth=".35"><circle cx="50" cy="50" r="12"/><circle cx="50" cy="50" r="24"/><circle cx="50" cy="50" r="36"/><path d="M3 50H97M50 3V97M17 17L83 83M83 17L17 83"/></g><g fill="#e8d6ad" fontSize="3" fontFamily="monospace"><text x="48" y="5">N</text><text x="94" y="51">E</text><text x="48" y="98">S</text><text x="3" y="51">W</text></g>{[[29,30],[68,25],[75,63],[34,72],[56,44]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="1.5" fill={i===2?'#ff168f':'#e8bb62'}/ >)}<g className="radar-rotor"><path d="M50 50L50 4A46 46 0 0 1 82.5 17.5Z" fill="url(#lbBeam)"/><path d="M50 50L50 4" stroke="#f2d58e" strokeWidth=".7"/></g><circle cx="50" cy="50" r="2.5" fill="#ff168f"/></svg></div><div className="radar-stats"><div><b>360°</b><span>COVERAGE</span></div><div><b>05</b><span>DEMO TARGETS</span></div><div><b>4 m</b><span>DISPLAY RANGE</span></div></div></section>
      <section className="leanback-card sensor-card"><div className="leanback-card-head"><div><span className="mono text-[8px] tracking-[.2em] text-pink-300">03 / INTELLIGENCE</span><h2>SENSOR TELEMETRY</h2></div><span className="mono text-[8px] text-amber-300">6 CHANNELS · SAMPLE</span></div><div className="leanback-sensors">{compactSensors.map(([a,b],i)=><div key={a}><span>{a}</span><b className={i%2?'pink-value':'gold-value'}>{b}</b></div>)}</div><div className="sensor-note">* IR and PIR labels are illustrative states, not live readings.</div></section>
      <section className="leanback-card activity-card"><div className="leanback-card-head"><div><span className="mono text-[8px] tracking-[.2em] text-pink-300">04 / PLATFORM HEALTH</span><h2>SYSTEM STATUS</h2></div><StatusPill color="amber">OFFLINE PREVIEW</StatusPill></div><div className="health-list">{[['NRL command link','Awaiting connection'],['Video pipeline','Not configured'],['Sensor transport','Not configured'],['Power diagnostics','No data reported'],['Emergency stop','Hardware check required']].map(([a,b])=><div key={a}><span>{a}</span><b>{b}</b></div>)}</div><div className="activity-strip"><span className="mono text-[8px] tracking-[.18em] text-pink-300">RECENT EVENTS</span>{events.slice(0,2).map(e=><div key={e.time}><i/><span>{e.title}</span><time>{e.time}</time></div>)}</div></section>
    </div>
    <footer className="leanback-footer"><span>DPSBE TITANS · NRL 2K26</span><span>NRL HEXA DRIVE CONTROL REMAINS SEPARATE</span><span>DEMO TARGETS & VALUES ARE NOT LIVE HARDWARE DATA</span></footer>
  </div>
}

function App(){
 const [loading,setLoading]=useState(true),[active,setActive]=useState('overview'),[menuOpen,setMenuOpen]=useState(false),[leanBack,setLeanBack]=useState(false)
 const [clock,setClock]=useState(()=>new Date().toLocaleTimeString('en-GB',{hour12:false}))
 const [piUrl,setPiUrl]=useState(()=>localStorage.getItem('titans_pi_ws')||'')
 const [piConnected,setPiConnected]=useState(false),[piData,setPiData]=useState({}),[piHistory,setPiHistory]=useState([]),[piError,setPiError]=useState('Configure the Raspberry Pi bridge address.'),[piLastSeen,setPiLastSeen]=useState(null)
 useEffect(()=>{const t=window.setTimeout(()=>setLoading(false),9000);return()=>window.clearTimeout(t)},[])
 useEffect(()=>{
  if(!piUrl){setPiConnected(false);setPiError('Configure the Raspberry Pi bridge address.');return}
  let ws, retry, stopped=false
  try{
   ws=new WebSocket(piUrl)
   ws.onopen=()=>{setPiConnected(true);setPiError('Connected · waiting for telemetry packet.')}
   ws.onmessage=(event)=>{try{const packet=JSON.parse(event.data);if(packet.type==='telemetry'||packet.type==='status'||!packet.type){setPiData(prev=>({...prev,...packet}));setPiLastSeen(Date.now());setPiError('Live telemetry stream active.');setPiHistory(prev=>[...prev.slice(-39),{time:new Date().toLocaleTimeString('en-GB'),...packet}])}}catch{setPiError('Received an invalid JSON packet from the Pi bridge.')}}
   ws.onerror=()=>setPiError('Connection error · check the Pi IP, port and Wi-Fi network.')
   ws.onclose=()=>{setPiConnected(false);if(!stopped){setPiError('Disconnected · retrying in 3 seconds.');retry=window.setTimeout(connectAgain,3000)}}
  }catch{setPiError('Could not open WebSocket connection.')}
  function connectAgain(){if(!stopped){try{ws=new WebSocket(piUrl);ws.onopen=()=>{setPiConnected(true);setPiError('Connected · waiting for telemetry packet.')};ws.onmessage=(event)=>{try{const packet=JSON.parse(event.data);setPiData(prev=>({...prev,...packet}));setPiLastSeen(Date.now());setPiHistory(prev=>[...prev.slice(-39),{time:new Date().toLocaleTimeString('en-GB'),...packet}]);setPiError('Live telemetry stream active.')}catch{}};ws.onerror=()=>setPiError('Connection error · check the Pi IP, port and Wi-Fi network.');ws.onclose=()=>{setPiConnected(false);retry=window.setTimeout(connectAgain,3000)}}catch{retry=window.setTimeout(connectAgain,3000)}}}
  return()=>{stopped=true;window.clearTimeout(retry);if(ws){ws.onclose=null;ws.close()}}
 },[piUrl])
 const setPiUrlAndSave=(value)=>{setPiUrl(value);if(value)localStorage.setItem('titans_pi_ws',value);else localStorage.removeItem('titans_pi_ws')}
 const piContext={connected:piConnected,data:piData,history:piHistory,url:piUrl,setUrl:setPiUrlAndSave,error:piError,lastSeen:piLastSeen}

 useEffect(()=>{const t=window.setInterval(()=>setClock(new Date().toLocaleTimeString('en-GB',{hour12:false})),1000);return()=>window.clearInterval(t)},[])
 const current=navItems.find(x=>x.key===active)||navItems[0]
 const go=(key)=>{setActive(key);window.scrollTo({top:0,behavior:'smooth'})}
 const page=active==='overview'?<OverviewPage go={go}/>:active==='camera'?<CameraPage/>:active==='radar'?<RadarPage/>:active==='telemetry'?<TelemetryPage/>:active==='alerts'?<AlertsPage/>:active==='diagnostics'?<DiagnosticsPage/>:<ConfigurationPage/>
 return <PiContext.Provider value={piContext}><AxonField/>{loading&&<LoadingScreen/>}{leanBack?<LeanBackView clock={clock} onExit={()=>setLeanBack(false)}/>:<div className="app-shell min-h-screen text-slate-100 lg:flex"><Sidebar active={active} setActive={go} open={menuOpen} setOpen={setMenuOpen}/><main className="min-w-0 flex-1"><header className="topbar sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-white/[.08] px-4 backdrop-blur-2xl sm:px-8"><div className="flex items-center gap-4"><button className="text-slate-400 lg:hidden" onClick={()=>setMenuOpen(true)}><Menu size={20}/></button><div className="sm:hidden"><BrandStrip/></div><div className="hidden sm:block"><div className="mono text-[8px] tracking-[.24em] text-slate-600">TITANS COMMAND CENTRE / {current.group}</div><div className="mt-1 text-[12px] font-bold">{current.label}</div></div></div><div className="flex items-center gap-3"><button onClick={()=>setLeanBack(true)} className="leanback-toggle"><Maximize2 size={13}/> LEAN-BACK MODE</button><div className="hidden items-center gap-2 sm:flex"><span className="pulse-dot h-1.5 w-1.5 rounded-full bg-amber-300"/><span className="mono text-[8px] tracking-[.14em] text-slate-500">OFFLINE PREVIEW</span></div><div className="flex items-center gap-2 text-slate-500"><Clock3 size={12}/><span className="mono text-[9px]">{clock}</span></div><div className="grid h-9 w-9 place-items-center rounded-xl border border-amber-300/15 bg-amber-300/[.05] text-amber-300"><Radio size={15}/></div></div></header><div className="mx-auto max-w-[1600px] p-4 sm:p-7 xl:p-10" key={active}><div className="page-enter">{page}</div><Footer/></div></main></div>}</PiContext.Provider>
}
export default App
