import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert } from 'react-native';
import { useApp } from '../store/AppContext';
import { Card, SearchBar, PrimaryButton, EmptyState, ProgressBar, StatusBadge, common } from '../components/ui';
import { ClientForm, ProjectForm, PaymentForm } from '../components/forms';
import { formatMoney, formatDate } from '../lib/format';
import { clientSummary, projectSummary } from '../lib/calc';
import { Client } from '../types';

export default function ClientsScreen() {
  const app = useApp();
  const [q,setQ]=useState(''); const [form,setForm]=useState(false); const [edit,setEdit]=useState<Client|null>(null);
  const [selected,setSelected]=useState<string|null>(null);
  const [projForm,setProjForm]=useState(false); const [payForm,setPayForm]=useState(false);
  const filtered = app.clients.filter(c=> (c.name+' '+c.phone+' '+c.address).toLowerCase().includes(q.toLowerCase()));

  if (selected) {
    const client = app.clientById(selected); if (!client) { setSelected(null); return null; }
    const sum = clientSummary(client, app.projects, app.payments);
    const cps = app.projects.filter(p=>p.clientId===client.id);
    return <ScrollView style={common.screen}>
      <TouchableOpacity onPress={()=>setSelected(null)}><Text style={{fontWeight:'700',marginBottom:10}}>← Back to Clients</Text></TouchableOpacity>
      <Text style={common.h1}>{client.name}</Text><Text style={common.muted}>{client.phone} · {client.address}</Text>
      {client.notes?<Text style={common.muted}>{client.notes}</Text>:null}
      <View style={{flexDirection:'row',gap:8,marginVertical:10}}><View style={{flex:1}}><PrimaryButton title="Edit Client" onPress={()=>{setEdit(client);setForm(true);}} /></View><View style={{flex:1}}><PrimaryButton title="Delete" color="#B91C1C" onPress={()=>Alert.alert('Delete client?','This deletes the client, all its projects and payments.',[{text:'Cancel'},{text:'Delete',style:'destructive',onPress:()=>{app.deleteClient(client.id);setSelected(null);}}])} /></View></View>
      <Card><Text style={common.title}>Client Totals</Text><Text style={common.muted}>{sum.projectCount} projects · Value {formatMoney(sum.totalValue)}</Text><Text style={common.muted}>Received {formatMoney(sum.received)} · Outstanding {formatMoney(sum.remaining)}</Text></Card>
      <PrimaryButton title="+ Add Project for this Client" onPress={()=>setProjForm(true)} />
      <Text style={common.h2}>Projects</Text>
      {cps.length===0 && <EmptyState title="No projects yet" sub="Add the first project for this client." />}
      {cps.map(p=>{ const s=projectSummary(p,app.payments); return <Card key={p.id}><View style={common.row}><Text style={common.title}>{p.name}</Text><StatusBadge status={s.status}/></View><Text style={common.muted}>{p.location} · {formatMoney(p.totalAmount)}</Text><ProgressBar percent={s.percent}/><Text style={common.muted}>Received {formatMoney(s.received)} · Remaining {formatMoney(s.remaining)}</Text></Card>; })}
      <Text style={common.h2}>Payment History (all projects)</Text>
      {app.payments.filter(pay=>cps.some(p=>p.id===pay.projectId)).map(pay=> <Card key={pay.id}><View style={common.row}><Text style={common.title}>{formatMoney(pay.amount)}</Text><Text style={common.muted}>{formatDate(pay.date)}</Text></View><Text style={common.muted}>{app.projectById(pay.projectId)?.name} · {pay.method}</Text></Card>)}
      <PrimaryButton title="+ Record Payment" onPress={()=>setPayForm(true)} />
      <View style={{height:24}}/>
      <ClientForm visible={form} initial={edit} onClose={()=>setForm(false)} onSave={app.addClient} />
      <ProjectForm visible={projForm} clients={app.clients} presetClientId={client.id} onClose={()=>setProjForm(false)} onSave={app.addProject} />
      <PaymentForm visible={payForm} projects={cps} onClose={()=>setPayForm(false)} onSave={app.addPayment} />
    </ScrollView>;
  }
  return <ScrollView style={common.screen}>
    <Text style={common.h1}>Clients</Text><Text style={common.muted}>{app.clients.length} clients</Text>
    <View style={{height:12}}/><SearchBar value={q} onChangeText={setQ} placeholder="Search by name, phone or address..." />
    <PrimaryButton title="+ Add Client" onPress={()=>{setEdit(null);setForm(true);}} />
    <View style={{height:12}}/>
    {filtered.length===0 && <EmptyState title="No clients found" sub="Add a client to start tracking projects and payments." />}
    {filtered.map(c=>{ const s=clientSummary(c,app.projects,app.payments); return <TouchableOpacity key={c.id} onPress={()=>setSelected(c.id)}><Card><View style={common.row}><Text style={common.title}>{c.name}</Text><Text style={{fontWeight:'800'}}>{formatMoney(s.remaining)}</Text></View><Text style={common.muted}>{c.phone} · {c.address}</Text><Text style={common.muted}>{s.projectCount} projects · Received {formatMoney(s.received)} · Outstanding above</Text></Card></TouchableOpacity>; })}
    <ClientForm visible={form} initial={edit} onClose={()=>setForm(false)} onSave={app.addClient} />
  </ScrollView>;
}
