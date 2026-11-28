import React, { useState } from 'react';
import { ScrollView, View, Text } from 'react-native';
import { useApp } from '../store/AppContext';
import { Card, StatCard, StatusBadge, ProgressBar, PrimaryButton, common } from '../components/ui';
import { PaymentForm } from '../components/forms';
import { formatMoney, formatDate } from '../lib/format';
import { projectSummary } from '../lib/calc';

export default function DashboardScreen({ goProjects }: { goProjects: () => void }) {
  const { clients, projects, payments, addPayment } = useApp();
  const [payOpen, setPayOpen] = useState(false);
  const totalValue = projects.reduce((s,p)=>s+p.totalAmount,0);
  const received = payments.reduce((s,p)=>s+p.amount,0);
  const outstanding = Math.max(0, totalValue - received);
  const recent = [...payments].sort((a,b)=> (b.date+b.createdAt).localeCompare(a.date+a.createdAt)).slice(0,5);
  const summaries = projects.map(p=>projectSummary(p,payments));
  const active = summaries.filter(s=>s.status!=='Paid').length;
  return <ScrollView style={common.screen}>
    <Text style={common.h1}>BuildLedger</Text>
    <Text style={common.muted}>Building material — clients, projects & payments</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',marginHorizontal:-4,marginTop:14}}>
      <StatCard label="Total Clients" value={String(clients.length)} />
      <StatCard label="Active Projects" value={String(active)} sub={`${projects.length} total projects`} />
      <StatCard label="Total Project Value" value={formatMoney(totalValue)} />
      <StatCard label="Payments Received" value={formatMoney(received)} />
    </View>
    <Card style={{backgroundColor:'#0F3D2E'}}>
      <Text style={{color:'#FDE68A',fontWeight:'700'}}>TOTAL OUTSTANDING BALANCE</Text>
      <Text style={{color:'#fff',fontSize:28,fontWeight:'800',marginTop:6}}>{formatMoney(outstanding)}</Text>
      <Text style={{color:'#D1D5DB'}}>{summaries.filter(s=>s.status==='Paid').length} fully paid · {summaries.filter(s=>s.status==='Partial').length} partial · {summaries.filter(s=>s.status==='Pending').length} pending</Text>
    </Card>
    <PrimaryButton title="+ Record Payment" onPress={()=>setPayOpen(true)} />
    <Text style={common.h2}>Recent Payments</Text>
    {recent.length===0 && <Text style={common.muted}>No payments yet. Record your first payment above.</Text>}
    {recent.map(p=>{ const proj = projects.find(x=>x.id===p.projectId); const cli = clients.find(c=>c.id===proj?.clientId); return <Card key={p.id}><View style={common.row}><Text style={common.title}>{formatMoney(p.amount)}</Text><Text style={common.muted}>{formatDate(p.date)}</Text></View><Text style={common.muted}>{proj?.name||'Project'} · {cli?.name||''} · {p.method}</Text>{p.notes?<Text style={common.muted}>{p.notes}</Text>:null}</Card>; })}
    <Text style={common.h2}>Projects Needing Attention</Text>
    {summaries.filter(s=>s.status!=='Paid').slice(0,3).map(s=> <Card key={s.project.id}><View style={common.row}><Text style={common.title}>{s.project.name}</Text><StatusBadge status={s.status}/></View><ProgressBar percent={s.percent}/><Text style={common.muted}>Received {formatMoney(s.received)} of {formatMoney(s.project.totalAmount)} · Remaining {formatMoney(s.remaining)}</Text></Card>)}
    <PrimaryButton title="View All Projects" onPress={goProjects} />
    <View style={{height:24}}/>
    <PaymentForm visible={payOpen} projects={projects} onClose={()=>setPayOpen(false)} onSave={addPayment} />
  </ScrollView>;
}
