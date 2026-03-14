import { useState } from 'react';
import ChatSidebar from '../components/ChatSidebar';
import ChatWindow from '../components/ChatWindow';
import AddUserModal from '../components/AddUserModal';
import SettingsModal from '../components/SettingsModal';
import ProfileEditModal from '../components/ProfileEditModal';

export default function AppPage() {
  const [showAddUser, setShowAddUser] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [chatOpen, setChatOpen] = useState(false); // mobile panel state

  return (
    <div className="h-screen flex overflow-hidden bg-void relative">
      {/* Subtle background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] orb-orange rounded-full blur-3xl opacity-[0.03]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] orb-cyan rounded-full blur-3xl opacity-[0.03]" />
      </div>

      {/* ── Sidebar ── */}
      <div
        className={`
          relative z-10 flex-shrink-0 w-full md:w-80 lg:w-[320px]
          ${chatOpen ? 'hidden md:flex' : 'flex'}
          flex-col border-r
        `}
        style={{ borderColor: 'rgba(255,255,255,0.05)' }}
      >
        <ChatSidebar
          onAddUser={() => setShowAddUser(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenProfile={() => setShowProfile(true)}
          onSelectChat={() => setChatOpen(true)}
        />
      </div>

      {/* ── Chat area ── */}
      <div
        className={`
          relative z-10 flex-1 flex flex-col
          ${chatOpen ? 'flex' : 'hidden md:flex'}
        `}
        style={{ background: '#0f0f1a' }}
      >
        <ChatWindow onBack={() => setChatOpen(false)} />
      </div>

      {/* ── Modals ── */}
      {showAddUser && (
        <AddUserModal
          onClose={() => setShowAddUser(false)}
          onStartChat={() => { setChatOpen(true); setShowAddUser(false); }}
        />
      )}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showProfile && <ProfileEditModal onClose={() => setShowProfile(false)} />}
    </div>
  );
}
