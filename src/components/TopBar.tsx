import type { Progress } from '../types'
import { IconBolt, IconFlame, IconGem, IconHeart } from './Icons'

type Props = {
  progress: Progress
}

export function TopBar({ progress }: Props) {
  return (
    <header className="topbar">
      <div className="brand-mini">LugatUp</div>
      <div className="stat-pills">
        <span className="pill flame" title="Seri">
          <IconFlame /> {progress.streak}
        </span>
        <span className="pill gem" title="Elmas">
          <IconGem /> {progress.gems}
        </span>
        <span className="pill heart" title="Can">
          <IconHeart /> {progress.hearts}
        </span>
        <span className="pill xp" title="XP">
          <IconBolt /> {progress.xp}
        </span>
      </div>
    </header>
  )
}
