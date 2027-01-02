// Automatically picks up icons dropped into src/assets/icons (e.g. instagram.png).
const platformIconModules = import.meta.glob(
  '../../assets/icons/*.{png,svg,jpg,jpeg,webp}',
  { eager: true, import: 'default' }
)

const ICON_EXTENSIONS = ['png', 'svg', 'webp', 'jpg', 'jpeg']

const ICON_FILE_CANDIDATES = {
  Instagram: ['instagram'],
  Facebook: ['facebook'],
  Reddit: ['reddit'],
  Pinterest: ['pinterest'],
  'X / Twitter': ['x', 'twitter', 'x-twitter'],
  Other: ['other'],
}

const PLATFORM_LABELS = {
  Instagram: 'Instagram',
  Facebook: 'Facebook',
  Reddit: 'Reddit',
  Pinterest: 'Pinterest',
  'X / Twitter': 'X',
  Other: 'Other',
}

const getPlatformIconUrl = (platform) => {
  const candidates = ICON_FILE_CANDIDATES[platform] || []
  for (const name of candidates) {
    for (const extension of ICON_EXTENSIONS) {
      const path = `../../assets/icons/${name}.${extension}`
      if (platformIconModules[path]) return platformIconModules[path]
    }
  }
  return null
}

function PlatformIcon({ platform, className = 'h-[18px] w-[18px]', showFallbackLabel = true }) {
  const iconUrl = getPlatformIconUrl(platform)

  if (!iconUrl) {
    if (!showFallbackLabel) return null
    return (
      <span
        title={platform}
        className="inline-flex items-center justify-end font-sans text-[14px] font-medium leading-none text-gray-300 whitespace-nowrap"
      >
        {PLATFORM_LABELS[platform] || platform}
      </span>
    )
  }

  return (
    <img
      src={iconUrl}
      alt={platform}
      className={`${className} shrink-0 object-contain`}
    />
  )
}

export default PlatformIcon
