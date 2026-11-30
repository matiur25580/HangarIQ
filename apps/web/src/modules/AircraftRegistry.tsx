import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plane, Plus, RefreshCw, ShieldAlert } from 'lucide-react';
type AircraftStatus='active'|'grounded'|'in_maintenance'|'retired';
type Aircraft={_id:string;registrationMark:string;serialNumber:string;manufacturer:string;model:string;category:string;manufactureYear:number;baseAirportCode?:string|null;operatorName?:string;totalFlightHours:string|{$numberDecimal:string};totalFlightCycles:number;status:AircraftStatus};
type Summary={total:number;byStatus:Record<AircraftStatus,number>};
type Props={organizationId:string;accessToken:string;role:string};
const API=(import.meta.env.VITE_API_BASE_URL as string|undefined)??'http://localhost:4000/api/v1';
const labels:Record<AircraftStatus,string>={active:'Active',grounded:'Grounded',in_maintenance:'In maintenance',retired:'Retired'};
const transitions:Record<AircraftStatus,AircraftStatus[]>={active:['grounded','in_maintenance','retired'],grounded:['active','in_maintenance','retired'],in_maintenance:['active','grounded','retired'],retired:[]};
const hours=(value:Aircraft['totalFlightHours'])=>typeof value==='object'&&'$numberDecimal'in value?value.$numberDecimal:String(value);
async function api<T>(path:string,token:string,org:string,options:RequestInit={}):Promise<T>{
 const headers=new Headers(options.headers);headers.set('Authorization','Bearer '+token);headers.set('X-Organization-Id',org);if(options.body)headers.set('Content-Type','application/json');
 const response=await fetch(API+path,{...options,headers,credentials:'include'});const body=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(body.error?.message??'Aircraft request failed.');return body.data as T;
}
export default function AircraftRegistry({organizationId,accessToken,role}:Props){
 const [aircraft,setAircraft]=useState<Aircraft[]>([]),[summary,setSummary]=useState<Summary|null>(null);
 const [search,setSearch]=useState(''),[status,setStatus]=useState(''),[loading,setLoading]=useState(false),[busy,setBusy]=useState(false);
 const [error,setError]=useState(''),[notice,setNotice]=useState('');
 const [form,setForm]=useState({registrationMark:'',serialNumber:'',manufacturer:'',model:'',category:'commercial',manufactureYear:String(new Date().getFullYear()),baseAirportCode:'',operatorName:'',totalFlightHours:'0',totalFlightCycles:'0'});
 const canManage=['owner','admin','maintenance_manager'].includes(role);
 const load=useCallback(async()=>{
  setLoading(true);setError('');
  try{const params=new URLSearchParams({page:'1',limit:'100',sort:'registrationMark',order:'asc'});if(search.trim())params.set('search',search.trim());if(status)params.set('status',status);
   const [list,counts]=await Promise.all([api<{aircraft:Aircraft[]}>('/aircraft?'+params.toString(),accessToken,organizationId),api<Summary>('/aircraft/summary',accessToken,organizationId)]);
   setAircraft(list.aircraft);setSummary(counts);
  }catch(e){setError(e instanceof Error?e.message:'Unable to load aircraft registry.');}finally{setLoading(false);}
 },[accessToken,organizationId,search,status]);
 useEffect(()=>{void load();},[load]);
 const create=async(event:FormEvent)=>{event.preventDefault();setBusy(true);setError('');setNotice('');
  try{await api('/aircraft',accessToken,organizationId,{method:'POST',body:JSON.stringify({...form,baseAirportCode:form.baseAirportCode.trim()||null,manufactureYear:Number(form.manufactureYear),totalFlightCycles:Number(form.totalFlightCycles)})});setForm(v=>({...v,registrationMark:'',serialNumber:'',manufacturer:'',model:'',baseAirportCode:'',operatorName:'',totalFlightHours:'0',totalFlightCycles:'0'}));setNotice('Aircraft registered. It starts in active status.');await load();}
  catch(e){setError(e instanceof Error?e.message:'Unable to register aircraft.');}finally{setBusy(false);}
 };
 const changeStatus=async(item:Aircraft,next:AircraftStatus)=>{const reason=window.prompt('Enter the reason for changing '+item.registrationMark+' to '+labels[next]+':');if(!reason||reason.trim().length<5)return;setBusy(true);setError('');setNotice('');
  try{await api('/aircraft/'+item._id+'/status',accessToken,organizationId,{method:'PATCH',body:JSON.stringify({status:next,reason})});setNotice(item.registrationMark+' status changed to '+labels[next]+'.');await load();}
  catch(e){setError(e instanceof Error?e.message:'Unable to change aircraft status.');}finally{setBusy(false);}
 };
 return <section className="aircraft-registry" id="aircraft-registry">
  <div className="aircraft-heading"><div><p className="eyebrow">MILESTONE 3 · FLEET REGISTRY</p><h2>Aircraft register</h2><p>Organization-scoped aircraft identity, utilization and operational status.</p></div><span className="aircraft-secure"><ShieldAlert size={15}/> Human-controlled status</span></div>
  <div className="aircraft-safety"><ShieldAlert size={16}/><span>Registry status is an operational tracking field, not an airworthiness determination, maintenance release or permission to fly. Authorized aviation professionals retain all safety-critical decisions.</span></div>
  {error&&<p className="aircraft-error" role="alert">{error}</p>}{notice&&<p className="aircraft-notice" role="status">{notice}</p>}
  <div className="aircraft-summary">{(['active','grounded','in_maintenance','retired'] as AircraftStatus[]).map(key=><article key={key}><span>{labels[key]}</span><strong>{summary?.byStatus[key]??'—'}</strong></article>)}<article className="total"><span>Total aircraft</span><strong>{summary?.total??'—'}</strong></article></div>
  <div className="aircraft-content">
   <article className="aircraft-panel"><div className="aircraft-panel-head"><span><Plus size={16}/></span><div><h3>Register aircraft</h3><p>Identifiers are unique inside this organization.</p></div></div>
    {canManage?<form className="aircraft-form" onSubmit={create}>
     <div className="aircraft-form-grid"><label>Registration mark<input required minLength={2} maxLength={12} value={form.registrationMark} onChange={e=>setForm(v=>({...v,registrationMark:e.target.value.toUpperCase()}))} placeholder="VT-ABC"/></label><label>Serial number<input required minLength={2} maxLength={64} value={form.serialNumber} onChange={e=>setForm(v=>({...v,serialNumber:e.target.value.toUpperCase()}))} placeholder="SN-2026-001"/></label></div>
     <div className="aircraft-form-grid"><label>Manufacturer<input required minLength={2} maxLength={100} value={form.manufacturer} onChange={e=>setForm(v=>({...v,manufacturer:e.target.value}))} placeholder="Airbus"/></label><label>Model<input required minLength={1} maxLength={100} value={form.model} onChange={e=>setForm(v=>({...v,model:e.target.value}))} placeholder="A320neo"/></label></div>
     <div className="aircraft-form-grid"><label>Category<select value={form.category} onChange={e=>setForm(v=>({...v,category:e.target.value}))}>{['commercial','cargo','business','training','helicopter','other'].map(x=><option key={x}>{x}</option>)}</select></label><label>Manufacture year<input type="number" min="1950" max={new Date().getFullYear()+1} value={form.manufactureYear} onChange={e=>setForm(v=>({...v,manufactureYear:e.target.value}))}/></label></div>
     <div className="aircraft-form-grid"><label>Base airport code<input maxLength={4} value={form.baseAirportCode} onChange={e=>setForm(v=>({...v,baseAirportCode:e.target.value.toUpperCase()}))} placeholder="VIDP"/></label><label>Operator<input maxLength={140} value={form.operatorName} onChange={e=>setForm(v=>({...v,operatorName:e.target.value}))} placeholder="Northstar Air"/></label></div>
     <div className="aircraft-form-grid"><label>Total flight hours<input inputMode="decimal" value={form.totalFlightHours} onChange={e=>setForm(v=>({...v,totalFlightHours:e.target.value}))}/></label><label>Total flight cycles<input type="number" min="0" step="1" value={form.totalFlightCycles} onChange={e=>setForm(v=>({...v,totalFlightCycles:e.target.value}))}/></label></div>
     <button className="aircraft-primary" disabled={busy}>{busy?'Saving…':'Register aircraft'}</button>
    </form>:<p className="aircraft-empty">Your organization role is read-only for aircraft registry changes.</p>}
   </article>
   <article className="aircraft-panel aircraft-list-panel"><div className="aircraft-list-head"><div><h3>Fleet inventory</h3><p>{aircraft.length} aircraft shown · maximum 100 per request</p></div><button className="aircraft-refresh" onClick={()=>void load()} disabled={loading}><RefreshCw size={13}/>{loading?'Loading…':'Refresh'}</button></div>
    <div className="aircraft-filters"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search registration, serial, manufacturer…"/><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{Object.entries(labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div>
    {aircraft.length?<div className="aircraft-table-wrap"><table className="aircraft-table"><thead><tr><th>Aircraft</th><th>Identity</th><th>Utilization</th><th>Status</th><th>Lifecycle</th></tr></thead><tbody>{aircraft.map(item=><tr key={item._id}><td><strong>{item.registrationMark}</strong><small>{item.manufacturer} {item.model} · {item.category}</small></td><td>{item.serialNumber}<small>{item.manufactureYear} · {item.baseAirportCode??'No base'}</small></td><td>{hours(item.totalFlightHours)} h<small>{item.totalFlightCycles.toLocaleString()} cycles</small></td><td><span className={'aircraft-status '+item.status}>{labels[item.status]}</span></td><td>{canManage&&transitions[item.status].length?<select value="" disabled={busy} onChange={e=>{if(e.target.value)void changeStatus(item,e.target.value as AircraftStatus);}}><option value="">Change status…</option>{transitions[item.status].map(next=><option key={next} value={next}>{labels[next]}</option>)}</select>:<span>—</span>}</td></tr>)}</tbody></table></div>:<div className="aircraft-empty"><Plane size={22}/><strong>No aircraft found</strong><span>Register the first aircraft or adjust the current filters.</span></div>}
   </article>
  </div>
  <p className="aircraft-footnote">This milestone records fleet identity and operator-maintained utilization values. It does not validate technical records, certify inspections, schedule maintenance, issue releases to service or determine airworthiness.</p>
 </section>;
}
