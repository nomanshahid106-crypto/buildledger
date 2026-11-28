import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../store/AppContext';
import { Card, SearchBar, PrimaryButton, EmptyState, ProgressBar, StatusBadge, common } from '../components/ui';
import { ProjectForm, PaymentForm } from '../components/forms';
import { formatMoney, formatDate } from '../lib/format';
import { projectSummary } from '../lib/calc';
import { Payment, Project } from '../types';

type Filter = 'All'|'Paid'|'Partial'|'Pending';
export default function ProjectsScreen() {
  const app = useApp();
  const [q,setQ]=useState(''); const [filter,setFilter]=useState<Filter>('All');
  const [form,setForm]=useState(false); const [edit,setEdit]=useState<Project|null>(null);
  const [selected,setSelected]=useState<string|null>(null);
  const [payForm,setPayForm]=useState(false); const [editPay,setEditPay]=useState<Payment|null>(null);

  if (selected) {
    const project = app.projectById(selected); if (!project) { setSelected(null); return null; }
    const s = projectSummary(project, app.payments); const client = app.clientById(project.clientId);
    const pays = app.payments.filter(p=>p.projectId===project.id).sort((a,b)=>b.date.localeCompare(a.date));
    return <ScrollView style={common.screen}>
      <TouchableOpacity onPress={()=>setSelected(null)}><Text style={{fontWeight:'700',marginBottom:10}}>← Back to Projects</Text></TouchableOpacity>
      <View style={common.row}><Text style={[common.h1,{flex:1}]}>{project.name}</Text><StatusBadge status={s.status}/></View>
      <Text style={common.muted}>{client?.name} · {project.location}</Text>
      {project.description?<Text style={common.muted}>{project.description}</Text>:null}
      <Card><Text style={common.title}>{formatMoney(s.remaining)} remaining</Text><ProgressBar percent={s.percent}/><Text style={common.muted}>Total {formatMoney(project.totalAmount)} · Received {formatMoney(s.received)} ({s.percent}%) · {s.paymentCount} payments</Text></Card>
      <View style={{flexDirection:'row',gap:8}}><View style={{flex:1}}><PrimaryButton title="Edit Project" onPress={()=>{setEdit(project);setForm(true);}} /></View><View style={{flex:1}}><PrimaryButton title="Delete" color="#B91C1C" onPress={()=>Alert.alert('Delete project?','This deletes the project and all its payments.',[{text:'Cancel'},{text:'Delete',style:'destructive',onPress:()=>{app.deleteProject(project.id);setSelected(null);}}])} /></View></View>
      <PrimaryButton title="+ Record Payment" onPress={()=>{setEditPay(null);setPayForm(true);}} />
      <Text style={common.h2}>Payment History</Text>
      {pays.length===0 && <EmptyState title="No payments yet" sub="Record the first payment for this project." />}
      {pays.map(p=> <Card key={p.id}><View style={common.row}><Text style={common.title}>{formatMoney(p.amount)}</Text><Text style={common.muted}>{formatDate(p.date)}</Text></View><Text style={common.muted}>{p.method}{p.notes?' · '+p.notes:''}</Text><View style={{flexDirection:'row',gap:16,marginTop:8}}><TouchableOpacity onPress={()=>{setEditPay(p);setPayForm(true);}}><Text style={{fontWeight:'700'}}>Edit</Text></TouchableOpacity><TouchableOpacity onPress={()=>Alert.alert('Delete payment?','Delete this payment record?',[{text:'Cancel'},{text:'Delete',style:'destructive',onPress:()=>app.deletePayment(p.id)}])}><Text style={{fontWeight:'700',color:'#B91C1C'}}>Delete</Text></TouchableOpacity></View></Card>)}
      <View style={{height:24}}/>
      <ProjectForm visible={form} initial={edit} clients={app.clients} onClose={()=>setForm(false)} onSave={app.addProject} />
      <PaymentForm visible={payForm} initial={editPay} projects={app.projects} presetProjectId={project.id} onClose={()=>setPayForm(false)} onSave={app.addPayment} />
    </ScrollView>;
  }
  const summaries = app.projects.map(p=>projectSummary(p,app.payments)).filter(s=> (filter==='All'||s.status===filter) && (s.project.name+' '+s.project.location+' '+(app.clientById(s.project.clientId)?.name||'')).toLowerCase().includes(q.toLowerCase()));
  return <ScrollView style={common.screen}>
    <Text style={common.h1}>Projects</Text><Text style={common.muted}>{app.projects.length} projects across {app.clients.length} clients</Text>
    <View style={{height:12}}/><SearchBar value={q} onChangeText={setQ} placeholder="Search projects, location or client..." />
    <View style={{flexDirection:'row',gap:8,marginBottom:12}}>{(['All','Paid','Partial','Pending'] as Filter[]).map(f=><TouchableOpacity key={f} onPress={()=>setFilter(f)} style={{paddingHorizontal:12,paddingVertical:7,borderRadius:999,backgroundColor:filter===f?'#0F3D2E':'#fff',borderWidth:1,borderColor:'#E5E7EB'}}><Text style={{fontWeight:'700',color:filter===f?'#fff':'#111827'}}>{f}</Text></TouchableOpacity>)}</View>
    <PrimaryButton title="+ Add Project" onPress={()=>{setEdit(null);setForm(true);}} /><View style={{height:12}}/>
    {summaries.length===0 && <EmptyState title="No projects found" sub="Try a different filter, or add a new project." />}
    {summaries.map(s=> <TouchableOpacity key={s.project.id} onPress={()=>setSelected(s.project.id)}><Card><View style={common.row}><Text style={common.title}>{s.project.name}</Text><StatusBadge status={s.status}/></View><Text style={common.muted}>{app.clientById(s.project.clientId)?.name} · {s.project.location}</Text><ProgressBar percent={s.percent}/><Text style={common.muted}>Received {formatMoney(s.received)} of {formatMoney(s.project.totalAmount)} · Remaining {formatMoney(s.remaining)}</Text></Card></TouchableOpacity>)}
    <ProjectForm visible={form} initial={edit} clients={app.clients} onClose={()=>setForm(false)} onSave={app.addProject} />
  </ScrollView>;
}
