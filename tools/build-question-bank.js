// Builds docs/Cesars-Garage-Question-Bank.docx from the question data inside index.html.
// Usage: npm install && npm run question-bank
const fs=require("fs"),path=require("path"),vm=require("vm");
const ROOT=path.join(__dirname,"..");
const OUT=path.join(ROOT,"docs","Cesars-Garage-Question-Bank.docx");

// The game keeps all scenario data between `const THEMES=` and the AUDIO section marker.
function loadData(){
 const html=fs.readFileSync(path.join(ROOT,"index.html"),"utf8");
 const a=html.indexOf("const THEMES="),b=html.indexOf("/* ================= AUDIO");
 if(a<0||b<0)throw new Error("Couldn't find the data section in index.html (looked for `const THEMES=` and the AUDIO marker).");
 const names="THEMES,CARS,TOOLS,PROCS,ORDERS,NEW_ORDERS,GAG,ANDREW,EXTRA_ORDERS,ALL_ORDERS,DEFECTS,DECOYS,MODULES,HOT_INFO,BOOM_TXT";
 return vm.runInNewContext(html.slice(a,b)+"\n;({"+names+"})",{});
}
const D=loadData();
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,ShadingType,BorderStyle,AlignmentType,HeadingLevel,LevelFormat,PageBreak,Footer,PageNumber}=require("docx");

const FONT="Arial",INK="1D2A3A",MUTED="5B6573",ACCENT="1D3470",ROWBG="F3F5F7",HEADBG="E4E9F0";
const W=12240-2*1080; // letter, 0.75in margins
const run=(t,o={})=>new TextRun({text:String(t),font:FONT,size:o.size||20,bold:o.bold,italics:o.it,color:o.color||INK});
const P=(c,o={})=>new Paragraph({children:Array.isArray(c)?c:[run(c,o)],keepNext:o.keepNext,keepLines:true,spacing:{before:o.before||0,after:o.after==null?80:o.after,line:o.line||276},alignment:o.align,numbering:o.num?{reference:"bul",level:0}:undefined});
const H1=t=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[run(t,{size:30,bold:true,color:ACCENT})],pageBreakBefore:false});
const H2=t=>new Paragraph({heading:HeadingLevel.HEADING_2,children:[run(t,{size:24,bold:true,color:ACCENT})]});
const H3=t=>new Paragraph({heading:HeadingLevel.HEADING_3,children:[run(t,{size:21,bold:true})]});
const border={style:BorderStyle.SINGLE,size:4,color:"C9D1D9"};
const borders={top:border,bottom:border,left:border,right:border};
function cell(content,w,o={}){const kids=(Array.isArray(content)?content:[content]).map(c=>typeof c==="string"?P(c,{after:40,bold:o.bold,color:o.color,size:o.size,keepNext:o.kn}):c);
 return new TableCell({children:kids,width:{size:w,type:WidthType.DXA},borders,shading:o.fill?{type:ShadingType.CLEAR,color:"auto",fill:o.fill}:undefined,margins:{top:70,bottom:70,left:110,right:110},columnSpan:o.span});}
function table(rows,widths){return new Table({width:{size:widths.reduce((a,b)=>a+b,0),type:WidthType.DXA},columnWidths:widths,rows});}
const bullets=items=>items.map(t=>new Paragraph({children:Array.isArray(t)?t:[run(t)],numbering:{reference:"bul",level:0},spacing:{after:40,line:264}}));

const KIND={mcq:"Multiple choice",spec:"Spec-sheet lookup (multiple choice)",tool:"Tool pick",find:"Find it in the shop (click in 3D)",order:"Sequence",lug:"Lug-nut pattern",proc:"Safety procedure (choose steps in order)",inspect:"Walk-around inspection (click defects on the truck)"};
const MINI_NAME={micrometer:"Minigame: outside micrometer",dial:"Minigame: dial indicator",refract:"Minigame: refractometer",gauge:"Minigame: tire pressure gauge",torque:"Minigame: click-type torque wrench",meter:"Minigame: multimeter setup",feeler:"Minigame: feeler gauge",pump:"Minigame: cooling system pressure tester"};
const kind=t=>t.type==="mini"?MINI_NAME[t.mini]:KIND[t.type];
const modName=id=>D.THEMES[id];
const DIAL={vdc:"DC volts (V⎓)",vac:"AC volts",ohm:"Ohms",adc:"DC amps (A⎓)",off:"Off"},JACK={"10a":"10 A jack",vo:"V/Ω jack"};

function taskRows(t,wo){
 const car=D.CARS[wo.car];const R=[];const add=(k,v)=>R.push([k,v]);
 const modules=[modName(t.theme)].concat((t.also||[]).map(modName)).concat(t.measure?["Measuring instruments"]:[]).concat(t.type==="tool"?["Measuring instruments"]:[]);
 add("Module(s)",[...new Set(modules)].join(" · "));
 add("Type",kind(t));
 if(t.type==="mcq"||t.type==="spec"){
  add("Question",t.q);
  if(t.screen)add("Data shown on screen",t.screen.map(r=>r.join("  |  ")).join("\n"));
  if(t.type==="spec"||t.spec)add("Uses spec sheet","Yes (see spec sheet above)");
  add("Correct answer",t.options[0]);
  add("Other options",t.options.slice(1).map((o,i)=>`${i+1}. ${o}`).join("\n"));
  add("Explanation shown",t.why);
 } else if(t.type==="tool"){
  add("Question",t.q);add("Correct tool",D.TOOLS[t.answer].n);
  add("Other tools offered",t.pool.map(id=>D.TOOLS[id].n).join(", "));
  if(t.wrongWhy)add("Feedback on wrong picks",Object.entries(t.wrongWhy).map(([k,v])=>`${D.TOOLS[k].n}: ${v}`).join("\n"));
  add("Explanation shown",t.why);
 } else if(t.type==="find"){
  add("Question",t.q);add("Correct item",D.HOT_INFO[t.answer][0]);
  add("Other clickable items",Object.keys(D.HOT_INFO).filter(k=>k!==t.answer).map(k=>D.HOT_INFO[k][0]).join(", "));
  add("Explanation shown",t.why);
 } else if(t.type==="order"){
  add("Question",t.q);add("Correct sequence",t.items.join(" → "));add("Explanation shown",t.why);
 } else if(t.type==="lug"){
  add("Question",t.q);add("Correct answer","Star (criss-cross) pattern: each nut is followed by one across the hub, never its neighbour. Any star sequence is accepted.");add("Explanation shown",t.why);
 } else if(t.type==="proc"){
  const P_=D.PROCS[t.proc];add("Procedure",P_.title+". "+P_.intro);
  const good=P_.actions.filter(a=>!a.wrong);add("Correct steps, in order",good.map((a,i)=>`${i+1}. ${a.label}`).join("\n"));
  const traps=[];P_.actions.forEach(a=>{if(a.wrong)traps.push(`Trap option: "${a.label}" → ${a.wrong} (−10 points)`);(a.gates||[]).forEach(g=>{if(g.boom)traps.push(`"${a.label}" before "${P_.actions.find(x=>x.id===g.need).label}" → safety incident: ${D.BOOM_TXT[g.boom][0].toLowerCase()} (costs a hard hat)`);});});
  add("Traps and incidents",[...new Set(traps)].join("\n"));
  add("Rule shown after",P_.rule);
  if(t.proc==="lift")add("Note","Full procedure only in Health & safety shifts and once per free-play shift. Elsewhere Cesar lifts the car automatically.");
 } else if(t.type==="inspect"){
  add("Question",t.q);add("Safety defects to find (all 6)",Object.values(D.DEFECTS).map(d=>d.label).join("\n"));
  add("Cosmetic decoys (cost points)",Object.values(D.DECOYS).map(d=>d.label).join(", "));add("Explanation shown",t.why);
 } else if(t.type==="mini"){
  add("Question",t.q);
  const m=t.mini;
  if(m==="micrometer"){add("What's randomized",`Reading between ${t.lo.toFixed(2)} and ${t.hi.toFixed(2)} mm on a 0–25 mm metric micrometer (0.5 mm sleeve, 0.01 mm thimble). New value every attempt.`);add("Correct answer","The displayed reading, ±0.01 mm. Two tries; a hint appears after the first miss.");add("Explanation shown",`Breaks down sleeve + thimble for the value shown, then compares it with the ${t.min.toFixed(1)} mm minimum thickness: below it, replace the rotor.`);}
  if(m==="dial"){add("What's randomized","Needle stops between 0.02 and 0.11 mm (0.01 mm graduations).");add("Correct answer","The displayed value, ±0.004 mm. Two tries.");add("Explanation shown",`Counts graduations, then compares with the ${t.max.toFixed(2)} mm runout limit. Over the limit: clean the hub face and check hub runout before resurfacing or replacing.`);}
  if(m==="refract"){add("What's randomized","Freeze point of −14, −18, −22, −26, −30, −34, −36, −38 or −40 °C on the ethylene glycol scale (2 °C graduations).");add("Correct answer","The displayed value, ±1 °C (the minus sign is optional). Two tries.");add("Explanation shown","Weaker than about −37 °C: correct the mix or replace the coolant. Close to −37 °C: protection is fine.");}
  if(m==="gauge"){add("What's randomized",`Pressure between ${t.lo} and ${t.hi} kPa in 10 kPa steps (0–400 kPa dial, labels every 50).`);add("Correct answer","The displayed value, ±5 kPa. Two tries.");add("Explanation shown",`Compares the reading with the ${t.placard} kPa placard pressure (cold tires) and says how much to add or let out.`);}
  if(m==="torque"){add("Task","Set the handle with the main scale (10 N·m steps) and thimble (1 N·m) to the spec-sheet torque, then lock it.");add("Correct answer",`${t.target} N·m (lug nut torque on the spec sheet)`);add("Explanation shown","Main scale at the thimble edge plus thimble number. Back the wrench to its lowest setting before storing it.");}
  if(m==="meter"){const sc=t.scen;add("Task","Set the dial, choose the red-lead jack, and choose parallel or series, then take the reading.");add("Correct setup",`${DIAL[sc.dial]}, red lead in the ${JACK[sc.jack]}, connected in ${sc.conn}. Meter then reads ${sc.reading}.`);add("Special case","DC amps on the 10 A jack connected in parallel blows the meter's fuse (spark animation, no hard hat lost).");add("Explanation shown",t.why);}
  if(m==="feeler"){add("What's randomized",`Plug gap of ${(t.gapSpec-0.2).toFixed(1)} to ${(t.gapSpec+0.2).toFixed(1)} mm in 0.1 mm steps. Student tries blades (0.7–1.3 mm) and gets feel feedback: loose, slight drag, or won't go in.`);add("Correct answer","The blade with a slight drag. Two tries.");add("Explanation shown",`Compares with the ${t.gapSpec.toFixed(1)} mm spec. If off: bend only the ground strap, and check the OEM, since many fine-wire iridium plugs shouldn't be re-gapped.`);}
  if(m==="pump"){add("Task",`Pump to the ${t.cap} kPa cap rating, hold two minutes, then decide.`);add("What's randomized","70% chance the system leaks (needle drops about 45 kPa), 30% it holds.");add("Correct answer","\"There's a leak\" if the needle dropped, \"no external leak\" if it held. Pumping about 35 kPa past the cap rating blows the hose off.");add("Explanation shown","Leak: check heater core, water pump weep hole, then run a combustion leak test. Holds: run a combustion leak (block) test if coolant still disappears.");}
 }
 return R;
}

function taskTable(t,wo){const rows=taskRows(t,wo);const w1=2300,w2=W-w1;
 const head=new TableRow({cantSplit:true,children:[cell([P([run(t.tid,{bold:true,color:"FFFFFF"}),run("   "+t.label,{bold:true,color:"FFFFFF"})],{after:0,keepNext:true})],W,{fill:ACCENT,span:2})]});
 const body=rows.map(([k,v],i)=>new TableRow({cantSplit:true,children:[cell(k,w1,{bold:true,fill:ROWBG,size:18,kn:true}),cell(String(v).split("\n").map(line=>P(line,{after:30,keepNext:true})),w2,{fill:k==="Correct answer"||k==="Correct tool"||k==="Correct item"||k==="Correct sequence"||k==="Correct steps, in order"||k==="Correct setup"||k==="Safety defects to find (all 6)"?"EAF6EE":undefined})]}));
 const rev=new TableRow({cantSplit:true,children:[cell("Teacher review",w1,{bold:true,fill:"FFF6D6",size:18}),cell([P("☐ Accurate as written     ☐ Needs a change     Reviewer: ______________",{after:30}),P("Notes:",{after:200,color:MUTED})],w2,{fill:"FFFDF3"})]});
 return [table([head,...body,rev],[w1,w2]),P("",{after:160})];}

const kids=[];
kids.push(new Paragraph({children:[run("Cesar's Garage",{size:44,bold:true,color:ACCENT})],spacing:{after:60}}));
kids.push(P("Question bank for teacher review",{size:28,color:MUTED,after:40}));
const today=new Date().toLocaleDateString("en-CA",{year:"numeric",month:"long",day:"numeric"});
kids.push(P(`Automotive mechanics (DEP 5298 / DVS 5798) · West Island Career Centre · Generated ${today} · ${D.ALL_ORDERS.length} work orders, ${D.ALL_ORDERS.reduce((a,o)=>a+o.tasks.length,0)} tasks`,{size:19,color:MUTED,after:300}));
kids.push(H1("How to use this document"));
kids.push(...bullets([
 "Every work order (WO) and task has an ID, for example WO02-T3. The same ID appears in the game's test mode, so you can open the exact task and check it in context.",
 "To open test mode: on the new-hire paperwork screen, click \"Teacher test mode: jump to any task\" at the bottom. You can also add #test to the end of the game's link.",
 "The vehicles are fictional, but every spec value is meant to be realistic. Please check spec sheets too, since some answers depend on them.",
 "Minigame readings (micrometer, dial indicator, gauges and so on) change on every attempt. For those tasks, this document gives the range of values and how the answer is judged, rather than one fixed answer.",
 "Tick a box under each task and add notes. Corrections can be written right in this document; send it back and the game will be updated to match.",
 "To propose new questions, use the template at the end of this document."]));
kids.push(H2("How the questions are used in the game"));
kids.push(...bullets([
 "A run is five races on circuits themed after Montréal and Québec. After each of the first four races, the student pulls into Cesar's garage for a pit stop of up to three tasks.",
 "Each task answered right on the first try earns one car part, picked from three cards. A wrong answer earns nothing, and the explanation is shown either way.",
 `Practice pool "Everything": pit-stop jobs come from ${D.ORDERS.concat(D.NEW_ORDERS,D.EXTRA_ORDERS).map(o=>o.wid).join(", ")}, and one gag car (${D.GAG.wid} or ${D.ANDREW.wid}) replaces one pit stop. Only the first lift procedure of a run is played in full; after that Cesar lifts the car.`,
 "Module focus: pit-stop jobs come only from tasks in that module. The lift procedure is played in full only in Health & safety; elsewhere Cesar lifts the car automatically.",
 "Long work orders are split into chunks of three tasks, so a student may see the start of a work order in one run and the rest in another.",
 "Shirt reminder: at most once per pit stop. Safety record: each incident costs one of three hard hats, and three incidents end the run (never in test mode).",
 "Racing performance does not depend on the questions except through the parts earned, so the garage results in the end-of-run summary are the formative data."]));
kids.push(H2("Work orders at a glance"));
{const w=[1000,3000,4180,1900];const head=new TableRow({tableHeader:true,children:["ID","Vehicle","Scenario","Tasks"].map((h,i)=>cell(h,w[i],{bold:true,fill:HEADBG,size:18}))});
 const rows=D.ALL_ORDERS.map(o=>{const c=D.CARS[o.car];return new TableRow({children:[cell(o.wid,w[0],{size:18}),cell(`${c.make} ${c.model} (${c.year})${o.gag?" · gag car":""}`,w[1],{size:18}),cell(o.complaint,w[2],{size:18}),cell(`${o.tasks.length} · ${[...new Set(o.tasks.map(t=>modName(t.theme)))].join(", ")}`,w[3],{size:18})]});});
 kids.push(table([head,...rows],w));}

D.ALL_ORDERS.forEach(o=>{const c=D.CARS[o.car];
 kids.push(new Paragraph({children:[new PageBreak()]}));
 kids.push(H1(`${o.wid} · ${c.make} ${c.model} (${c.year})`));
 kids.push(P([run("Customer says: ",{bold:true}),run(o.complaint,{it:true})],{after:60}));
 const arrive=[].concat(o.arrive).join(" ");kids.push(P([run("Cesar on arrival: ",{bold:true}),run(arrive)],{after:60}));
 if(o.gag)kids.push(P([run("Gag car. ",{bold:true}),run(o.easter?"Easter egg: the customer is Andrew, the centre's assistant director, who asks for an oil change on an electric car.":"Clearly unsafe vehicle. Appears once per free-play shift (or this one, at random).")],{after:60}));
 if(o.autoLift)kids.push(P([run("Lift: ",{bold:true}),run("Cesar lifts this car automatically, so there is no lift procedure task.")],{after:60}));
 kids.push(P([run("Odometer ",{bold:true}),run(c.km+"   "),run("Plate ",{bold:true}),run(c.plate)],{after:120}));
 kids.push(H3("Spec sheet shown to students"));
 const w1=3300,w2=W-w1;kids.push(table(c.specs.map(([k,v])=>new TableRow({children:[cell(k,w1,{bold:true,fill:ROWBG,size:18}),cell(v,w2,{size:18})]})),[w1,w2]));
 kids.push(P("",{after:120}));
 kids.push(H3("Tasks"));
 o.tasks.forEach(t=>kids.push(...taskTable(t,o)));
});

kids.push(new Paragraph({children:[new PageBreak()]}));
kids.push(H1("Template for new questions"));
kids.push(P("Copy this table once per question. A filled-in table is all that's needed to add a question to the game.",{after:160}));
{const w1=2800,w2=W-w1;const f=["Module (one of: Health & safety, Tires & wheels, Brakes, Cooling system, Electrical, Engine & diagnostics, Preventive maintenance, Steering & suspension, Measuring instruments)","Question type (multiple choice, tool pick, sequence, spec-sheet lookup, instrument reading, safety procedure)","Situation or customer complaint (optional)","Question","Correct answer","Wrong answer 1","Wrong answer 2","Wrong answer 3","Explanation students see after answering (why the answer is right, 1–3 sentences)","Spec value needed, if any (e.g. rotor minimum thickness 26.0 mm)","Source or reference (manual, standard, program document)","Submitted by"];
 kids.push(table(f.map(k=>new TableRow({children:[cell(k,w1,{bold:true,fill:ROWBG,size:18}),cell([P("",{after:260})],w2)]})),[w1,w2]));}

const doc=new Document({creator:"Cesar's Garage",title:"Cesar's Garage question bank",description:"Question bank for teacher review",
 styles:{default:{document:{run:{font:FONT,size:20,color:INK}}},paragraphStyles:[
  {id:"Heading1",name:"Heading 1",basedOn:"Normal",next:"Normal",quickFormat:true,run:{font:FONT,size:30,bold:true,color:ACCENT},paragraph:{spacing:{before:120,after:140},keepNext:true,outlineLevel:0}},
  {id:"Heading2",name:"Heading 2",basedOn:"Normal",next:"Normal",quickFormat:true,run:{font:FONT,size:24,bold:true,color:ACCENT},paragraph:{spacing:{before:240,after:100},keepNext:true,outlineLevel:1}},
  {id:"Heading3",name:"Heading 3",basedOn:"Normal",next:"Normal",quickFormat:true,run:{font:FONT,size:21,bold:true},paragraph:{spacing:{before:160,after:80},keepNext:true,outlineLevel:2}}]},
 numbering:{config:[{reference:"bul",levels:[{level:0,format:LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:420,hanging:260}}}}]}]},
 sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:1080,bottom:1080,left:1080,right:1080}}},
  footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.RIGHT,children:[run("Cesar's Garage question bank · page ",{size:16,color:MUTED}),new TextRun({children:[PageNumber.CURRENT],font:FONT,size:16,color:MUTED})]})]})},
  children:kids}]});
Packer.toBuffer(doc).then(b=>{fs.mkdirSync(path.dirname(OUT),{recursive:true});fs.writeFileSync(OUT,b);console.log(`Wrote ${path.relative(ROOT,OUT)} (${D.ALL_ORDERS.length} work orders)`);});
