export const COLOR_KEYS = ['gold','blue','green','purple','orange','red'];

export const COLOR_CSS = {
  gold:'var(--gold)', blue:'var(--blue)', green:'var(--green)',
  purple:'var(--purple)', orange:'var(--orange)', red:'var(--red)', cream:'var(--cream)',
};

export const COLOR_HEX_DARK = {
  gold:'#D4A574', blue:'#6B9FCC', green:'#5A9E6F',
  purple:'#9B7FCC', orange:'#CC9B5A', red:'#CC6B6B', cream:'#E8DDD0',
};

export const COLOR_HEX_LIGHT = {
  gold:'#A07848', blue:'#4A7DA8', green:'#3D7A50',
  purple:'#7A5EA8', orange:'#A87A3D', red:'#A84A4A', cream:'#2D2820',
};

export const DEFAULT_NODES = [
  { id:"core", x:440, y:300, w:210, h:82, label:["LIMINAL","ALCHEMY OS"], type:"core", colorKey:"gold",
    detail:{ title:"Operating System", type:"Sistema Central", desc:"Sistema nervioso central de la consultora. Dos seniors, herramientas AI, procesos asíncronos.",
      items:["Asincronía primero","AI como tercer socio","Documentación como cultura","Calidad sobre velocidad"] }},
  { id:"structure", x:155, y:110, w:175, h:64, label:["Estructura","& Roles"], type:"pillar", colorKey:"blue",
    detail:{ title:"Estructura & Roles", type:"Pilar", desc:"Modelo de ownership flexible con Lead/Support rotativo por proyecto.",
      items:["Lead: relación con cliente, 60-70% horas","Support: research y producción, 30-40%","RACI por entregable","Handoff asincrónico documentado"] }},
  { id:"rituals", x:745, y:110, w:175, h:64, label:["Rituales","& Cadencias"], type:"pillar", colorKey:"green",
    detail:{ title:"Rituales & Cadencias", type:"Pilar", desc:"Los mínimos rituales sagrados para mantener alineación sin perder foco.",
      items:["Weekly Sync — 45 min, lunes","Async Check-in — miércoles, 5 min","Finance Review — quincenal, 30 min","Strategy Day — mensual, 3 hrs"] }},
  { id:"notion", x:95, y:465, w:175, h:64, label:["Notion","Hub Central"], type:"pillar", colorKey:"purple",
    detail:{ title:"Arquitectura Notion", type:"Pilar", desc:"6 databases interrelacionadas como sistema nervioso operativo.",
      items:["Projects DB — status, fees, deadlines","Tasks DB — owner, prioridad, due date","CRM — pipeline y revenue tracking","Knowledge Base — frameworks y cases","Content Calendar — thought leadership","Finances — facturación y cobros"] }},
  { id:"ai", x:800, y:465, w:175, h:64, label:["AI","Workflows"], type:"pillar", colorKey:"orange",
    detail:{ title:"AI Workflows", type:"Pilar", desc:"Claude y herramientas AI integradas en cada fase del proyecto.",
      items:["Deep Research: 4-6h ahorro/proyecto","Transcription Analysis: 1-2h/reunión","Strategy Sparring: hipótesis testing","Brand OS: 4-layer prompt architecture","MCP: Notion + Drive + Calendar + Canva"] }},
  { id:"workflows", x:440, y:580, w:175, h:64, label:["Playbooks","de Proyecto"], type:"pillar", colorKey:"red",
    detail:{ title:"Playbooks por Tipo", type:"Pilar", desc:"Workflows estandarizados para cada tipo de proyecto frecuente.",
      items:["Pitch/Propuesta: 1-2 semanas","Brand Strategy: 4-8 semanas","Brand OS: 2-3 semanas (add-on)","Retainer: ongoing mensual"] }},
  { id:"lead", x:15, y:215, w:145, h:50, label:["Project Lead"], type:"detail", colorKey:"blue",
    detail:{ title:"Rol: Project Lead", type:"Componente", desc:"Dueño de la relación con el cliente y la dirección estratégica.",
      items:["Define brief y approach","Revisa y aprueba entregables","Lidera presentaciones","60-70% de horas del proyecto"] }},
  { id:"support", x:295, y:38, w:150, h:50, label:["Project Support"], type:"detail", colorKey:"blue",
    detail:{ title:"Rol: Project Support", type:"Componente", desc:"Ejecuta research, producción y aporta perspectiva crítica.",
      items:["Research y análisis","Borradores y materiales","Review crítico","Backup en reuniones"] }},
  { id:"weekly", x:665, y:28, w:140, h:50, label:["Weekly Sync"], type:"detail", colorKey:"green",
    detail:{ title:"Weekly Sync — 45 min", type:"Componente", desc:"Estructura fija, sagrada, nunca más de 45 minutos.",
      items:["Wins & flags (5 min)","Projects review (15 min)","Pipeline & BD (10 min)","Prioridades semana (10 min)","Housekeeping (5 min)"] }},
  { id:"stratday", x:920, y:215, w:145, h:50, label:["Strategy Day"], type:"detail", colorKey:"green",
    detail:{ title:"Strategy Day — Mensual, 3 hrs", type:"Componente", desc:"Pensar en grande: posicionamiento, ofertas, pricing.",
      items:["Revisión de posicionamiento","Evaluación de ofertas y pricing","Pipeline a largo plazo","Tool & Process Audit"] }},
  { id:"projects_db", x:5, y:395, w:135, h:50, label:["Projects DB"], type:"detail", colorKey:"purple",
    detail:{ title:"Database: Projects", type:"Componente", desc:"Cada proyecto con tracking completo de status y economics.",
      items:["Status flow: Prospect → Active → Completed","Board view + Timeline view","Filtros por Lead y por Status"] }},
  { id:"tasks_db", x:5, y:550, w:135, h:50, label:["Tasks DB"], type:"detail", colorKey:"purple",
    detail:{ title:"Database: Tasks", type:"Componente", desc:"Tareas vinculadas a proyectos con ownership claro.",
      items:["Máx 3 In Progress por persona","My Tasks + This Week views","Linked a Projects DB"] }},
  { id:"claude", x:920, y:390, w:145, h:50, label:["Claude + MCP"], type:"detail", colorKey:"orange",
    detail:{ title:"Claude como Tercer Socio", type:"Componente", desc:"Conectado via MCP a Notion, Drive, Calendar, Canva.",
      items:["Prompt Library en Notion","System prompts por cliente","Deep Research para landscapes","Transcription analysis automático"] }},
  { id:"brandos", x:935, y:550, w:140, h:50, label:["Brand OS"], type:"detail", colorKey:"orange",
    detail:{ title:"Brand OS — 4 Layers", type:"Componente", desc:"Framework para que AI genere contenido on-brand sin modelo custom.",
      items:["Identity Layer: valores y personalidad","Pattern Layer: estructuras y formatos","Memory Layer: few-shot examples","Boundary Layer: guardrails"] }},
  { id:"pitch", x:310, y:680, w:135, h:50, label:["Pitch Flow"], type:"detail", colorKey:"red",
    detail:{ title:"Pitch / Propuesta — 10 días", type:"Componente", desc:"Workflow estándar para propuestas comerciales.",
      items:["Brief interno → Research (Claude)","Estrategia + sparring","Deck (Claude + Canva)","Rehearsal + Presentación"] }},
  { id:"brandstrat", x:610, y:680, w:150, h:50, label:["Brand Strategy"], type:"detail", colorKey:"red",
    detail:{ title:"Brand Strategy — 4-8 semanas", type:"Componente", desc:"Proyecto completo de estrategia de marca.",
      items:["Discovery + entrevistas","Análisis + insights + framework","Plataforma + tono de voz","Deck + Brand Book","Brand OS (si aplica)"] }},
  { id:"metrics", x:455, y:170, w:160, h:54, label:["Métricas","& KPIs"], type:"metrics", colorKey:"cream",
    detail:{ title:"Métricas & Governance", type:"Governance", desc:"Lo que medimos, lo mejoramos. Solo lo que importa.",
      items:["Revenue mensual vs target","3-4 proyectos activos","Pipeline: 2-3x revenue","Win rate > 40%","AI hours > 30% del total","Client retention > 60%"] }},
];

export const DEFAULT_CONNS = [
  { from:"core", to:"structure" }, { from:"core", to:"rituals" },
  { from:"core", to:"notion" }, { from:"core", to:"ai" },
  { from:"core", to:"workflows" }, { from:"core", to:"metrics" },
  { from:"structure", to:"lead" }, { from:"structure", to:"support" },
  { from:"rituals", to:"weekly" }, { from:"rituals", to:"stratday" },
  { from:"notion", to:"projects_db" }, { from:"notion", to:"tasks_db" },
  { from:"ai", to:"claude" }, { from:"ai", to:"brandos" },
  { from:"workflows", to:"pitch" }, { from:"workflows", to:"brandstrat" },
  { from:"claude", to:"notion", dashed:true },
  { from:"tasks_db", to:"workflows", dashed:true },
  { from:"weekly", to:"metrics", dashed:true },
];
