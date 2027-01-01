import { format } from './content'

export default function Portrait({ profile, ui }) {
  const { src, position } = profile.photo ?? {}
  return (
    <div className="portrait">
      <img
        src={src || '/images/profile.svg'}
        alt={format(ui.photoAlt, profile)}
        style={{ objectPosition: position }}
        onError={({ currentTarget }) => {
          if (currentTarget.getAttribute('src') !== '/images/profile.svg') {
            currentTarget.src = '/images/profile.svg'
          }
        }}
      />
    </div>
  )
}
