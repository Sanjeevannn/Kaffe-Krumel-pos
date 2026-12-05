import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Logo } from './Logo'
import { useAuth } from '../context/AuthContext'
import './PosHeader.css'

type PosHeaderProps = {
  activeTab: 'pos' | 'order'
  onTabChange: (tab: 'pos' | 'order') => void
}

export function PosHeader({ activeTab, onTabChange }: PosHeaderProps) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [now, setNow] = useState(new Date())
  const roleLabel = user?.staffRole || (user?.role === 'superadmin' ? 'Superadmin' : 'Cashier')

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(id)
  }, [])

  const time = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  const date = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <header className="pos-header">
      <div className="pos-header-left">
        <Logo size={52} />
        <div className="pos-header-brand">
          <h1>Kaffee Krümel Point of Sales</h1>
          <div className="pos-tabs">
            <button
              className={`pos-tab ${activeTab === 'pos' ? 'active' : ''}`}
              onClick={() => onTabChange('pos')}
            >
              POS
            </button>
            <button
              className={`pos-tab ${activeTab === 'order' ? 'active' : ''}`}
              onClick={() => onTabChange('order')}
            >
              Order
            </button>
          </div>
        </div>
      </div>

      <div className="pos-header-right">
        <div className="status-pill mint datetime-pill">
          <ClockIcon />
          <span className="datetime-text">
            <span className="time-only">{time}</span>
            <span className="date-sep"> | </span>
            <span className="date-only">{date}</span>
          </span>
        </div>
        <div className="status-pill mint role-pill">
          <UserIcon />
          <span className="role-label">{roleLabel}</span>
        </div>
        <button
          className="status-pill logout"
          onClick={async () => {
            await logout()
            navigate('/')
          }}
        >
          <LogoutIcon />
          <span className="logout-label">Log out</span>
        </button>
      </div>
    </header>
  )
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function UserIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}
