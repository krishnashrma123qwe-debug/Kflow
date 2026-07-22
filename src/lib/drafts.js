import { supabase, isSupabaseConfigured } from './supabase'

/**
 * Save a generated draft both to local memory and Supabase Cloud
 */
export async function saveDraftToCloud({ userId, content, template, platform, tone, title }) {
  const entry = {
    id: Date.now(),
    content,
    template: template?.name || template || 'Freeform',
    platform: template?.platform || platform || 'general',
    tone: tone || 'professional',
    createdAt: new Date().toISOString(),
    wordCount: (content || '').split(/\s+/).length
  }

  // Save to local storage for instant offline access
  try {
    const saved = JSON.parse(localStorage.getItem('cf_content_history') || '[]')
    const updated = [entry, ...saved].slice(0, 50)
    localStorage.setItem('cf_content_history', JSON.stringify(updated))
  } catch (e) {
    console.error('LocalStorage error:', e)
  }

  // Sync to Supabase cloud database if authenticated
  if (userId && isSupabaseConfigured()) {
    try {
      await supabase.from('content').insert({
        user_id: userId,
        title: title || template?.name || 'Generated Draft',
        content_body: content,
        content_type: template?.id || 'general',
        platform: template?.platform || platform || 'general',
        tone: tone || 'professional',
        status: 'draft'
      })
    } catch (err) {
      console.warn('Cloud draft sync error:', err)
    }
  }

  return entry
}

/**
 * Fetch drafts from Supabase cloud database with local fallback
 */
export async function fetchUserCloudDrafts(userId) {
  let localDrafts = []
  try {
    localDrafts = JSON.parse(localStorage.getItem('cf_content_history') || '[]')
  } catch (e) {
    /* ignore */
  }

  if (!userId || !isSupabaseConfigured()) {
    return localDrafts
  }

  try {
    const { data, error } = await supabase
      .from('content')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error || !data) return localDrafts

    const cloudDrafts = data.map(item => ({
      id: item.id,
      content: item.content_body,
      template: item.title || item.content_type,
      platform: item.platform,
      tone: item.tone,
      createdAt: item.created_at,
      wordCount: (item.content_body || '').split(/\s+/).length
    }))

    // Deduplicate and combine
    const combined = [...cloudDrafts]
    localDrafts.forEach(ld => {
      if (!combined.some(cd => cd.content === ld.content)) {
        combined.push(ld)
      }
    })

    return combined
  } catch (err) {
    console.warn('Cloud fetch drafts error:', err)
    return localDrafts
  }
}
