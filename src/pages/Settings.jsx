import { useState } from 'react'
import { FiLock, FiBell, FiShield } from 'react-icons/fi'

const Settings = () => {
  const [tab, setTab] = useState('notifications')

  const [notifications, setNotifications] = useState({
    bookingUpdates: true,
    promotions: false,
    reminders: true,
  })

  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
    deviceTrust: true,
  })

  const toggleNotification = (key) => setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))
  const toggleSecurity = (key) => setSecurity((prev) => ({ ...prev, [key]: !prev[key] }))

  const renderToggleCard = ({ icon, title, description, checked, onChange }) => (
    <div className="flex items-center justify-between border border-slate-200 rounded-2xl p-4 bg-white">
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <div className="font-medium text-slate-900">{title}</div>
          <div className="text-sm text-slate-500">{description}</div>
        </div>
      </div>
      <label className="inline-flex items-center cursor-pointer">
        <input type="checkbox" checked={checked} onChange={onChange} className="sr-only peer" />
        <div className="w-12 h-6 bg-slate-200 rounded-full peer peer-checked:bg-teal-500 relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:h-5 after:w-5 after:rounded-full after:transition-all peer-checked:after:translate-x-5"></div>
      </label>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-500 mt-1">Manage notifications and account security</p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex gap-2 p-4 border-b border-slate-100">
            <button
              onClick={() => setTab('notifications')}
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                tab === 'notifications' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Notifications
            </button>
            <button
              onClick={() => setTab('security')}
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                tab === 'security' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Security
            </button>
          </div>

          {tab === 'notifications' && (
            <div className="p-6 space-y-4">
              {renderToggleCard({
                icon: <FiBell className="text-teal-600 text-lg" />,
                title: 'Booking updates',
                description: 'Get alerts for confirmations and changes',
                checked: notifications.bookingUpdates,
                onChange: () => toggleNotification('bookingUpdates'),
              })}
              {renderToggleCard({
                icon: <FiBell className="text-teal-600 text-lg" />,
                title: 'Promotions',
                description: 'Occasional offers and wellness updates',
                checked: notifications.promotions,
                onChange: () => toggleNotification('promotions'),
              })}
              {renderToggleCard({
                icon: <FiBell className="text-teal-600 text-lg" />,
                title: 'Reminders',
                description: 'Friendly reminders before each visit',
                checked: notifications.reminders,
                onChange: () => toggleNotification('reminders'),
              })}
            </div>
          )}

          {tab === 'security' && (
            <div className="p-6 space-y-4">
              {renderToggleCard({
                icon: <FiLock className="text-teal-600 text-lg" />,
                title: 'Two-factor authentication',
                description: 'Add an extra verification step during login',
                checked: security.twoFactor,
                onChange: () => toggleSecurity('twoFactor'),
              })}
              {renderToggleCard({
                icon: <FiShield className="text-teal-600 text-lg" />,
                title: 'Login alerts',
                description: 'Email me when a new device signs into my account',
                checked: security.loginAlerts,
                onChange: () => toggleSecurity('loginAlerts'),
              })}
              {renderToggleCard({
                icon: <FiShield className="text-teal-600 text-lg" />,
                title: 'Trust this device',
                description: 'Skip additional verification on this browser',
                checked: security.deviceTrust,
                onChange: () => toggleSecurity('deviceTrust'),
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Settings

