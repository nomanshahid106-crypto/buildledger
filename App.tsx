import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/store/AppContext';
import DashboardScreen from './src/screens/DashboardScreen';
import ClientsScreen from './src/screens/ClientsScreen';
import ProjectsScreen from './src/screens/ProjectsScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import { colors } from './src/theme';

type Tab = 'dashboard'|'clients'|'projects'|'reports';
const TABS: {key: Tab; label: string; icon: string}[] = [
  { key:'dashboard', label:'Home', icon:'⌂' }, { key:'clients', label:'Clients', icon:'👥' },
  { key:'projects', label:'Projects', icon:'🏗' }, { key:'reports', label:'Reports', icon:'📊' },
];
function Shell() {
  const [tab,setTab]=useState<Tab>('dashboard'); const { loading } = useApp();
  if (loading) return <View style={s.loading}><ActivityIndicator size="large" color={colors.primary}/><Text style={{marginTop:10}}>Loading BuildLedger...</Text></View>;
  return <SafeAreaView style={{flex:1,backgroundColor:colors.bg}}>
    <View style={{flex:1}}>
      {tab==='dashboard' && <DashboardScreen goProjects={()=>setTab('projects')} />}
      {tab==='clients' && <ClientsScreen />}
      {tab==='projects' && <ProjectsScreen />}
      {tab==='reports' && <ReportsScreen />}
    </View>
    <View style={s.tabbar}>{TABS.map(t=> <TouchableOpacity key={t.key} style={s.tab} onPress={()=>setTab(t.key)}><Text style={{fontSize:20}}>{t.icon}</Text><Text style={[s.tabLabel, tab===t.key&&s.tabOn]}>{t.label}</Text></TouchableOpacity>)}</View>
  </SafeAreaView>;
}
const s = StyleSheet.create({ loading:{flex:1,alignItems:'center',justifyContent:'center'}, tabbar:{flexDirection:'row',backgroundColor:'#fff',borderTopWidth:1,borderTopColor:colors.border,paddingVertical:8}, tab:{flex:1,alignItems:'center'}, tabLabel:{fontSize:11,fontWeight:'600',color:colors.muted,marginTop:2}, tabOn:{color:colors.primary} });
export default function App() { return <SafeAreaProvider><StatusBar style="dark"/><AppProvider><Shell/></AppProvider></SafeAreaProvider>; }
