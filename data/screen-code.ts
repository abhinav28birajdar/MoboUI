import type { ScreenDefinition } from './screens'
import { templateScreens, type AppTemplate } from './templates'
import type { PlaygroundFramework, ProjectFiles } from '@/lib/playground/types'

const nativeRenderer = `import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Switch, StyleSheet } from 'react-native';
export interface ScreenConfig { slug: string; name: string; category: string; headline: string; subtitle: string; items: string[] }
export function MobileScreen({ screen, onNext }: { screen: ScreenConfig; onNext?: () => void }) {
 const [step,setStep]=useState(0), [selected,setSelected]=useState<string[]>([]), [input,setInput]=useState('');
 const [values,setValues]=useState<Record<string,string>>({}), [message,setMessage]=useState(''), [messages,setMessages]=useState<string[]>([]), [quantity,setQuantity]=useState(1);
 const toggle=(item:string)=>setSelected(v=>v.includes(item)?v.filter(x=>x!==item):[...v,item]);
 const next=()=>onNext?onNext():setMessage('Ready for your next step.');
 const action=(label:string,run:()=>void)=> <Pressable accessibilityRole="button" onPress={run} style={styles.button}><Text style={styles.buttonText}>{label}</Text></Pressable>;
 const form=screen.category==='Authentication'&&!['social-sign-in','biometric-prompt','password-success'].includes(screen.slug)||['checkout','edit-profile'].includes(screen.slug);
 const fields=screen.slug==='otp-verification'?['Verification code']:screen.slug==='sign-up-multistep'?(step===0?['Full name','Email address']:step===1?['Password']:[]):screen.items;
 function submit(){
  if(fields.some(label=>!values[label]?.trim())){setMessage('Please complete every field.');return;}
  if(fields.includes('Email address')&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(values['Email address']||'')){setMessage('Enter a valid email address.');return;}
  if(fields.includes('Password')&&(values.Password||'').length<8){setMessage('Use at least 8 characters.');return;}
  if(screen.slug==='otp-verification'&&!/^\\d{6}$/.test(values['Verification code']||'')){setMessage('Enter a six-digit code.');return;}
  if(screen.slug==='sign-up-multistep'&&step<2){setStep(step+1);setMessage('');return;}
  setMessage(screen.category==='Authentication'?'Validated locally. No credentials sent or account created.':'Changes saved in this preview.');
 }
 return <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
  <Text style={styles.eyebrow}>{screen.category.toUpperCase()} / MOBOUI</Text><Text accessibilityRole="header" style={styles.heading}>{screen.headline}</Text><Text style={styles.muted}>{screen.subtitle}</Text>
  {form?<><Text style={styles.muted}>{screen.slug==='sign-up-multistep'?'Step '+(step+1)+' of 3':''}</Text>{fields.map(label=><View key={label} style={{gap:8}}><Text style={styles.text}>{label}</Text><TextInput accessibilityLabel={label} style={styles.input} secureTextEntry={label==='Password'} autoCapitalize="none" keyboardType={label==='Email address'?'email-address':label==='Verification code'?'number-pad':'default'} value={values[label]||''} onChangeText={value=>setValues(v=>({...v,[label]:value}))}/></View>)}{action(screen.slug==='sign-up-multistep'&&step<2?'Continue':'Validate form',submit)}</>:
   screen.category==='Onboarding'?<><View style={styles.illustration}><Text style={{fontSize:80,color:'#52525b'}}>{['◯','◇','△'][step%3]}</Text></View><Text style={styles.title}>{screen.items[step]}</Text>{screen.slug==='personalization-quiz'?screen.items.map(item=>action((selected.includes(item)?'✓ ':'')+item,()=>toggle(item))):<View style={styles.row}>{screen.items.map((item,index)=>action(String(index+1),()=>setStep(index)))}</View>}{action(screen.slug.includes('permission')?'Enable in demo':step<screen.items.length-1?'Continue':'Get started',()=>{if(screen.slug.includes('permission'))setMessage('Preference saved. No device permission was requested.');else if(step<screen.items.length-1)setStep(step+1);else next();})}{action('Maybe later',next)}</>:
   screen.category==='Navigation'?<><View style={styles.card}><Text style={styles.title}>{screen.items[step]}</Text><Text style={styles.muted}>Selected mobile view</Text></View><View style={styles.row}>{screen.items.map((item,index)=>action(item,()=>setStep(index)))}</View>{screen.slug==='tabs-with-fab'&&action('+ Create',()=>setMessage('A new idea was added.'))}</>:
   screen.slug==='shopping-cart'?<><View style={styles.card}><Text style={styles.title}>Canvas weekender</Text><Text style={styles.muted}>Natural cotton · $48 each</Text><View style={styles.row}>{action('−',()=>setQuantity(Math.max(1,quantity-1)))}<Text style={styles.title}>{quantity}</Text>{action('+',()=>setQuantity(quantity+1))}</View></View><Text style={styles.title}>Total: $ {quantity*48}.00</Text>{action('Continue to checkout',next)}</>:
   screen.slug==='chat-conversation'||screen.slug==='comments-sheet'?<>{[...screen.items,...messages].map((text,index)=><View style={styles.card} key={index}><Text style={styles.text}>{text}</Text></View>)}<TextInput accessibilityLabel="Message" placeholder="Write something…" value={input} onChangeText={setInput} style={styles.input}/>{action('Send',()=>{if(input.trim()){setMessages(v=>[...v,input.trim()]);setInput('');}})}</>:
   screen.slug==='settings'?screen.items.map(item=><View style={[styles.card,styles.row]} key={item}><Text style={styles.text}>{item}</Text><Switch accessibilityLabel={item} value={selected.includes(item)} onValueChange={()=>toggle(item)}/></View>):
   screen.slug==='search-results'?<><TextInput accessibilityLabel="Search" placeholder="Search the collection" value={input} onChangeText={setInput} style={styles.input}/>{screen.items.filter(item=>item.toLowerCase().includes(input.toLowerCase())).map(item=>action(item,()=>setMessage(item+' selected')))}</>:
   screen.slug==='calendar-schedule'?<><Text style={styles.title}>November · sample schedule</Text><View style={styles.row}>{Array.from({length:30},(_,index)=><Pressable key={index} accessibilityLabel={'November '+(index+1)} onPress={()=>setStep(index)} style={[styles.day,step===index&&{backgroundColor:'#d4d4d8'}]}><Text>{index+1}</Text></Pressable>)}</View><Text style={styles.text}>November {step+1}</Text>{screen.items.map(item=><Text style={styles.card} key={item}>{item}</Text>)}</>:
   screen.slug==='order-tracking'?<>{screen.items.map((item,index)=><Text style={styles.card} key={item}>{index<=step?'✓ ':'○ '}{item}</Text>)}{action('Advance demo delivery',()=>setStep((step+1)%screen.items.length))}</>:
   screen.slug==='article-reader'?screen.items.map(item=><View key={item} style={styles.card}><Text style={styles.title}>{item}</Text><Text style={styles.text}>A quieter interface gives important ideas room to breathe. Choose one useful action, make it clear, and leave enough space for the person using it.</Text></View>):
   screen.slug==='product-detail'?<><View style={styles.illustration}><Text style={{fontSize:80}}>◇</Text></View>{screen.items.map(item=><Text key={item} style={styles.title}>{item}</Text>)}{action('Add to bag',()=>{setMessage('Added to the demo cart.');onNext?.();})}</>:
   screen.slug==='biometric-prompt'||screen.slug==='social-sign-in'?screen.items.map(item=>action(item,()=>setMessage('Interface demo. Connect your app authentication provider for '+item+'.'))):
   screen.items.map((item,index)=><View key={item} style={styles.card}><Text style={styles.title}>{item}</Text>{action(screen.slug==='payment-methods'||screen.slug==='location-picker'?(step===index?'Selected':'Select'):selected.includes(item)?'Saved':'Save',()=>{setStep(index);toggle(item);if(screen.slug==='chat-list')next();})}</View>)}
  {!!message&&<Text accessibilityRole="alert" style={styles.card}>{message}</Text>}
 </ScrollView>;
}
const styles=StyleSheet.create({page:{padding:24,gap:20,flexGrow:1,backgroundColor:'#fafafa'},eyebrow:{fontSize:11,letterSpacing:2,color:'#71717a',fontWeight:'600'},heading:{fontSize:30,fontWeight:'700',color:'#18181b'},title:{fontSize:18,fontWeight:'600',color:'#18181b'},text:{fontSize:16,lineHeight:24,color:'#18181b'},muted:{fontSize:14,lineHeight:22,color:'#71717a'},input:{minHeight:48,borderWidth:1,borderColor:'#d4d4d8',borderRadius:12,padding:12,color:'#18181b'},button:{minHeight:44,backgroundColor:'#18181b',padding:12,borderRadius:12,alignItems:'center',justifyContent:'center'},buttonText:{fontSize:14,color:'white',fontWeight:'600'},card:{padding:16,gap:12,borderWidth:1,borderColor:'#e4e4e7',borderRadius:16,backgroundColor:'white',color:'#18181b'},illustration:{height:180,backgroundColor:'#e4e4e7',borderRadius:24,alignItems:'center',justifyContent:'center'},row:{flexDirection:'row',flexWrap:'wrap',gap:8,alignItems:'center',justifyContent:'space-between'},day:{width:36,minHeight:44,borderRadius:8,alignItems:'center',justifyContent:'center'}});
`

const flutterRenderer = `import 'package:flutter/material.dart';
class MobileScreen extends StatefulWidget {
 final Map<String, dynamic> screen; final VoidCallback? onNext;
 const MobileScreen({super.key, required this.screen, this.onNext});
 @override State<MobileScreen> createState()=>_MobileScreenState();
}
class _MobileScreenState extends State<MobileScreen> {
 int step=0,quantity=1; String message='',input=''; final selected=<String>{}, values=<String,String>{}, messages=<String>[]; final composer=TextEditingController();
 @override void dispose(){composer.dispose();super.dispose();}
 void toggle(String item)=>setState((){if(!selected.add(item))selected.remove(item);});
 void next(){if(widget.onNext!=null){widget.onNext!();}else{setState(()=>message='Ready for your next step.');}}
 Widget action(String label, VoidCallback run)=>Padding(padding:const EdgeInsets.symmetric(vertical:4),child:FilledButton(onPressed:run,child:Text(label)));
 Widget card(String title,{Widget? child})=>Card(elevation:0,color:Colors.white,shape:RoundedRectangleBorder(borderRadius:BorderRadius.circular(16),side:const BorderSide(color:Color(0xffe4e4e7))),child:Padding(padding:const EdgeInsets.all(16),child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[Text(title,style:const TextStyle(fontSize:18,fontWeight:FontWeight.w600)),if(child!=null)child])));
 @override Widget build(BuildContext context){
  final s=widget.screen,slug=s['slug'] as String,category=s['category'] as String,items=(s['items'] as List).cast<String>();
  final form=(category=='Authentication'&&!['social-sign-in','biometric-prompt','password-success'].contains(slug))||['checkout','edit-profile'].contains(slug);
  final fields=slug=='otp-verification'?['Verification code']:slug=='sign-up-multistep'?(step==0?['Full name','Email address']:step==1?['Password']:<String>[]):items;
  void submit(){
   if(fields.any((label)=>(values[label]??'').trim().isEmpty)){setState(()=>message='Please complete every field.');return;}
   if(fields.contains('Email address')&&!RegExp(r'^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$').hasMatch(values['Email address']??'')){setState(()=>message='Enter a valid email address.');return;}
   if(fields.contains('Password')&&(values['Password']??'').length<8){setState(()=>message='Use at least 8 characters.');return;}
   if(slug=='otp-verification'&&!RegExp(r'^\\d{6}$').hasMatch(values['Verification code']??'')){setState(()=>message='Enter a six-digit code.');return;}
   if(slug=='sign-up-multistep'&&step<2){setState((){step++;message='';});return;}
   setState(()=>message=category=='Authentication'?'Validated locally. No credentials sent or account created.':'Changes saved in this preview.');
  }
  final content=<Widget>[];
  if(form){for(final label in fields){content.add(Padding(padding:const EdgeInsets.only(bottom:16),child:TextField(key:ValueKey(label),obscureText:label=='Password',decoration:InputDecoration(labelText:label,border:const OutlineInputBorder()),onChanged:(text)=>values[label]=text)));}content.add(action(slug=='sign-up-multistep'&&step<2?'Continue':'Validate form',submit));}
  else if(category=='Onboarding'){
   content.add(Container(height:180,decoration:BoxDecoration(color:const Color(0xffe4e4e7),borderRadius:BorderRadius.circular(24)),child:Center(child:Icon([Icons.circle_outlined,Icons.diamond_outlined,Icons.landscape_outlined][step%3],size:80))));
   content.add(Padding(padding:const EdgeInsets.symmetric(vertical:16),child:Text(items[step],style:const TextStyle(fontSize:22,fontWeight:FontWeight.bold))));
   if(slug=='personalization-quiz'){content.addAll(items.map((item)=>action((selected.contains(item)?'✓ ':'')+item,()=>toggle(item))));}
   content.add(action(slug.contains('permission')?'Enable in demo':step<items.length-1?'Continue':'Get started',(){if(slug.contains('permission')){setState(()=>message='Preference saved. No device permission requested.');}else if(step<items.length-1){setState(()=>step++);}else{next();}}));content.add(action('Maybe later',next));
  }else if(category=='Navigation'){
   content.add(card(items[step],child:const Padding(padding:EdgeInsets.symmetric(vertical:32),child:Text('Selected mobile view'))));
   content.add(Wrap(spacing:8,children:items.asMap().entries.map((entry)=>action(entry.value,()=>setState(()=>step=entry.key))).toList()));
   if(slug=='tabs-with-fab')content.add(action('+ Create',()=>setState(()=>message='A new idea was added.')));
  }else if(slug=='shopping-cart'){
   content.add(card('Canvas weekender',child:Column(children:[const Text('Natural cotton · 48 dollars each'),Row(mainAxisAlignment:MainAxisAlignment.spaceBetween,children:[action('−',()=>setState(()=>quantity=quantity>1?quantity-1:1)),Text(quantity.toString()),action('+',()=>setState(()=>quantity++))])])));
   content.add(Text('Total: '+(quantity*48).toString()+' dollars',style:const TextStyle(fontSize:22,fontWeight:FontWeight.bold)));content.add(action('Continue to checkout',next));
  }else if(slug=='chat-conversation'||slug=='comments-sheet'){
   content.addAll([...items,...messages].map((text)=>card(text)));content.add(TextField(controller:composer,decoration:const InputDecoration(labelText:'Message',border:OutlineInputBorder())));content.add(action('Send',(){if(composer.text.trim().isNotEmpty)setState((){messages.add(composer.text.trim());composer.clear();});}));
  }else if(slug=='settings'){
   content.addAll(items.map((item)=>SwitchListTile(title:Text(item),value:selected.contains(item),onChanged:(_)=>toggle(item))));
  }else if(slug=='search-results'){
   content.add(TextField(decoration:const InputDecoration(labelText:'Search',border:OutlineInputBorder()),onChanged:(text)=>setState(()=>input=text)));content.addAll(items.where((item)=>item.toLowerCase().contains(input.toLowerCase())).map((item)=>action(item,()=>setState(()=>message=item+' selected'))));
  }else if(slug=='calendar-schedule'){
   content.add(const Text('November · sample schedule'));content.add(Wrap(spacing:4,children:List.generate(30,(index)=>SizedBox(width:40,height:44,child:TextButton(onPressed:()=>setState(()=>step=index),child:Text((index+1).toString()))))));content.add(Text('November '+(step+1).toString()));content.addAll(items.map((item)=>card(item)));
  }else if(slug=='order-tracking'){
   content.addAll(items.asMap().entries.map((entry)=>card((entry.key<=step?'✓ ':'○ ')+entry.value)));content.add(action('Advance demo delivery',()=>setState(()=>step=(step+1)%items.length)));
  }else if(slug=='article-reader'){
   content.addAll(items.map((item)=>card(item,child:const Padding(padding:EdgeInsets.only(top:12),child:Text('A quieter interface gives important ideas room to breathe. Choose one useful action, make it clear, and leave enough space for the person using it.')))));
  }else if(slug=='biometric-prompt'||slug=='social-sign-in'){
   content.addAll(items.map((item)=>action(item,()=>setState(()=>message='Interface demo. Connect your app authentication provider for '+item+'.'))));
  }else{
   content.addAll(items.asMap().entries.map((entry)=>card(entry.value,child:action(slug=='payment-methods'||slug=='location-picker'?(step==entry.key?'Selected':'Select'):selected.contains(entry.value)?'Saved':'Save',(){setState(()=>step=entry.key);toggle(entry.value);if(slug=='chat-list')next();}))));
   if(slug=='product-detail')content.add(action('Add to bag',next));
  }
  return ListView(padding:const EdgeInsets.all(24),children:[Text(category.toUpperCase()+' / MOBOUI',style:const TextStyle(fontSize:11,letterSpacing:2,color:Color(0xff71717a))),const SizedBox(height:20),Text(s['headline'] as String,style:const TextStyle(fontSize:30,fontWeight:FontWeight.bold)),const SizedBox(height:12),Text(s['subtitle'] as String,style:const TextStyle(fontSize:14,height:1.6,color:Color(0xff71717a))),const SizedBox(height:24),...content,if(message.isNotEmpty)Padding(padding:const EdgeInsets.only(top:16),child:Semantics(liveRegion:true,child:Text(message)))]);
 }
}
`

function nativeApp(configs:ScreenDefinition[],tabs:string[],multi:boolean){
 return `${multi?"import React, { useState } from 'react';\nimport { View, Text, Pressable, SafeAreaView } from 'react-native';\nimport { MobileScreen } from './screens/MobileScreen';\nimport { screens } from './data/screens';\nimport { palette } from './theme/palette';":nativeRenderer+"\nconst screens="+JSON.stringify(configs)+";\n"}
export default function App(){${multi?'const [active,setActive]=useState(0);':"const active=0;"}
 return ${multi?`<SafeAreaView style={{flex:1,backgroundColor:palette.background}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',padding:12}}><Pressable accessibilityLabel="Go back" onPress={()=>setActive(Math.max(0,active-1))} style={{minHeight:44,justifyContent:'center'}}><Text>‹ Back</Text></Pressable><Text>{screens[active].name}</Text></View><View style={{flex:1}}><MobileScreen key={active} screen={screens[active]} onNext={()=>setActive((active+1)%screens.length)}/></View><View style={{flexDirection:'row',borderTopWidth:1,borderColor:palette.border}}>{${JSON.stringify(tabs)}.map((label,index)=><Pressable key={label} accessibilityRole="tab" accessibilityState={{selected:active===index}} onPress={()=>setActive(index)} style={{flex:1,minHeight:56,justifyContent:'center',alignItems:'center'}}><Text style={{fontWeight:active===index?'700':'400',color:palette.text}}>{label}</Text></Pressable>)}</View></SafeAreaView>`:'<View style={{flex:1}}><MobileScreen screen={screens[0]}/></View>'};}
`
}
function flutterApp(configs:ScreenDefinition[],tabs:string[],multi:boolean){return `${multi?"import 'package:flutter/material.dart';\nimport 'screens/mobile_screen.dart';":flutterRenderer}\nimport 'dart:convert';
final screens=(jsonDecode(r'''${JSON.stringify(configs)}''') as List).cast<Map<String,dynamic>>();
void main()=>runApp(MaterialApp(debugShowCheckedModeBanner:false,theme:ThemeData(colorSchemeSeed:const Color(0xffc026d3),useMaterial3:true,scaffoldBackgroundColor:const Color(0xfffafafa)),home:const StarterApp()));
class StarterApp extends StatefulWidget{const StarterApp({super.key});@override State<StarterApp> createState()=>_StarterAppState();}
class _StarterAppState extends State<StarterApp>{int active=0;@override Widget build(BuildContext context)=>Scaffold(${multi?"appBar:AppBar(title:Text(screens[active]['name'] as String),leading:IconButton(tooltip:'Go back',icon:const Icon(Icons.arrow_back),onPressed:()=>setState(()=>active=active>0?active-1:0))),":''}body:SafeArea(child:MobileScreen(key:ValueKey(active),screen:screens[active],onNext:()=>setState(()=>active=(active+1)%screens.length)))${multi?`,bottomNavigationBar:NavigationBar(selectedIndex:active,onDestinationSelected:(index)=>setState(()=>active=index),destinations:[${tabs.map((label,index)=>`NavigationDestination(icon:Icon(${['Icons.home_outlined','Icons.explore_outlined','Icons.person_outline','Icons.shopping_bag_outlined'][index%4]}),label:${JSON.stringify(label)})`).join(',')}])`:''});}
`}
export function screenCode(screen:ScreenDefinition){
 const reactNative=nativeApp([screen],[],false)
 // Dart imports must precede all declarations, including the generated renderer.
 const flutter=flutterApp([screen],[],false).replace("\nimport 'dart:convert';",'').replace("import 'package:flutter/material.dart';","import 'package:flutter/material.dart';\nimport 'dart:convert';")
 return {reactNative,expo:reactNative,flutter}
}
export function templateFiles(template:AppTemplate,framework:PlaygroundFramework):ProjectFiles{
 const configs=templateScreens(template)
 if(framework==='flutter')return {'lib/main.dart':flutterApp(configs,template.tabs,true),'lib/screens/mobile_screen.dart':flutterRenderer}
 return {'App.tsx':nativeApp(configs,template.tabs,true),'screens/MobileScreen.tsx':nativeRenderer,'data/screens.ts':`export const screens=${JSON.stringify(configs,null,2)};`,'theme/palette.ts':"export const palette={background:'#fafafa',text:'#18181b',border:'#e4e4e7'};\n"}
}
