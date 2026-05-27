import { useState } from 'react'
import { useAdminStore } from '../stores/adminStore'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
      <h3 className="font-bold text-gray-900 text-lg">{title}</h3>
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">{label}</label>
      {children}
    </div>
  )
}

export default function Settings() {
  const { admin } = useAdminStore()
  const [saved, setSaved] = useState(false)
  const [currentPw, setCurrentPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwError, setPwError] = useState('')

  const [notifVerif, setNotifVerif] = useState(true)
  const [notifReports, setNotifReports] = useState(true)
  const [notifRides, setNotifRides] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handlePwChange = () => {
    if (!currentPw || !newPw || !confirmPw) { setPwError('All fields required'); return }
    if (newPw !== confirmPw) { setPwError('Passwords do not match'); return }
    if (newPw.length < 6) { setPwError('Password must be at least 6 characters'); return }
    setPwError('')
    setCurrentPw(''); setNewPw(''); setConfirmPw('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm">Manage your account and platform configuration</p>
      </div>

      {saved && (
        <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm font-semibold flex items-center gap-2">
          ✓ Changes saved successfully
        </div>
      )}

      <Section title="Admin Profile">
        <Field label="Full Name">
          <input defaultValue={admin?.name} className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </Field>
        <Field label="Email">
          <input defaultValue={admin?.email} type="email" className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </Field>
        <Field label="Role">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border-2 border-gray-200 rounded-xl">
            <span className="text-sm text-gray-500 capitalize">{admin?.role}</span>
            <span className="ml-auto text-xs text-gray-400">Cannot be changed</span>
          </div>
        </Field>
        <button onClick={handleSave} className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors text-sm">Save Profile</button>
      </Section>

      <Section title="Change Password">
        <Field label="Current Password">
          <input type="password" value={currentPw} onChange={e => { setCurrentPw(e.target.value); setPwError('') }} className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </Field>
        <Field label="New Password">
          <input type="password" value={newPw} onChange={e => { setNewPw(e.target.value); setPwError('') }} className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </Field>
        <Field label="Confirm New Password">
          <input type="password" value={confirmPw} onChange={e => { setConfirmPw(e.target.value); setPwError('') }} className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </Field>
        {pwError && <p className="text-sm text-red-500 font-medium">⚠️ {pwError}</p>}
        <button onClick={handlePwChange} className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors text-sm">Update Password</button>
      </Section>

      <Section title="Notifications">
        {[
          { label: 'Pending Verifications', desc: 'Get notified when new docs are submitted', val: notifVerif, set: setNotifVerif },
          { label: 'New Reports', desc: 'Get notified on new user reports', val: notifReports, set: setNotifReports },
          { label: 'Ride Activity', desc: 'Get notified on ride cancellations', val: notifRides, set: setNotifRides },
        ].map(({ label, desc, val, set }) => (
          <div key={label} className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-semibold text-gray-900">{label}</p>
              <p className="text-xs text-gray-400">{desc}</p>
            </div>
            <button onClick={() => set(!val)} className={`relative w-12 h-6 rounded-full transition-colors ${val ? 'bg-indigo-600' : 'bg-gray-300'}`}>
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${val ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        ))}
      </Section>

      <Section title="Platform Configuration">
        <Field label="App Name">
          <input defaultValue="Ride2Go" className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </Field>
        <Field label="Max Seats Per Ride">
          <input type="number" defaultValue={6} min={1} max={10} className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </Field>
        <Field label="Platform Commission (%)">
          <input type="number" defaultValue={10} min={0} max={30} className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
        </Field>
        <div className="flex items-center justify-between py-2 border-t border-gray-100 pt-4">
          <div>
            <p className="text-sm font-semibold text-gray-900">Require DL for Publishing</p>
            <p className="text-xs text-gray-400">Publishers must have verified driving license</p>
          </div>
          <button className="relative w-12 h-6 rounded-full bg-indigo-600">
            <div className="absolute top-1 left-7 w-4 h-4 bg-white rounded-full shadow" />
          </button>
        </div>
        <button onClick={handleSave} className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors text-sm">Save Configuration</button>
      </Section>

      <div className="bg-red-50 rounded-2xl p-6 border border-red-200">
        <h3 className="font-bold text-red-700 text-lg mb-1">Danger Zone</h3>
        <p className="text-sm text-red-500 mb-4">Irreversible actions — proceed with caution.</p>
        <div className="flex gap-3 flex-wrap">
          <button className="px-4 py-2 border-2 border-red-400 text-red-600 font-bold rounded-xl hover:bg-red-100 transition-colors text-sm">Clear All Mock Data</button>
          <button className="px-4 py-2 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors text-sm">Export All Data</button>
        </div>
      </div>
    </div>
  )
}
