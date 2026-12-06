import type { ComponentDefinition } from '@/types'

/** Each example is a standalone application; it depends only on framework primitives. */
export function componentCode(slug: string, title: string) {
  const text = (value: string) => `<Text style={styles.text}>${value}</Text>`
  const press = (label: string, action = 'setCount(count + 1)') => `<Pressable accessibilityRole="button" style={styles.button} onPress={() => ${action}}><Text style={styles.buttonText}>${label}</Text></Pressable>`
  let rn = ''
  let dart = ''
  const dartButton = (label: string, action = 'setState(() => count++)') => `FilledButton(onPressed: () => ${action}, child: const Text('${label}'))`
  const selection = ['bottom-tab-bar', 'top-navigation-bar', 'side-nav', 'bread-crumb', 'step-indicator']
  const overlays = ['drawer-menu', 'alert-dialog', 'bottom-sheet', 'fullscreen-modal', 'confirm-dialog', 'tooltip-popover', 'backdrop', 'action-sheet', 'context-menu', 'long-press-menu']
  if (slug.endsWith('button') || slug === 'floating-action-button') {
    const label = slug === 'icon-button' ? 'Favorite' : slug === 'floating-action-button' ? '+' : 'Continue'
    rn = `<Pressable accessibilityLabel="${label}" accessibilityRole="button" disabled={${slug === 'loading-button'}} onPress={() => setCount(count + 1)} style={({ pressed }) => [styles.button, ${slug === 'secondary-button' || slug === 'ghost-button' ? "{ backgroundColor: 'transparent', borderWidth: 1, borderColor: '#18181b' }," : ''} pressed && { opacity: 0.7 }, ${slug === 'floating-action-button' || slug === 'icon-button' ? '{ borderRadius: 28, width: 56 },' : ''}]}>
      ${slug === 'loading-button' ? '<ActivityIndicator color="#ffffff" />' : `<Text style={[styles.buttonText, ${slug === 'secondary-button' || slug === 'ghost-button' ? "{ color: '#18181b' }" : '{}'}]}>${label}</Text>`}
    </Pressable>${text('Presses: {count}')}`
    dart = `${slug === 'loading-button' ? 'const FilledButton(onPressed: null, child: SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2)))' : slug === 'icon-button' ? 'IconButton.filled(tooltip: "Favorite", onPressed: () => setState(() => count++), icon: const Icon(Icons.favorite_border))' : slug === 'floating-action-button' ? 'FloatingActionButton(onPressed: () => setState(() => count++), child: const Icon(Icons.add))' : `${slug === 'secondary-button' ? 'OutlinedButton' : slug === 'ghost-button' ? 'TextButton' : 'FilledButton'}(onPressed: () => setState(() => count++), child: const Text('${label}'))`}, Text('Presses: $count')`
  } else if (slug.endsWith('card') && slug !== 'swipe-card') {
    const heading = slug === 'profile-card' ? 'Alex Jordan' : slug === 'pricing-card' ? 'Personal plan' : slug === 'stat-card' ? 'Weekly activity' : 'Made for everyday'
    const description = slug === 'profile-card' ? 'Mobile designer · Bengaluru' : slug === 'pricing-card' ? '$12 / month · sample pricing' : slug === 'stat-card' ? '127 completed sessions' : 'Thoughtful details, ready to make your own.'
    rn = `<View style={styles.card}>${slug === 'media-card' ? '<View style={{ height: 140, backgroundColor: "#e4e4e7", alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 60 }}>△</Text></View>' : ''}${text(heading)}${text(description)}${press("{enabled ? 'Saved' : 'Save card'}", 'setEnabled(!enabled)')}</View>`
    dart = `Card(child: Padding(padding: const EdgeInsets.all(20), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [${slug === 'media-card' ? 'const SizedBox(height: 120, child: Center(child: Icon(Icons.landscape, size: 72))),' : ''}const Text('${heading}', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)), const SizedBox(height: 12), Text(${JSON.stringify(description).replace('$', '\\$')}), const SizedBox(height: 16), FilledButton(onPressed: () => setState(() => enabled = !enabled), child: Text(enabled ? 'Saved' : 'Save card'))])))`
  } else if (['text-input', 'text-area', 'search-input', 'otp-input', 'date-picker'].includes(slug)) {
    rn = `<Text style={styles.text}>${slug === 'date-picker' ? 'Date (YYYY-MM-DD)' : slug === 'otp-input' ? 'Verification code' : 'Your message'}</Text><TextInput accessibilityLabel="${title}" style={styles.input} value={value} onChangeText={setValue} placeholder="${slug === 'date-picker' ? '2026-11-22' : 'Type here'}" ${slug === 'text-area' ? 'multiline numberOfLines={4}' : ''} ${slug === 'otp-input' ? 'keyboardType="number-pad" maxLength={6}' : ''} />${slug === 'search-input' ? "{['Button', 'Card', 'Switch'].filter(item => item.toLowerCase().includes(value.toLowerCase())).map(item => <Text key={item} style={styles.text}>{item}</Text>)}" : text('Current value: {value}')}`
    dart = slug === 'date-picker' ? `FilledButton(onPressed: () async { final chosen = await showDatePicker(context: context, initialDate: DateTime.now(), firstDate: DateTime(2020), lastDate: DateTime(2035)); if (chosen != null) setState(() => value = chosen.toIso8601String().split('T').first); }, child: const Text('Choose date')), Text(value)` : `TextField(decoration: const InputDecoration(labelText: '${slug === 'otp-input' ? 'Verification code' : 'Your message'}', border: OutlineInputBorder()), ${slug === 'text-area' ? 'maxLines: 4,' : ''} ${slug === 'otp-input' ? 'maxLength: 6, keyboardType: TextInputType.number,' : ''} onChanged: (text) => setState(() => value = text)), ${slug === 'search-input' ? "...['Button', 'Card', 'Switch'].where((item) => item.toLowerCase().contains(value.toLowerCase())).map((item) => ListTile(title: Text(item)))" : "Text('Current value: $value')"}`
  } else if (slug === 'checkbox' || slug === 'switch') {
    rn = `<View style={styles.row}><Text style={styles.text}>Notifications</Text><Switch accessibilityLabel="Notifications" value={enabled} onValueChange={setEnabled} /></View>${text("{enabled ? 'Enabled' : 'Disabled'}")}`
    dart = `${slug === 'checkbox' ? 'CheckboxListTile' : 'SwitchListTile'}(title: const Text('Notifications'), value: enabled, onChanged: (next) => setState(() => enabled = next ?? false))`
  } else if (slug === 'radio-group' || slug === 'dropdown-select') {
    rn = `{['Standard', 'Express', 'Same day'].map((item, index) => <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected === index }} key={item} onPress={() => setSelected(index)} style={styles.card}><Text style={styles.text}>{selected === index ? '● ' : '○ '}{item}</Text></Pressable>)}`
    dart = slug === 'dropdown-select' ? `DropdownButton<int>(value: selected, isExpanded: true, items: const [DropdownMenuItem(value: 0, child: Text('Flutter')), DropdownMenuItem(value: 1, child: Text('React Native')), DropdownMenuItem(value: 2, child: Text('Expo'))], onChanged: (next) => setState(() => selected = next ?? 0))` : `...['Standard', 'Express', 'Same day'].asMap().entries.map((item) => RadioListTile<int>(title: Text(item.value), value: item.key, groupValue: selected, onChanged: (next) => setState(() => selected = next ?? 0)))`
  } else if (slug === 'slider') {
    rn = `${text('Volume: {count}%')}<View onLayout={event => setTrackWidth(event.nativeEvent.layout.width)} onStartShouldSetResponder={() => true} onResponderMove={event => setCount(Math.round(Math.max(0, Math.min(100, event.nativeEvent.locationX / trackWidth * 100))))} onResponderGrant={event => setCount(Math.round(Math.max(0, Math.min(100, event.nativeEvent.locationX / trackWidth * 100))))} style={{ height: 44, justifyContent: 'center' }} accessibilityRole="adjustable" accessibilityValue={{ min: 0, max: 100, now: count }}><View style={{ height: 6, borderRadius: 3, backgroundColor: '#d4d4d8' }}><View style={{ height: 6, width: (count + '%') as DimensionValue, backgroundColor: '#18181b' }} /></View></View>${press('Increase volume', 'setCount(Math.min(100, count + 10))')}`.replace(/\\`/g, '`')
    dart = `Text('Volume: $count%'), Slider(value: count.toDouble(), max: 100, divisions: 100, label: '$count', onChanged: (next) => setState(() => count = next.round()))`
  } else if (selection.includes(slug)) {
    rn = `<View style={styles.row}>{['Home', 'Discover', 'Profile'].map((item, index) => <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: selected === index }} style={[styles.button, { flex: 1, opacity: selected === index ? 1 : 0.45 }]} onPress={() => setSelected(index)}><Text style={styles.buttonText}>{item}</Text></Pressable>)}</View><View style={styles.card}><Text style={styles.text}>{['Your overview', 'Explore new ideas', 'Your profile'][selected]}</Text></View>`
    dart = `NavigationBar(selectedIndex: selected, onDestinationSelected: (index) => setState(() => selected = index), destinations: const [NavigationDestination(icon: Icon(Icons.home_outlined), label: 'Home'), NavigationDestination(icon: Icon(Icons.explore_outlined), label: 'Discover'), NavigationDestination(icon: Icon(Icons.person_outline), label: 'Profile')]), Text(['Your overview', 'Explore new ideas', 'Your profile'][selected])`
  } else if (overlays.includes(slug)) {
    rn = `${press('Open options', 'setEnabled(true)')}<Modal visible={enabled} transparent animationType="slide" onRequestClose={() => setEnabled(false)}><View style={{ flex: 1, backgroundColor: '#00000066', justifyContent: '${slug.includes('sheet') ? 'flex-end' : 'center'}', padding: 24 }}><View style={styles.card}>${text('Choose an action')}${press('Confirm', "(setEnabled(false), setValue('Action confirmed'))")}${press('Cancel', 'setEnabled(false)')}</View></View></Modal>${text('{value}')}`
    dart = `${dartButton('Open options', slug.includes('sheet') ? "showModalBottomSheet<void>(context: context, builder: (sheetContext) => Padding(padding: const EdgeInsets.all(24), child: Column(mainAxisSize: MainAxisSize.min, children: [const Text('Choose an action'), TextButton(onPressed: () => Navigator.pop(sheetContext), child: const Text('Done'))])))" : "showDialog<void>(context: context, builder: (dialogContext) => AlertDialog(title: const Text('Choose an action'), content: const Text('This action affects only this preview.'), actions: [TextButton(onPressed: () => Navigator.pop(dialogContext), child: const Text('Cancel')), FilledButton(onPressed: () { Navigator.pop(dialogContext); setState(() => value = 'Action confirmed'); }, child: const Text('Confirm'))]))")}, Text(value)`
  } else if (['heading', 'body-text', 'caption', 'code-text'].includes(slug)) {
    const copy = slug === 'heading' ? 'Make room for better ideas.' : slug === 'code-text' ? 'const theme = { radius: 12 };' : 'A clear type hierarchy makes small screens easier to read. Start with the information people need most.'
    rn = `<Text selectable style={[styles.text, { fontSize: ${slug === 'heading' ? 32 : slug === 'caption' ? 12 : 16}, ${slug === 'code-text' ? "fontFamily: 'monospace'," : ''} }]}>{${JSON.stringify(copy)}}</Text>`
    dart = `SelectableText(${JSON.stringify(copy)}, style: const TextStyle(fontSize: ${slug === 'heading' ? 32 : slug === 'caption' ? 12 : 16}, ${slug === 'code-text' ? "fontFamily: 'monospace'," : ''}))`
  } else if (['badge', 'tag', 'chip'].includes(slug)) {
    rn = `<View style={styles.row}>{items.map(item => <Pressable key={item} style={styles.button} onPress={() => setItems(items.filter(entry => entry !== item))}><Text style={styles.buttonText}>{item} ×</Text></Pressable>)}</View>${press('Reset tags', "setItems(['Design', 'Build', 'Ship'])")}`
    dart = `Wrap(spacing: 8, children: items.map((item) => InputChip(label: Text(item), onDeleted: () => setState(() => items.remove(item)))).toList()), ${dartButton('Reset tags', "setState(() => items = ['Design', 'Build', 'Ship'])")}`
  } else if (slug === 'toast' || slug === 'snackbar') {
    rn = `${press('Save changes', 'setEnabled(true)')}{enabled && <View style={styles.card}>${text('Changes saved')}${press('Undo', 'setEnabled(false)')}</View>}`
    dart = dartButton('Save changes', "ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: const Text('Changes saved'), action: SnackBarAction(label: 'Undo', onPressed: () => setState(() => value = 'Save undone'))))") + ', Text(value)'
  } else if (slug === 'progress-bar') {
    rn = `${text('Upload: {count}%')}<View style={{ height: 8, backgroundColor: '#e4e4e7', borderRadius: 4 }}><View style={{ height: 8, width: (count + '%') as DimensionValue, backgroundColor: '#18181b', borderRadius: 4 }} /></View>${press('Advance upload', 'setCount(count >= 100 ? 0 : count + 20)')}`.replace(/\\`/g, '`')
    dart = `Text('Upload: $count%'), LinearProgressIndicator(value: count / 100), ${dartButton('Advance upload', 'setState(() => count = count >= 100 ? 0 : count + 20)')}`
  } else if (slug === 'loading-skeleton') {
    rn = `<View accessibilityLabel="Loading content" style={{ gap: 16 }}><View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#d4d4d8' }} /><View style={{ width: '75%', height: 16, borderRadius: 4, backgroundColor: '#d4d4d8' }} /><View style={{ height: 16, borderRadius: 4, backgroundColor: '#e4e4e7' }} /></View>`
    dart = `Semantics(label: 'Loading content', child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [const CircleAvatar(radius: 24, backgroundColor: Color(0xffd4d4d8)), const SizedBox(height: 16), Container(height: 16, width: 200, color: const Color(0xffd4d4d8)), const SizedBox(height: 12), Container(height: 16, color: const Color(0xffe4e4e7))]))`
  } else if (['empty-state', 'error-state', 'success-state'].includes(slug)) {
    const heading = slug === 'empty-state' ? 'No saved items yet' : slug === 'error-state' ? 'Could not load this view' : 'You are all set'
    rn = `${text(heading)}${text('Your work stays on this device.')}${press(slug === 'error-state' ? 'Try again' : 'Continue', "setValue('Ready to continue')")}${text('{value}')}`
    dart = `const Icon(${slug === 'error-state' ? 'Icons.error_outline' : slug === 'success-state' ? 'Icons.check_circle_outline' : 'Icons.inbox_outlined'}, size: 48), const Text('${heading}'), const Text('Your work stays on this device.'), ${dartButton(slug === 'error-state' ? 'Try again' : 'Continue', "setState(() => value = 'Ready to continue')")}, Text(value)`
  } else if (slug === 'data-table') {
    rn = `${press('Sort builds', 'setEnabled(!enabled)')}{(enabled ? [['Atlas', 18], ['Orbit', 12], ['Sprout', 6]] : [['Sprout', 6], ['Orbit', 12], ['Atlas', 18]]).map(([name, total]) => <View key={name} style={styles.row}><Text style={styles.text}>{name}</Text><Text style={styles.text}>{total} builds</Text></View>)}`
    dart = `DataTable(sortColumnIndex: 1, sortAscending: !enabled, columns: [const DataColumn(label: Text('Project')), DataColumn(label: const Text('Builds'), numeric: true, onSort: (_, ascending) => setState(() => enabled = !ascending))], rows: (enabled ? [['Atlas', 18], ['Orbit', 12], ['Sprout', 6]] : [['Sprout', 6], ['Orbit', 12], ['Atlas', 18]]).map((row) => DataRow(cells: [DataCell(Text(row[0].toString())), DataCell(Text(row[1].toString()))])).toList())`
  } else if (slug === 'avatar-group') {
    rn = `<View style={styles.row}>{['AJ', 'MK', 'SP', '+3'].map(name => <Pressable key={name} accessibilityLabel={'Team member ' + name} onPress={() => setValue(name)} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#e4e4e7', justifyContent: 'center', alignItems: 'center' }}><Text>{name}</Text></Pressable>)}</View>${text('Selected: {value}')}`
    dart = `Wrap(spacing: 8, children: ['AJ', 'MK', 'SP', '+3'].map((name) => InkWell(onTap: () => setState(() => value = name), child: CircleAvatar(child: Text(name)))).toList()), Text('Selected: $value')`
  } else if (slug === 'accordion' || slug === 'collapsible') {
    rn = `${press('What is included?', 'setEnabled(!enabled)')}{enabled && <Text style={styles.text}>Accessible controls and editable source for your next mobile project.</Text>}`
    dart = `const ExpansionTile(title: Text('What is included?'), children: [Padding(padding: EdgeInsets.all(16), child: Text('Accessible controls and editable source for your next mobile project.'))])`
  } else if (['image-viewer', 'carousel', 'grid-gallery'].includes(slug)) {
    rn = `<View style={styles.row}>{(${slug === 'grid-gallery' ? '[0, 1, 2, 3]' : '[selected]'}).map(index => <Pressable key={index} accessibilityLabel={'Illustration ' + (index + 1)} onPress={() => setSelected((selected + 1) % 3)} style={{ flex: 1, minHeight: 160, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e4e4e7', borderRadius: 16 }}><Text style={{ fontSize: 64 }}>{['△', '◯', '◇', '□'][index]}</Text></Pressable>)}</View>${press('Next illustration', 'setSelected((selected + 1) % 3)')}`
    dart = `${slug === 'grid-gallery' ? 'Wrap(spacing: 12, runSpacing: 12, children: List.generate(4, (index) => SizedBox(width: 120, height: 120, child: Card(child: Icon([Icons.landscape, Icons.circle_outlined, Icons.diamond_outlined, Icons.square_outlined][index], size: 64)))))' : 'SizedBox(height: 220, child: Card(child: Center(child: Icon([Icons.landscape, Icons.circle_outlined, Icons.diamond_outlined][selected], size: 80))))'}, ${dartButton('Next illustration', 'setState(() => selected = (selected + 1) % 3)')}`
  } else if (slug === 'video-player' || slug === 'audio-player') {
    rn = `${text('Media transport controls')}${text('Attach your media source to the handlers in this component.')}${press("{enabled ? 'Pause' : 'Play'}", 'setEnabled(!enabled)')}${press('Seek forward', 'setCount(Math.min(100, count + 10))')}${text('Position: {count}%')}`
    dart = `const Text('Media transport controls'), const Text('Attach your media source to these handlers.'), IconButton(tooltip: enabled ? 'Pause' : 'Play', icon: Icon(enabled ? Icons.pause : Icons.play_arrow), onPressed: () => setState(() => enabled = !enabled)), Slider(value: count.toDouble(), max: 100, onChanged: (next) => setState(() => count = next.round()))`
  } else if (slug === 'swipe-card' || slug === 'drag-handle') {
    rn = `<View onStartShouldSetResponder={() => true} onResponderGrant={event => setDragStart(event.nativeEvent.pageX)} onResponderRelease={event => { if (Math.abs(event.nativeEvent.pageX - dragStart) > 40) setSelected((selected + 1) % 3) }} style={styles.card}>${text('Swipe this idea horizontally')}${text('Idea {selected + 1}')}</View>${press('Next idea', 'setSelected((selected + 1) % 3)')}`
    dart = `GestureDetector(onHorizontalDragEnd: (_) => setState(() => selected = (selected + 1) % 3), child: Card(child: Padding(padding: const EdgeInsets.all(40), child: Text('Swipe idea \${selected + 1}')))), ${dartButton('Next idea', 'setState(() => selected = (selected + 1) % 3)')}`
  } else if (slug === 'pull-to-refresh') {
    rn = `<ScrollView style={{ height: 300 }} refreshControl={<RefreshControl refreshing={enabled} onRefresh={() => { setEnabled(true); setTimeout(() => { setEnabled(false); setCount(count + 1) }, 600) }} />}>{['Latest ideas', 'Saved for later', 'From your team'].map(item => <Text key={item} style={styles.card}>{item}</Text>)}</ScrollView>${press('Refresh feed', 'setCount(count + 1)')}${text('Refreshes: {count}')}`
    dart = `SizedBox(height: 300, child: RefreshIndicator(onRefresh: () async { await Future<void>.delayed(const Duration(milliseconds: 600)); if (mounted) setState(() => count++); }, child: ListView(physics: const AlwaysScrollableScrollPhysics(), children: const [ListTile(title: Text('Latest ideas')), ListTile(title: Text('Saved for later')), ListTile(title: Text('From your team'))]))), Text('Refreshes: $count')`
  } else if (slug === 'spacer') {
    rn = `${text('First section')}<View style={{ height: count + 16, backgroundColor: '#f4f4f5' }} />${text('Next section')}${press('Increase spacing', 'setCount((count + 8) % 96)')}`
    dart = `const Text('First section'), SizedBox(height: count + 16.0), const Text('Next section'), ${dartButton('Increase spacing', 'setState(() => count = (count + 8) % 96)')}`
  } else if (slug === 'safe-area-view') {
    rn = `<SafeAreaView style={styles.card}>${text('Content inside safe area')}${text('System insets stay outside this region.')}</SafeAreaView>`
    dart = `const SafeArea(child: Padding(padding: EdgeInsets.all(24), child: Text('Content inside safe area. System insets stay outside this region.')))`
  } else if (slug === 'split-view') {
    rn = `<View style={styles.row}><View style={{ flex: 1 }}>{['Inbox', 'Saved', 'Archive'].map((item, index) => <Pressable key={item} style={styles.card} onPress={() => setSelected(index)}><Text>{item}</Text></Pressable>)}</View><View style={{ flex: 2, padding: 20 }}><Text style={styles.text}>{['Inbox', 'Saved', 'Archive'][selected]}</Text></View></View>`
    dart = `SizedBox(height: 260, child: Row(children: [NavigationRail(selectedIndex: selected, onDestinationSelected: (index) => setState(() => selected = index), labelType: NavigationRailLabelType.all, destinations: const [NavigationRailDestination(icon: Icon(Icons.inbox), label: Text('Inbox')), NavigationRailDestination(icon: Icon(Icons.bookmark), label: Text('Saved')), NavigationRailDestination(icon: Icon(Icons.archive), label: Text('Archive'))]), Expanded(child: Center(child: Text(['Inbox', 'Saved', 'Archive'][selected])))]))`
  } else if (slug === 'grid-layout') {
    rn = `<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{['Design', 'Develop', 'Review', 'Release'].map(item => <Pressable key={item} style={[styles.card, { width: '45%' }]} onPress={() => setValue(item)}><Text style={styles.text}>{item}</Text></Pressable>)}</View>${text('Selected: {value}')}`
    dart = `GridView.count(shrinkWrap: true, physics: const NeverScrollableScrollPhysics(), crossAxisCount: 2, crossAxisSpacing: 12, mainAxisSpacing: 12, children: ['Design', 'Develop', 'Review', 'Release'].map((item) => Card(child: InkWell(onTap: () => setState(() => value = item), child: Center(child: Text(item))))).toList()), Text('Selected: $value')`
  } else if (slug === 'timeline') {
    rn = `{['Order placed', 'Packed with care', 'Out for delivery'].map((item, index) => <View key={item} style={{ borderLeftWidth: 2, borderColor: '#a1a1aa', padding: 20 }}><Text style={styles.text}>● {item}</Text><Text>{9 + index}:00 AM</Text></View>)}`
    dart = `...['Order placed', 'Packed with care', 'Out for delivery'].asMap().entries.map((item) => ListTile(leading: const Icon(Icons.check_circle_outline), title: Text(item.value), subtitle: Text('\${item.key + 9}:00 AM')))`
  } else if (slug === 'stat-banner') {
    rn = `<View style={styles.row}>{[['Views', '12.8k'], ['Saves', '842'], ['Projects', '128']].map(([label, number]) => <View key={label} style={[styles.card, { flex: 1 }]}><Text style={{ fontSize: 22, fontWeight: '700' }}>{number}</Text><Text>{label}</Text></View>)}</View>`
    dart = `Row(children: [['Views', '12.8k'], ['Saves', '842'], ['Projects', '128']].map((item) => Expanded(child: Card(child: Padding(padding: const EdgeInsets.all(12), child: Column(children: [Text(item[1], style: const TextStyle(fontSize: 22)), Text(item[0])]))))).toList())`
  } else {
    rn = `<ScrollView style={{ maxHeight: 360 }}>{Array.from({ length: ${slug === 'scroll-view' ? 12 : 3} }, (_, index) => <Pressable key={index} onPress={() => setSelected(index)} style={styles.card}><Text style={styles.text}>${slug === 'list-item' ? "{['Account', 'Notifications', 'Appearance'][index]}" : 'Scrollable row {index + 1}'} {selected === index ? '✓' : '›'}</Text></Pressable>)}</ScrollView>`
    dart = `SizedBox(height: 360, child: ListView.builder(itemCount: ${slug === 'scroll-view' ? 12 : 3}, itemBuilder: (context, index) => ListTile(title: Text(${slug === 'list-item' ? "['Account', 'Notifications', 'Appearance'][index]" : "'Scrollable row ${index + 1}'"}), trailing: Icon(selected == index ? Icons.check : Icons.chevron_right), onTap: () => setState(() => selected = index))))`
  }
  const reactNative = `import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, Switch, ScrollView, SafeAreaView, Modal, ActivityIndicator, RefreshControl, StyleSheet, type DimensionValue } from 'react-native';

export default function App() {
  const [count, setCount] = useState(0);
  const [enabled, setEnabled] = useState(false);
  const [selected, setSelected] = useState(0);
  const [value, setValue] = useState('');
  const [items, setItems] = useState(['Design', 'Build', 'Ship']);
  const [trackWidth, setTrackWidth] = useState(300);
  const [dragStart, setDragStart] = useState(0);
  return <SafeAreaView style={styles.screen}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text style={styles.title}>${title}</Text>
    ${rn}
  </ScrollView></SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fafafa' },
  content: { padding: 24, gap: 16, flexGrow: 1 },
  title: { fontSize: 24, fontWeight: '700', color: '#18181b', marginBottom: 12 },
  text: { fontSize: 16, lineHeight: 24, color: '#18181b' },
  button: { minHeight: 44, borderRadius: 12, backgroundColor: '#18181b', padding: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 14, fontWeight: '600', color: '#ffffff' },
  card: { padding: 16, borderWidth: 1, borderColor: '#d4d4d8', borderRadius: 12, backgroundColor: '#ffffff', gap: 12, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  input: { minHeight: 44, padding: 12, borderWidth: 1, borderColor: '#a1a1aa', borderRadius: 8, color: '#18181b' },
});`
  const flutter = `import 'package:flutter/material.dart';

void main() => runApp(MaterialApp(debugShowCheckedModeBanner: false, theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xffc026d3)), useMaterial3: true), home: const ComponentDemo()));

class ComponentDemo extends StatefulWidget {
  const ComponentDemo({super.key});
  @override
  State<ComponentDemo> createState() => _ComponentDemoState();
}
class _ComponentDemoState extends State<ComponentDemo> {
  int count = 0;
  int selected = 0;
  bool enabled = false;
  String value = '';
  List<String> items = ['Design', 'Build', 'Ship'];
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('${title}')),
    body: SafeArea(child: SingleChildScrollView(padding: const EdgeInsets.all(24), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, spacing: 16, children: [
      ${dart}
    ]))),
  );
}`
  return { reactNative, expo: reactNative, flutter }
}

export function enrichComponent(component: ComponentDefinition): ComponentDefinition {
  return {
    ...component,
    code: componentCode(component.slug, component.name.replace(/([a-z])([A-Z])/g, '$1 $2')),
    props: [
      { name: 'label', type: 'string', default: 'Continue', required: false, description: 'Accessible label or primary action text in the example.' },
      { name: 'disabled', type: 'boolean', default: 'false', required: false, description: 'Disables actions when work cannot proceed.' },
      { name: 'onPress / onPressed', type: '() => void / VoidCallback', required: false, description: 'Called when the primary control is activated.' },
      { name: 'style / theme', type: 'ViewStyle / ThemeData', required: false, description: 'Adapt spacing and color through the framework styling system.' },
    ],
  }
}
