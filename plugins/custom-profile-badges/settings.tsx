import Page from '@valenced/components/Page'
import { Design } from '@valenced/discord/design'
import type { PluginSettingsComponent } from '@valenced/plugins/types'
import type { ComponentProps } from 'react'
import { useState } from 'react'
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { DEFAULT_SETTINGS, normalizeBadge } from './badges'
import type { BadgeSettings, CustomBadge } from './badges'

type Props = ComponentProps<PluginSettingsComponent<{ jsonStorage: BadgeSettings }>>
const { TableRowGroup } = Design
const inputStyle = {
  backgroundColor: 'rgba(128,128,128,0.12)', borderRadius: 8, color: '#f2f2f2',
  paddingHorizontal: 12, paddingVertical: 10, marginTop: 7,
} as const

export default function SettingsComponent({ api: { jsonStorage: storage } }: Props) {
  const saved = storage.use() ?? DEFAULT_SETTINGS
  const settings = { ...DEFAULT_SETTINGS, ...saved }
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [description, setDescription] = useState('')
  const [iconUrl, setIconUrl] = useState('')
  const [rarity, setRarity] = useState('Common')
  const [rarityColor, setRarityColor] = useState('#8b8b8b')
  const [buttonLabel, setButtonLabel] = useState('')
  const [buttonUrl, setButtonUrl] = useState('')
  const [editingId, setEditingId] = useState<string | undefined>()

  const update = (patch: Partial<BadgeSettings>) => { void storage.set({ ...settings, ...patch }) }
  const resetForm = () => {
    setTitle(''); setSubtitle(''); setDescription(''); setIconUrl('')
    setRarity('Common'); setRarityColor('#8b8b8b')
    setButtonLabel(''); setButtonUrl(''); setEditingId(undefined)
  }
  const edit = (badge: CustomBadge) => {
    setEditingId(badge.id); setTitle(badge.title); setSubtitle(badge.subtitle)
    setDescription(badge.description); setIconUrl(badge.iconUrl); setRarity(badge.rarity)
    setRarityColor(badge.rarityColor); setButtonLabel(badge.buttonLabel); setButtonUrl(badge.buttonUrl)
  }
  const save = () => {
    const id = editingId ?? 'custom-' + Date.now().toString(36)
    const badge = normalizeBadge({ id, title, subtitle, description, iconUrl, rarity, rarityColor, buttonLabel, buttonUrl, enabled: true })
    if (!badge) {
      Alert.alert('Check your badge', 'Enter a title and a valid HTTP or HTTPS icon URL.')
      return
    }
    update({ badges: editingId
      ? settings.badges.map(item => item.id === editingId ? badge : item)
      : [...settings.badges, badge] })
    resetForm()
  }
  const remove = (id: string) => Alert.alert('Delete badge?', 'This removes the badge from this device.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () =>
      update({ badges: settings.badges.filter(item => item.id !== id) }) },
  ])
  const field = (label: string, value: string, change: (value: string) => void, placeholder: string) => (
    <View style={{ marginBottom: 9 }}>
      <Text style={{ color: '#f2f2f2', fontSize: 13 }}>{label}</Text>
      <TextInput value={value} onChangeText={change} placeholder={placeholder}
        placeholderTextColor="#888" style={inputStyle} autoCapitalize="none" />
    </View>
  )
  const action = (label: string, onPress: () => void, color = '#5865f2') => (
    <Pressable onPress={onPress} style={{ backgroundColor: color, padding: 10, borderRadius: 8, alignItems: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '600' }}>{label}</Text>
    </Pressable>
  )

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 28 }}>
      <Page>
        <View style={{ padding: 16 }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: '#f2f2f2', marginBottom: 8 }}>Your badges</Text>
          <Text style={{ color: '#b8b8b8', marginBottom: 14 }}>
            Create and manage custom profile badges. These are plugin badges, not official Discord achievements.
          </Text>
          {settings.badges.map(badge => (
            <View key={badge.id} style={{ padding: 12, borderRadius: 10, backgroundColor: 'rgba(128,128,128,0.10)', marginBottom: 10 }}>
              <Text style={{ color: '#f2f2f2', fontWeight: '700', marginBottom: 5 }}>{badge.title} · {badge.rarity}</Text>
              <Text style={{ color: '#b8b8b8', marginBottom: 10 }}>{badge.subtitle || badge.description || 'No description'}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}>{action(badge.enabled ? 'Disable' : 'Enable', () =>
                  update({ badges: settings.badges.map(item => item.id === badge.id ? { ...item, enabled: !item.enabled } : item) }),
                  badge.enabled ? '#777' : '#248a58')}</View>
                <View style={{ flex: 1 }}>{action('Edit', () => edit(badge))}</View>
                <View style={{ flex: 1 }}>{action('Delete', () => remove(badge.id), '#b54747')}</View>
              </View>
            </View>
          ))}
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#f2f2f2', marginTop: 10, marginBottom: 12 }}>
            {editingId ? 'Edit badge' : 'Create badge'}
          </Text>
          {field('Title', title, setTitle, 'Professional lurker')}
          {field('Subtitle', subtitle, setSubtitle, 'Always watching')}
          {field('Description', description, setDescription, 'What this badge represents')}
          {field('Icon URL', iconUrl, setIconUrl, 'https://example.com/icon.png')}
          {field('Rarity', rarity, setRarity, 'Common, Rare, Epic, Mythic or Custom')}
          {field('Rarity color', rarityColor, setRarityColor, '#8b8b8b')}
          {field('Action button label (optional)', buttonLabel, setButtonLabel, 'Work With Us')}
          {field('Action button URL (optional)', buttonUrl, setButtonUrl, 'https://example.com')}
          {action(editingId ? 'Save changes' : 'Add badge', save)}
          {editingId ? <View style={{ marginTop: 8 }}>{action('Cancel editing', resetForm, '#777')}</View> : null}
        </View>
        <TableRowGroup title="Shared badge service">
          <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
            <Text style={{ color: '#b8b8b8', marginBottom: 8 }}>
              Enter your deployed Cloudflare Worker URL to load badges created by other users. Shared publishing needs authenticated server support; this build does not send public, unauthenticated writes.
            </Text>
            <TextInput value={settings.apiUrl} onChangeText={apiUrl => update({ apiUrl })}
              placeholder="https://your-worker.your-subdomain.workers.dev"
              placeholderTextColor="#888" autoCapitalize="none" style={inputStyle} />
          </View>
        </TableRowGroup>
      </Page>
    </ScrollView>
  )
}
