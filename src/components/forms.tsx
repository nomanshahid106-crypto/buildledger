import React, { useState } from 'react';
import { View, Text, Modal, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Client, Payment, PaymentMethod, Project } from '../types';
import { Field, PrimaryButton } from './ui';
import { colors } from '../theme';
import { todayISO } from '../lib/format';

function Shell({ visible, title, onClose, children }: any) {
  return <Modal visible={visible} animationType="slide" onRequestClose={onClose}><View style={s.wrap}><View style={s.head}><Text style={s.title}>{title}</Text><TouchableOpacity onPress={onClose}><Text style={s.close}>Close</Text></TouchableOpacity></View><ScrollView>{children}</ScrollView></View></Modal>;
}
const s = StyleSheet.create({ wrap:{flex:1,backgroundColor:colors.bg,padding:16,paddingTop:48}, head:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:16}, title:{fontSize:20,fontWeight:'800'}, close:{color:colors.red,fontWeight:'700'}, chipRow:{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:12}, chip:{paddingHorizontal:12,paddingVertical:8,borderRadius:999,borderWidth:1,borderColor:colors.border,backgroundColor:'#fff'}, chipOn:{backgroundColor:colors.primary,borderColor:colors.primary}, chipText:{fontWeight:'600'} });

export function ClientForm({ visible, initial, onClose, onSave }: { visible:boolean; initial?: Client|null; onClose:()=>void; onSave:(c:any,id?:string)=>void }) {
  const [name,setName]=useState(''); const [phone,setPhone]=useState(''); const [address,setAddress]=useState(''); const [notes,setNotes]=useState('');
  React.useEffect(()=>{ if(visible){ setName(initial?.name||''); setPhone(initial?.phone||''); setAddress(initial?.address||''); setNotes(initial?.notes||''); } },[visible,initial]);
  return <Shell visible={visible} title={initial?'Edit Client':'Add Client'} onClose={onClose}>
    <Field label="Client Name *" value={name} onChangeText={setName} placeholder="e.g. Ahmed Raza" />
    <Field label="Phone Number *" value={phone} onChangeText={setPhone} placeholder="03xx xxxxxxx" keyboardType="phone-pad" />
    <Field label="Address" value={address} onChangeText={setAddress} placeholder="City / area" />
    <Field label="Notes (optional)" value={notes} onChangeText={setNotes} placeholder="Any other detail" />
    <PrimaryButton title={initial?'Save Changes':'Add Client'} onPress={()=>{ if(!name.trim()||!phone.trim()) return Alert.alert('Required','Name and phone are required.'); onSave({name:name.trim(),phone:phone.trim(),address:address.trim(),notes:notes.trim()||undefined}, initial?.id); onClose(); }} />
  </Shell>;
}

export function ProjectForm({ visible, initial, clients, presetClientId, onClose, onSave }: { visible:boolean; initial?: Project|null; clients: Client[]; presetClientId?: string; onClose:()=>void; onSave:(p:any,id?:string)=>void }) {
  const [name,setName]=useState(''); const [location,setLocation]=useState(''); const [desc,setDesc]=useState(''); const [amount,setAmount]=useState(''); const [clientId,setClientId]=useState('');
  React.useEffect(()=>{ if(visible){ setName(initial?.name||''); setLocation(initial?.location||''); setDesc(initial?.description||''); setAmount(initial?String(initial.totalAmount):''); setClientId(initial?.clientId||presetClientId||clients[0]?.id||''); } },[visible,initial]);
  return <Shell visible={visible} title={initial?'Edit Project':'Add Project'} onClose={onClose}>
    <Text style={{fontWeight:'600',marginBottom:8}}>Client *</Text>
    <View style={s.chipRow}>{clients.map(c=><TouchableOpacity key={c.id} style={[s.chip, clientId===c.id&&s.chipOn]} onPress={()=>setClientId(c.id)}><Text style={[s.chipText, clientId===c.id&&{color:'#fff'}]}>{c.name}</Text></TouchableOpacity>)}</View>
    <Field label="Project Name *" value={name} onChangeText={setName} placeholder="e.g. House Construction" />
    <Field label="Location" value={location} onChangeText={setLocation} placeholder="Site location" />
    <Field label="Total Agreed Amount (Rs) *" value={amount} onChangeText={setAmount} placeholder="850000" keyboardType="numeric" />
    <Field label="Description" value={desc} onChangeText={setDesc} placeholder="Material / work details" />
    <PrimaryButton title={initial?'Save Changes':'Add Project'} onPress={()=>{ const amt=parseFloat(amount); if(!clientId) return Alert.alert('Required','Please select a client.'); if(!name.trim()||!(amt>0)) return Alert.alert('Required','Project name and a valid total amount are required.'); onSave({clientId,name:name.trim(),location:location.trim(),description:desc.trim()||undefined,totalAmount:amt}, initial?.id); onClose(); }} />
  </Shell>;
}

const METHODS: PaymentMethod[] = ['Cash','Bank Transfer','Cheque','Online','Other'];
export function PaymentForm({ visible, initial, projects, presetProjectId, onClose, onSave }: { visible:boolean; initial?: Payment|null; projects: Project[]; presetProjectId?: string; onClose:()=>void; onSave:(p:any,id?:string)=>void }) {
  const [amount,setAmount]=useState(''); const [date,setDate]=useState(todayISO()); const [method,setMethod]=useState<PaymentMethod>('Cash'); const [notes,setNotes]=useState(''); const [projectId,setProjectId]=useState('');
  React.useEffect(()=>{ if(visible){ setAmount(initial?String(initial.amount):''); setDate(initial?.date||todayISO()); setMethod(initial?.method||'Cash'); setNotes(initial?.notes||''); setProjectId(initial?.projectId||presetProjectId||projects[0]?.id||''); } },[visible,initial]);
  return <Shell visible={visible} title={initial?'Edit Payment':'Record Payment'} onClose={onClose}>
    <Text style={{fontWeight:'600',marginBottom:8}}>Project *</Text>
    <View style={s.chipRow}>{projects.map(p=><TouchableOpacity key={p.id} style={[s.chip, projectId===p.id&&s.chipOn]} onPress={()=>setProjectId(p.id)}><Text style={[s.chipText, projectId===p.id&&{color:'#fff'}]}>{p.name}</Text></TouchableOpacity>)}</View>
    <Field label="Amount (Rs) *" value={amount} onChangeText={setAmount} placeholder="50000" keyboardType="numeric" />
    <Field label="Date (YYYY-MM-DD) *" value={date} onChangeText={setDate} placeholder="2026-11-28" />
    <Text style={{fontWeight:'600',marginBottom:8}}>Payment Method</Text>
    <View style={s.chipRow}>{METHODS.map(m=><TouchableOpacity key={m} style={[s.chip, method===m&&s.chipOn]} onPress={()=>setMethod(m)}><Text style={[s.chipText, method===m&&{color:'#fff'}]}>{m}</Text></TouchableOpacity>)}</View>
    <Field label="Notes (optional)" value={notes} onChangeText={setNotes} placeholder="e.g. Advance, instalment 2" />
    <PrimaryButton title={initial?'Save Changes':'Record Payment'} onPress={()=>{ const amt=parseFloat(amount); if(!projectId) return Alert.alert('Required','Please select a project.'); if(!(amt>0)||!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Alert.alert('Check details','Enter a valid amount and date as YYYY-MM-DD.'); onSave({projectId,amount:amt,date,method,notes:notes.trim()||undefined}, initial?.id); onClose(); }} />
  </Shell>;
}
