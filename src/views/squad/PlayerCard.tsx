import { initials } from '../../lib/initials'
import { CURRENT_SEASON } from '../../data/form'
import { isKeeper, type Player } from '../../data/squad'

export function PlayerCard({ player, index, onOpen }: { player: Player; index: number; onOpen: () => void }) {
  /*
   * This season only, not the career total — the card is a "how is he going
   * right now" read. A squad member with no row for the season has not played
   * in it, which is a real zero, not missing data: CPL lists him either way.
   */
  const season = player.career.find((r) => r.season === CURRENT_SEASON.name)
  const second = isKeeper(player)
    ? { value: season?.cleanSheets ?? 0, label: 'Clean sheets' }
    : { value: season?.goals ?? 0, label: 'Goals' }

  return (
    <button
      type="button"
      className="pcard"
      style={{ '--i': index } as React.CSSProperties}
      onClick={onOpen}
      aria-label={`${player.name} — open profile`}
    >
      <span className="pcard__shine" aria-hidden="true" />
      <span className="pcard__num">{player.number || '—'}</span>
      {player.armband && (
        <span className={`pcard__armband${player.armband === 'Captain' ? ' is-captain' : ''}`}>
          {player.armband === 'Captain' ? 'C' : 'VC'}
        </span>
      )}

      <span className="pcard__photo">
        {player.photo ? (
          <img src={player.photo} alt="" width="104" height="104" loading="lazy" />
        ) : (
          <span className="pcard__initials">{initials(player.name)}</span>
        )}
      </span>

      <span className="pcard__body">
        <strong>{player.name}</strong>
        <small>{player.detailPosition || player.position}</small>
      </span>

      {player.source === 'roster' ? (
        <span className="pcard__note">No CPL record</span>
      ) : (
        <span className="pcard__stats">
          <span>
            <b>{season?.apps ?? 0}</b>Apps
          </span>
          <span>
            <b>{second.value}</b>
            {second.label}
          </span>
        </span>
      )}
    </button>
  )
}
