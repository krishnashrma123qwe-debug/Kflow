import { supabase, isSupabaseConfigured } from './supabase'

const STORAGE_KEY = 'cf_content_history'
const STATS_KEY = 'cf_stats'

/**
 * Save newly generated content to Supabase and sync local storage cache
 */
export async function saveContentItem({
  title = 'Untitled Content',
  content,
  contentType = 'general',
  platform = 'general',
  tone = 'professional',
  status = 'draft',
  scheduledAt = null,
  user = null
}) {
  const wordCount = content ? content.trim().split(/\s+/).filter(Boolean).length : 0
  const localId = `local_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`

  const localEntry = {
    id: localId,
    title: title || 'Untitled Content',
    content,
    template: contentType,
    platform,
    tone,
    status,
    scheduledAt,
    createdAt: new Date().toISOString(),
    wordCount
  }

  // 1. Update localStorage cache
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const updated = [localEntry, ...existing.filter(item => item.id !== localId)].slice(0, 100)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))

    // Update aggregated stats
    const stats = JSON.parse(localStorage.getItem(STATS_KEY) || '{"totalContent":0,"totalWords":0}')
    stats.totalContent += 1
    stats.totalWords += wordCount
    localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  } catch (err) {
    console.warn('Failed to save to local cache:', err)
  }

  // 2. Persist to Supabase if real authenticated user & configured
  const isRealUser = user && user.id && user.id !== 'demo-user-001' && !user.id.startsWith('demo')
  if (isRealUser && isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('content')
        .insert({
          user_id: user.id,
          title: title || 'Untitled Content',
          content_body: content,
          content_type: contentType,
          platform,
          tone,
          status,
          scheduled_at: scheduledAt
        })
        .select()
        .single()

      if (error) {
        console.warn('Supabase insert failed, retained in local cache:', error.message)
      } else if (data) {
        // Update local item with real Supabase UUID
        try {
          const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
          const synced = existing.map(item => item.id === localId ? { ...item, id: data.id, synced: true } : item)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(synced))
        } catch (e) { /* ignore */ }
        return data
      }
    } catch (err) {
      console.warn('Error persisting to Supabase:', err.message)
    }
  }

  return localEntry
}

/**
 * Fetch user content history from Supabase with fallback to local cache
 */
export async function fetchContentHistory(user = null) {
  let localItems = []
  try {
    localItems = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    localItems = []
  }

  if (user && isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('content')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        const formatted = data.map(item => ({
          id: item.id,
          title: item.title,
          content: item.content_body,
          template: item.content_type || 'General',
          platform: item.platform || 'general',
          tone: item.tone || 'professional',
          status: item.status || 'draft',
          scheduledAt: item.scheduled_at,
          createdAt: item.created_at,
          wordCount: item.content_body ? item.content_body.trim().split(/\s+/).filter(Boolean).length : 0,
          synced: true
        }))
        // Update cache with database state
        localStorage.setItem(STORAGE_KEY, JSON.stringify(formatted))
        return formatted
      }
    } catch (err) {
      console.warn('Failed to fetch from Supabase, returning local items:', err.message)
    }
  }

  return localItems
}

/**
 * Delete a content entry
 */
export async function deleteContentItem(id, user = null) {
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const updated = existing.filter(item => item.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch (e) { /* ignore */ }

  if (user && isSupabaseConfigured() && typeof id === 'string' && !id.startsWith('local_')) {
    try {
      await supabase
        .from('content')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
    } catch (err) {
      console.warn('Failed to delete from Supabase:', err.message)
    }
  }
}
