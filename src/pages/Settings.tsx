import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  User, 
  Bell, 
  Monitor, 
  Shield, 
  Mic, 
  Video, 
  Volume2, 
  Globe,
  Save,
  Moon,
  Sun,
  Check,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'

export default function Settings() {
  const { user } = useAuthStore()
  const { showToast } = useUIStore()
  
  const [activeTab, setActiveTab] = useState('profile')
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [settings, setSettings] = useState({
    // Profile
    displayName: user?.fullName || '',
    email: user?.email || '',
    
    // Notifications
    emailNotifications: true,
    soundNotifications: true,
    desktopNotifications: true,
    meetingReminders: true,
    
    // Audio/Video
    audioDevice: 'default',
    videoDevice: 'default',
    speakerDevice: 'default',
    
    // Appearance
    language: 'en',
    
    // Privacy
    showOnlineStatus: true,
    allowRecording: true,
  })

  const [devices, setDevices] = useState({
    audioInputs: [] as MediaDeviceInfo[],
    videoInputs: [] as MediaDeviceInfo[],
    audioOutputs: [] as MediaDeviceInfo[],
  })

  useEffect(() => {
    loadSettings()
    
    // Detect system theme
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    setTheme(isDark ? 'dark' : 'light')
  }, [])

  // Load devices only when devices tab is active
  useEffect(() => {
    if (activeTab === 'devices') {
      loadDevices()
    }
  }, [activeTab])

  const loadDevices = async () => {
    try {
      // First, try to enumerate devices without requesting permissions
      let devicesList = await navigator.mediaDevices.enumerateDevices()
      
      // Check if we have labels (means permissions already granted)
      const hasLabels = devicesList.some(d => d.label !== '')
      
      if (!hasLabels && activeTab === 'devices') {
        // Only request permissions if user is on the devices tab
        await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
        devicesList = await navigator.mediaDevices.enumerateDevices()
      }
      
      setDevices({
        audioInputs: devicesList.filter(d => d.kind === 'audioinput'),
        videoInputs: devicesList.filter(d => d.kind === 'videoinput'),
        audioOutputs: devicesList.filter(d => d.kind === 'audiooutput'),
      })
    } catch (err) {
      console.error('Failed to load devices:', err)
      // Set default devices even if permission denied
      setDevices({
        audioInputs: [{ deviceId: 'default', kind: 'audioinput', label: 'Default Microphone', groupId: '', toJSON: () => ({}) }],
        videoInputs: [{ deviceId: 'default', kind: 'videoinput', label: 'Default Camera', groupId: '', toJSON: () => ({}) }],
        audioOutputs: [{ deviceId: 'default', kind: 'audiooutput', label: 'Default Speaker', groupId: '', toJSON: () => ({}) }],
      })
    }
  }

  const loadSettings = () => {
    const saved = localStorage.getItem('userSettings')
    if (saved) {
      setSettings(prev => ({ ...prev, ...JSON.parse(saved) }))
    }
  }

  const saveSettings = async () => {
    try {
      localStorage.setItem('userSettings', JSON.stringify(settings))
      
      showToast({ message: 'Settings saved successfully', type: 'success' })
    } catch (err) {
      showToast({ message: 'Failed to save settings', type: 'error' })
    }
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User, description: 'Manage your personal information' },
    { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Control notification preferences' },
    { id: 'devices', label: 'Audio & Video', icon: Video, description: 'Configure media devices' },
    { id: 'appearance', label: 'Appearance', icon: Monitor, description: 'Customize your experience' },
    { id: 'privacy', label: 'Privacy', icon: Shield, description: 'Manage privacy settings' },
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Settings</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your account preferences and application settings
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="p-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <tab.icon className="w-5 h-5 flex-shrink-0" />
                  <div className="text-left flex-1">
                    <p className="font-medium text-sm">{tab.label}</p>
                    {activeTab === tab.id && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {tab.description}
                      </p>
                    )}
                  </div>
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="w-1.5 h-1.5 bg-blue-600 rounded-full"
                    />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 md:p-8"
          >
            {/* Profile Settings */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Profile Settings</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Update your personal information</p>
                </div>
                
                {/* Avatar */}
                <div className="flex items-center gap-6 p-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-2xl">
                      {user?.fullName?.charAt(0).toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white mb-1">{user?.fullName}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{user?.email}</p>
                    <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium">
                      Change Avatar
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={settings.displayName}
                    onChange={(e) => setSettings({ ...settings, displayName: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={settings.email}
                    readOnly
                    className="w-full bg-gray-100 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Email cannot be changed for security reasons
                  </p>
                </div>
              </div>
            )}

            {/* Notifications Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Notification Settings</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Choose how you want to be notified</p>
                </div>
                
                {[
                  { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates and alerts via email' },
                  { key: 'soundNotifications', label: 'Sound Notifications', desc: 'Play sounds for incoming messages and alerts' },
                  { key: 'desktopNotifications', label: 'Desktop Notifications', desc: 'Show browser notifications' },
                  { key: 'meetingReminders', label: 'Meeting Reminders', desc: 'Get reminded 5 minutes before meetings' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-5 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                    <div className="flex-1">
                      <p className="text-gray-900 dark:text-white font-medium mb-1">{item.label}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer ml-4">
                      <input
                        type="checkbox"
                        checked={settings[item.key as keyof typeof settings] as boolean}
                        onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-14 h-7 bg-gray-300 dark:bg-gray-600 peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600 shadow-inner"></div>
                    </label>
                  </div>
                ))}
              </div>
            )}

            {/* Devices Settings */}
            {activeTab === 'devices' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Audio & Video Settings</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Configure your media devices</p>
                </div>
                
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    <Mic className="w-4 h-4" />
                    Microphone
                  </label>
                  <select
                    value={settings.audioDevice}
                    onChange={(e) => setSettings({ ...settings, audioDevice: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  >
                    <option value="default">Default Microphone</option>
                    {devices.audioInputs.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Microphone ${device.deviceId.slice(0, 5)}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    <Video className="w-4 h-4" />
                    Camera
                  </label>
                  <select
                    value={settings.videoDevice}
                    onChange={(e) => setSettings({ ...settings, videoDevice: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  >
                    <option value="default">Default Camera</option>
                    {devices.videoInputs.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Camera ${device.deviceId.slice(0, 5)}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    <Volume2 className="w-4 h-4" />
                    Speaker
                  </label>
                  <select
                    value={settings.speakerDevice}
                    onChange={(e) => setSettings({ ...settings, speakerDevice: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  >
                    <option value="default">Default Speaker</option>
                    {devices.audioOutputs.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Speaker ${device.deviceId.slice(0, 5)}`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Test buttons */}
                <div className="flex gap-3 pt-4">
                  <button className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-xl transition font-medium">
                    Test Microphone
                  </button>
                  <button className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-xl transition font-medium">
                    Test Speaker
                  </button>
                </div>
              </div>
            )}

            {/* Appearance Settings */}
            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Appearance Settings</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Customize how VCollab looks</p>
                </div>
                
                {/* Theme Toggle */}
                <div className="p-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-gray-900 dark:text-white font-medium mb-1">Theme</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Choose your preferred color scheme</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => { setTheme('light'); document.documentElement.classList.remove('dark') }}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition ${
                        theme === 'light'
                          ? 'border-blue-600 bg-blue-50 text-blue-600'
                          : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-blue-400'
                      }`}
                    >
                      <Sun className="w-5 h-5" />
                      <span className="font-medium">Light</span>
                      {theme === 'light' && <Check className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={() => { setTheme('dark'); document.documentElement.classList.add('dark') }}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition ${
                        theme === 'dark'
                          ? 'border-blue-600 bg-blue-900/20 text-blue-400'
                          : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-blue-400'
                      }`}
                    >
                      <Moon className="w-5 h-5" />
                      <span className="font-medium">Dark</span>
                      {theme === 'dark' && <Check className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Language */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    <Globe className="w-4 h-4" />
                    Language
                  </label>
                  <select
                    value={settings.language}
                    onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  >
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="de">Deutsch</option>
                    <option value="zh">中文</option>
                    <option value="ja">日本語</option>
                    <option value="ko">한국어</option>
                  </select>
                </div>
              </div>
            )}

            {/* Privacy Settings */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Privacy Settings</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Control your privacy and data</p>
                </div>
                
                {[
                  { key: 'showOnlineStatus', label: 'Show Online Status', desc: 'Let others see when you\'re online and active' },
                  { key: 'allowRecording', label: 'Allow Meeting Recording', desc: 'Others can record meetings you participate in' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-5 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                    <div className="flex-1">
                      <p className="text-gray-900 dark:text-white font-medium mb-1">{item.label}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer ml-4">
                      <input
                        type="checkbox"
                        checked={settings[item.key as keyof typeof settings] as boolean}
                        onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-14 h-7 bg-gray-300 dark:bg-gray-600 peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600 shadow-inner"></div>
                    </label>
                  </div>
                ))}

                {/* Data Management */}
                <div className="mt-8 p-6 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl">
                  <h3 className="text-red-900 dark:text-red-400 font-semibold mb-2">Danger Zone</h3>
                  <p className="text-sm text-red-700 dark:text-red-300 mb-4">
                    These actions are permanent and cannot be undone
                  </p>
                  <div className="space-y-3">
                    <button className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-red-300 dark:border-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl transition font-medium">
                      Clear All Meeting History
                    </button>
                    <button className="w-full px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl transition font-medium">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Changes are saved automatically
              </p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={saveSettings}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition shadow-lg shadow-blue-500/25"
              >
                <Save className="w-5 h-5" />
                Save Settings
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
