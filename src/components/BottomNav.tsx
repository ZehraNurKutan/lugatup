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

export function BottomNav({ tab, onChange }: Props) {
  return (
    <nav className="bottom-nav">
      {TABS.map((item) => {
        const Icon = item.icon
        return (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? 'nav-item active' : 'nav-item'}
            onClick={() => onChange(item.id)}
          >
            <Icon />
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
