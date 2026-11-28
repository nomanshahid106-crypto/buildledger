import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useApp } from '../store/AppContext';
import { Card, StatCard, StatusBadge, EmptyState, common } from '../components/ui';
import { formatMoney, formatDate } from '../lib/format';
import { inPeriod, projectSummary, clientSummary } from '../lib/calc';

type Period = 'daily'|'weekly'|'monthly'|'all';
const LABELS: Record<Period,string> = { daily:'Today', weekly:'Last 7 Days', monthly:'This Month', all:'All Time' };
export default function ReportsScreen() {
  const app = useApp();
  const [period,setPeriod]=useState<Period>('monthly');
  const inP = app.payments.filter(p=>inPeriod(p.date,period));
  const total = inP.reduce((s,p)=>s+p.amount,0);
  const byMethod = ['Cash','Bank Transfer','Cheque','Online','Other'].map(m=>({m, total: inP.filter(p=>p.method===m).reduce((s,p)=>s+p.amount,0)})).filter(x=>x.total>0);
  const maxMethod = Math.max(1,...byMethod.map(x=>x.total));
  const summaries = app.projects.map(p=>projectSummary(p,app.payments));
  return <ScrollView style={common.screen}>
    <Text style={common.h1}>Reports</Text><Text style={common.muted}>Payment reports and project summaries</Text>
    <View style={{flexDirection:'row',gap:8,marginVertical:12,flexWrap:'wrap'}}>{(Object.keys(LABELS) as Period[]).map(k=><TouchableOpacity key={k} onPress={()=>setPeriod(k)} style={{paddingHorizontal:12,paddingVertical:7,borderRadius:999,backgroundColor:period===k?'#0F3D2E':'#fff',borderWidth:1,borderColor:'#E5E7EB'}}><Text style={{fontWeight:'700',color:period===k?'#fff':'#111827'}}>{LABELS[k]}</Text></TouchableOpacity>)}</View>
    <View style={{flexDirection:'row',flexWrap:'wrap',marginHorizontal:-4}}>
      <StatCard label={`Received — ${LABELS[period]}`} value={formatMoney(total)} />
      <StatCard label="Transactions" value={String(inP.length)} />
    </View>
    <Text style={common.h2}>By Payment Method</Text>
    {byMethod.length===0 && <EmptyState title="No payments in this period" />}
    {byMethod.map(x=> <View key={x.m} style={{marginBottom:10}}><View style={common.row}><Text style={{fontWeight:'600'}}>{x.m}</Text><Text style={{fontWeight:'700'}}>{formatMoney(x.total)}</Text></View><View style={{height:8,backgroundColor:'#E5E7EB',borderRadius:999,marginTop:4}}><View style={{height:8,width:`${Math.round(x.total/maxMethod*100)}%`,backgroundColor:'#E8A317',borderRadius:999}} /></View></View>)}
    <Text style={common.h2}>Project Status</Text>
    <Card><Text style={common.muted}>Fully Paid: {summaries.filter(s=>s.status==='Paid').length} · Partially Paid: {summaries.filter(s=>s.status==='Partial').length} · Pending: {summaries.filter(s=>s.status==='Pending').length}</Text></Card>
    {summaries.map(s=> <Card key={s.project.id}><View style={common.row}><Text style={common.title}>{s.project.name}</Text><StatusBadge status={s.status}/></View><Text style={common.muted}>{app.clientById(s.project.clientId)?.name} · Received {formatMoney(s.received)} / {formatMoney(s.project.totalAmount)} · Remaining {formatMoney(s.remaining)}</Text></Card>)}
    <Text style={common.h2}>Client-wise Totals</Text>
    {app.clients.map(c=>{ const s=clientSummary(c,app.projects,app.payments); return <Card key={c.id}><View style={common.row}><Text style={common.title}>{c.name}</Text><Text style={{fontWeight:'800'}}>{formatMoney(s.received)}</Text></View><Text style={common.muted}>{s.projectCount} projects · Total value {formatMoney(s.totalValue)} · Outstanding {formatMoney(s.remaining)}</Text></Card>; })}
    <Text style={common.h2}>Payments in Period</Text>
    {[...inP].sort((a,b)=>b.date.localeCompare(a.date)).map(p=> <Card key={p.id}><View style={common.row}><Text style={common.title}>{formatMoney(p.amount)}</Text><Text style={common.muted}>{formatDate(p.date)}</Text></View><Text style={common.muted}>{app.projectById(p.projectId)?.name} · {p.method}</Text></Card>)}
    <View style={{height:24}}/>
  </ScrollView>;
}
