import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { colors, radius } from '../theme';
import { ProjectStatus } from '../types';

export function Card({ children, style }: any) { return <View style={[s.card, style]}>{children}</View>; }
export function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return <View style={s.stat}><Text style={s.statLabel}>{label}</Text><Text style={s.statValue}>{value}</Text>{sub ? <Text style={s.statSub}>{sub}</Text> : null}</View>;
}
export function StatusBadge({ status }: { status: ProjectStatus }) {
  const bg = status==='Paid' ? colors.greenBg : status==='Partial' ? colors.amberBg : colors.redBg;
  const fg = status==='Paid' ? colors.green : status==='Partial' ? colors.amber : colors.red;
  return <View style={[s.badge,{backgroundColor:bg}]}><Text style={[s.badgeText,{color:fg}]}>{status==='Paid'?'Fully Paid':status==='Partial'?'Partially Paid':'Pending'}</Text></View>;
}
export function ProgressBar({ percent }: { percent: number }) {
  return <View style={s.track}><View style={[s.fill,{width: `${Math.max(0,Math.min(100,percent))}%`}]} /></View>;
}
export function PrimaryButton({ title, onPress, color }: any) {
  return <TouchableOpacity style={[s.btn,{backgroundColor: color||colors.primary}]} onPress={onPress}><Text style={s.btnText}>{title}</Text></TouchableOpacity>;
}
export function SearchBar({ value, onChangeText, placeholder }: any) {
  return <TextInput style={s.search} value={value} onChangeText={onChangeText} placeholder={placeholder||'Search...'} placeholderTextColor={colors.muted} />;
}
export function EmptyState({ title, sub }: { title: string; sub?: string }) {
  return <View style={s.empty}><Text style={s.emptyTitle}>{title}</Text>{sub?<Text style={s.emptySub}>{sub}</Text>:null}</View>;
}
export function Field({ label, ...props }: any) {
  return <View style={{marginBottom:12}}><Text style={s.fieldLabel}>{label}</Text><TextInput style={s.input} placeholderTextColor={colors.muted} {...props} /></View>;
}
const s = StyleSheet.create({
  card:{backgroundColor:colors.card,borderRadius:radius.lg,padding:16,marginBottom:12,borderWidth:1,borderColor:colors.border},
  stat:{flex:1,backgroundColor:colors.card,borderRadius:radius.lg,padding:14,margin:4,borderWidth:1,borderColor:colors.border,minWidth:150},
  statLabel:{color:colors.muted,fontSize:12,fontWeight:'600',textTransform:'uppercase'},
  statValue:{color:colors.text,fontSize:20,fontWeight:'800',marginTop:6},
  statSub:{color:colors.muted,fontSize:12,marginTop:2},
  badge:{paddingHorizontal:10,paddingVertical:4,borderRadius:999,alignSelf:'flex-start'},
  badgeText:{fontSize:11,fontWeight:'700'},
  track:{height:8,backgroundColor:colors.border,borderRadius:999,overflow:'hidden',marginVertical:8},
  fill:{height:8,backgroundColor:colors.accent,borderRadius:999},
  btn:{paddingVertical:13,borderRadius:radius.md,alignItems:'center',marginTop:6},
  btnText:{color:'#fff',fontWeight:'700',fontSize:15},
  search:{backgroundColor:colors.card,borderWidth:1,borderColor:colors.border,borderRadius:radius.md,paddingHorizontal:14,paddingVertical:11,marginBottom:12,color:colors.text},
  empty:{alignItems:'center',paddingVertical:36},
  emptyTitle:{fontSize:16,fontWeight:'700',color:colors.text},
  emptySub:{color:colors.muted,marginTop:6,textAlign:'center'},
  fieldLabel:{fontSize:13,fontWeight:'600',color:colors.text,marginBottom:6},
  input:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:radius.md,paddingHorizontal:12,paddingVertical:11,color:colors.text},
});
export const common = StyleSheet.create({
  screen:{flex:1,backgroundColor:colors.bg,padding:16},
  h1:{fontSize:24,fontWeight:'800',color:colors.text},
  h2:{fontSize:17,fontWeight:'700',color:colors.text,marginVertical:10},
  muted:{color:colors.muted,fontSize:13},
  row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  title:{fontSize:16,fontWeight:'700',color:colors.text},
});
