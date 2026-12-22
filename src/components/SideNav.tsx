import type { TabId } from '../types'
import { IconBook, IconLearn, IconPractice, IconProfile } from './Icons'

const TABS: { id: TabId; label: string; icon: typeof IconLearn }[] = [
  { id: 'learn', label: 'Öğren', icon: IconLearn },
  { id: 'practice', label: 'Pratik', icon: IconPractice },
  { id: 'dictionary', label: 'Sözlük', icon: IconBook },
  { id: 'profile', label: 'Profil', icon: IconProfile },
]

type Props = {
  tab: TabId
  onChange: (tab: TabId) => void
}

export function SideNav({ tab, onChange }: Props) {
  return (
    <aside className="side-nav">
      <div className="logo-lockup">
        <span className="logo-mark">L</span>
        <strong>LugatUp</strong>
      </div>
      {TABS.map((item) => {
        const Icon = item.icon
        return (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? 'side-item active' : 'side-item'}
            onClick={() => onChange(item.id)}
          >
            <Icon />
            {item.label}
          </button>
        )
      })}
    </aside>
  )
}
