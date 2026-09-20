import { useState, useEffect } from 'react'
import Sidebar from '../components/dashboard/Sidebar'
import { useAuth } from '../contexts/AuthContext'
import { saveContentItem, deleteContentItem } from '../lib/contentService'
import { motion, AnimatePresence } from 'framer-motion'

export default function CalendarPage() {
  const { user } = useAuth()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [scheduledItems, setScheduledItems] = useState([])
  const [selectedDayItems, setSelectedDayItems] = useState([])
  const [selectedDateStr, setSelectedDateStr] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  
  // Quick schedule form state
  const [newItemTitle, setNewItemTitle] = useState('')
  const [newItemType, setNewItemType] = useState('LinkedIn Post')
  const [newItemTime, setNewItemTime] = useState('09:00')

  // Load scheduled items
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cf_scheduled_items')
      if (saved) {
        setScheduledItems(JSON.parse(saved))
      } else {
        // Mock data to pre-populate the calendar with independent dates
        const now = Date.now()
        const dayMs = 86400000
        const mock = [
          { id: 1, title: 'LinkedIn Growth Tips', type: 'LinkedIn Post', date: new Date(now).toISOString().split('T')[0], time: '10:00' },
          { id: 2, title: 'Newsletter Launch', type: 'Email', date: new Date(now + dayMs).toISOString().split('T')[0], time: '09:00' },
          { id: 3, title: 'Weekly Promo Thread', type: 'Twitter Thread', date: new Date(now + dayMs * 2).toISOString().split('T')[0], time: '14:00' },
        ]
        setScheduledItems(mock)
        localStorage.setItem('cf_scheduled_items', JSON.stringify(mock))
      }
    } catch (e) { /* ignore */ }
  }, [])

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const days = new Date(year, month + 1, 0).getDate()
    
    return { firstDay, days }
  }

  const { firstDay, days } = getDaysInMonth(currentDate)

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const formatDateString = (day) => {
    const y = currentDate.getFullYear()
    const m = String(currentDate.getMonth() + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    return `${y}-${m}-${d}`
  }

  const getItemsForDay = (day) => {
    const dateStr = formatDateString(day)
    return scheduledItems.filter(item => item.date === dateStr)
  }

  const handleDayClick = (day) => {
    const dateStr = formatDateString(day)
    setSelectedDateStr(dateStr)
    setSelectedDayItems(scheduledItems.filter(item => item.date === dateStr))
    setModalOpen(true)
  }

  const handleAddItem = async (e) => {
    e.preventDefault()
    if (!newItemTitle.trim()) return

    const newItem = {
      id: Date.now(),
      title: newItemTitle,
      type: newItemType,
      date: selectedDateStr,
      time: newItemTime
    }

    const updated = [...scheduledItems, newItem]
    setScheduledItems(updated)
    setSelectedDayItems([...selectedDayItems, newItem])
    localStorage.setItem('cf_scheduled_items', JSON.stringify(updated))
    setNewItemTitle('')

    // Persist to Supabase content table as scheduled item
    await saveContentItem({
      title: newItemTitle,
      content: `[Scheduled for ${selectedDateStr} at ${newItemTime}]`,
      contentType: newItemType.toLowerCase().replace(/\s+/g, '-'),
      platform: 'general',
      status: 'scheduled',
      scheduledAt: new Date(`${selectedDateStr}T${newItemTime}:00`).toISOString(),
      user
    })
  }

  const handleDeleteItem = async (id) => {
    const updated = scheduledItems.filter(item => item.id !== id)
    setScheduledItems(updated)
    setSelectedDayItems(selectedDayItems.filter(item => item.id !== id))
    localStorage.setItem('cf_scheduled_items', JSON.stringify(updated))
    await deleteContentItem(id, user)
  }

  return (
    <>
      <Sidebar />
      <main className="calendar-page">
        <header className="calendar-page__header">
          <div>
            <h1 className="calendar-page__title">📅 Content Calendar</h1>
            <p className="calendar-page__subtitle">Visually plan and coordinate your content pipeline schedule</p>
          </div>
          
          <div className="calendar-page__controls">
            <button className="btn btn--secondary btn--sm" onClick={handlePrevMonth}>◀</button>
            <h2 className="calendar-page__month-year">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <button className="btn btn--secondary btn--sm" onClick={handleNextMonth}>▶</button>
          </div>
        </header>

        <div className="calendar-grid-container">
          <div className="calendar-weekdays">
            <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
          </div>

          <div className="calendar-days">
            {/* Empty slots for offset */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="calendar-day calendar-day--empty"></div>
            ))}

            {/* Calendar days */}
            {Array.from({ length: days }).map((_, i) => {
              const dayNum = i + 1
              const dayItems = getItemsForDay(dayNum)
              return (
                <div 
                  key={`day-${dayNum}`} 
                  className={`calendar-day ${dayItems.length > 0 ? 'calendar-day--has-items' : ''}`}
                  onClick={() => handleDayClick(dayNum)}
                >
                  <span className="calendar-day__num">{dayNum}</span>
                  <div className="calendar-day__items">
                    {dayItems.map(item => (
                      <span key={item.id} className="calendar-day__item-pill">
                        {item.type === 'Email' ? '📧' : item.type === 'LinkedIn Post' ? '💼' : '🐦'} {item.title}
                      </span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Schedule Modal */}
        <AnimatePresence>
          {modalOpen && (
            <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
              <motion.div 
                className="modal"
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <div className="modal__header">
                  <h3 className="modal__title">Schedule for {selectedDateStr}</h3>
                  <button className="modal__close" onClick={() => setModalOpen(false)}>✕</button>
                </div>

                <div className="calendar-modal__content">
                  {/* Scheduled Items List */}
                  <div className="calendar-modal__list">
                    <h4>Scheduled Posts</h4>
                    {selectedDayItems.length === 0 ? (
                      <p className="calendar-modal__empty">No posts scheduled for this day</p>
                    ) : (
                      selectedDayItems.map(item => (
                        <div key={item.id} className="calendar-modal__item">
                          <div>
                            <span className="badge badge--primary">{item.type}</span>
                            <strong className="calendar-modal__item-title">{item.title}</strong>
                            <span className="calendar-modal__item-time">⏱️ {item.time}</span>
                          </div>
                          <button 
                            className="btn btn--ghost btn--sm" 
                            onClick={() => handleDeleteItem(item.id)}
                            style={{ color: 'var(--error)' }}
                          >
                            🗑️
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="divider"></div>

                  {/* Add Post Form */}
                  <form onSubmit={handleAddItem} className="calendar-modal__form">
                    <h4>➕ Schedule New Post</h4>
                    
                    <div className="input-group">
                      <label className="input-label">Post Title/Topic</label>
                      <input 
                        type="text" 
                        className="input" 
                        placeholder="e.g. 5 Productivity Tips"
                        value={newItemTitle}
                        onChange={(e) => setNewItemTitle(e.target.value)}
                        required
                      />
                    </div>

                    <div className="grid grid-2 gap-4">
                      <div className="input-group">
                        <label className="input-label">Type</label>
                        <select 
                          className="input select"
                          value={newItemType}
                          onChange={(e) => setNewItemType(e.target.value)}
                        >
                          <option value="LinkedIn Post">💼 LinkedIn Post</option>
                          <option value="Twitter Post">🐦 Twitter Post</option>
                          <option value="Twitter Thread">🧵 Twitter Thread</option>
                          <option value="Email">📧 Email Newsletter</option>
                          <option value="Instagram Caption">📸 Instagram Caption</option>
                        </select>
                      </div>

                      <div className="input-group">
                        <label className="input-label">Time</label>
                        <input 
                          type="time" 
                          className="input"
                          value={newItemTime}
                          onChange={(e) => setNewItemTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn btn--primary btn--full" style={{ marginTop: 'var(--space-4)' }}>
                      Schedule Post
                    </button>
                  </form>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        .calendar-page {
          flex: 1;
          margin-left: var(--sidebar-width);
          padding: var(--space-8);
          position: relative;
          z-index: 1;
          min-height: 100vh;
        }

        .calendar-page__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-8);
          flex-wrap: wrap;
          gap: var(--space-4);
        }

        .calendar-page__title {
          font-size: var(--text-3xl);
          margin-bottom: var(--space-2);
        }

        .calendar-page__subtitle {
          color: var(--text-muted);
          font-size: var(--text-sm);
        }

        .calendar-page__controls {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }

        .calendar-page__month-year {
          font-size: var(--text-lg);
          font-weight: 700;
          min-width: 160px;
          text-align: center;
        }

        .calendar-grid-container {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }

        .calendar-weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          background: rgba(255,255,255,0.02);
          border-bottom: 1px solid var(--border-subtle);
        }

        .calendar-weekdays span {
          text-align: center;
          padding: var(--space-3) 0;
          font-size: var(--text-xs);
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: var(--tracking-wide);
        }

        .calendar-days {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          grid-auto-rows: minmax(100px, 1fr);
        }

        .calendar-day {
          border-right: 1px solid var(--border-subtle);
          border-bottom: 1px solid var(--border-subtle);
          padding: var(--space-2);
          cursor: pointer;
          transition: background var(--transition-fast);
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .calendar-day:nth-child(7n) {
          border-right: none;
        }

        .calendar-day:hover {
          background: var(--bg-glass);
        }

        .calendar-day--empty {
          cursor: default;
          background: rgba(0,0,0,0.1);
        }

        .calendar-day--empty:hover {
          background: rgba(0,0,0,0.1);
        }

        .calendar-day__num {
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--text-muted);
          align-self: flex-start;
        }

        .calendar-day__items {
          display: flex;
          flex-direction: column;
          gap: 4px;
          overflow: hidden;
        }

        .calendar-day__item-pill {
          display: block;
          font-size: 10px;
          font-weight: 600;
          padding: 2px 6px;
          background: var(--accent-primary-light);
          color: var(--accent-primary);
          border-radius: var(--radius-sm);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .calendar-modal__content {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .calendar-modal__list h4,
        .calendar-modal__form h4 {
          font-size: var(--text-sm);
          font-weight: 700;
          color: var(--text-secondary);
          margin-bottom: var(--space-3);
          text-transform: uppercase;
          letter-spacing: var(--tracking-wide);
        }

        .calendar-modal__empty {
          color: var(--text-muted);
          font-size: var(--text-sm);
          text-align: center;
          padding: var(--space-4) 0;
        }

        .calendar-modal__item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-3);
          background: var(--bg-glass);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-2);
        }

        .calendar-modal__item div {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          flex-wrap: wrap;
        }

        .calendar-modal__item-title {
          font-size: var(--text-sm);
          color: var(--text-primary);
        }

        .calendar-modal__item-time {
          font-size: var(--text-xs);
          color: var(--text-muted);
        }

        .calendar-modal__form {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        @media (max-width: 1024px) {
          .calendar-page {
            margin-left: 0;
            padding: var(--space-12) var(--space-4) var(--space-8);
          }
        }
      `}</style>
    </>
  )
}
