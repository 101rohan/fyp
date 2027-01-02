import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

import vaultLogo from '../../assets/LOGO.png'
import collapseIcon from '../../assets/sidebar/collapse.svg'
import arrowRightIcon from '../../assets/sidebar/arrow-right.svg'
import avatarPlaceholder from '../../assets/sidebar/avatar-placeholder.svg'
import logoutIcon from '../../assets/sidebar/logout.svg'
import uploadIcon from '../../assets/sidebar/upload.svg'
import {
  SavedIcon,
  LibraryIcon,
  TrendingIcon,
  FollowingIcon,
} from './SidebarIcons'

const NAV_ITEMS = [
  { id: 'saved', label: 'Saved', to: '/profile', Icon: SavedIcon },
  { id: 'library', label: 'Library', to: '/library', Icon: LibraryIcon },
  { id: 'trending', label: 'Trending', to: '/trending', Icon: TrendingIcon },
  { id: 'following', label: 'Following', to: '/following', Icon: FollowingIcon },
]

function Sidebar({
  activeItem,
  user = { name: 'Guest', plan: 'Free plan', avatar: avatarPlaceholder },
  showPromo = true,
  onLogout,
  onUpgrade,
  onUploadClick,
}) {
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout()
    }
  }

  const handleUploadClick = () => {
    setMobileOpen(false)
    if (onUploadClick) {
      onUploadClick()
    } else {
      navigate('/upload')
    }
  }

  const sidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed

    return (
      <aside
        className={`flex h-full flex-col justify-between overflow-y-auto border-r border-ink bg-gray-50 transition-[width] duration-200 ${
          isCollapsed ? 'w-[76px]' : 'w-[320px]'
        }`}
        aria-label="Primary navigation"
      >
        {/* Top section: Logo, collapse toggle & nav links */}
        <div className="flex flex-col gap-[6px]">
          <div
            className={`flex h-[72.79px] items-center py-4 ${
              isCollapsed ? 'justify-center px-3' : 'justify-between pl-6 pr-4'
            }`}
          >
            {!isCollapsed && (
              <Link
                to="/"
                aria-label="Vault home"
                className="flex items-center justify-center"
              >
                <img
                  src={vaultLogo}
                  alt="Vault"
                  className="h-[26px] w-auto shrink-0 object-contain"
                />
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                if (isMobile) {
                  setMobileOpen(false)
                } else {
                  setCollapsed((prev) => !prev)
                }
              }}
              aria-label={isMobile ? 'Close sidebar' : isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] transition-colors hover:bg-ink/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
            >
              <img src={collapseIcon} alt="" className="h-10 w-10" />
            </button>
          </div>

          <nav className="flex flex-col gap-[6px]" aria-label="Main menu">
            {NAV_ITEMS.map((item) => {
              const isForcedActive = activeItem === item.id
              const IconComponent = item.Icon
              return (
                <div key={item.id} className={isCollapsed ? 'px-3' : 'px-4'}>
                  <NavLink
                    to={item.to}
                    title={isCollapsed ? item.label : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => {
                      const highlighted = activeItem ? isForcedActive : isActive
                      return `flex h-[38px] items-center rounded-[4px] p-2 transition-colors ${
                        isCollapsed ? 'justify-center gap-0' : 'gap-2'
                      } ${
                        highlighted
                          ? 'bg-transparent font-semibold text-ink'
                          : 'font-normal text-ink hover:bg-ink/8'
                      }`
                    }}
                  >
                    {({ isActive }) => {
                      const highlighted = activeItem ? isForcedActive : isActive
                      return (
                        <>
                          <IconComponent active={highlighted} className="h-[22px] w-[22px] shrink-0" />
                          {!isCollapsed && (
                            <span className="font-heading text-[16px] leading-normal whitespace-nowrap text-ink">
                              {item.label}
                            </span>
                          )}
                        </>
                      )
                    }}
                  </NavLink>
                </div>
              )
            })}
          </nav>

          {/* Upload post CTA */}
          <div className={isCollapsed ? 'px-3 pt-2' : 'px-4 pt-2'}>
            <button
              type="button"
              onClick={handleUploadClick}
              aria-label="Upload post"
              title={isCollapsed ? 'Upload post' : undefined}
              className={`btn-neo flex items-center justify-center gap-2 rounded-full bg-orange-300 text-ink ${
                isCollapsed ? 'h-10 w-10' : 'h-10 w-full px-3'
              }`}
            >
              <img src={uploadIcon} alt="" className="h-5 w-5 shrink-0" />
              {!isCollapsed && (
                <span className="font-body text-[16px] font-normal leading-[1.6] whitespace-nowrap">
                  Upload
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Bottom section: Optional Pro promo & User card */}
        <div className="flex flex-col gap-5">
          {showPromo && !isCollapsed && (
            <div className="flex flex-col items-start gap-4 px-6">
              <div className="flex flex-col gap-2">
                <p className="font-sans text-[16px] font-normal leading-normal text-ink">
                  Save 30% with Pro
                </p>
                <p className="font-sans text-[12px] font-normal leading-normal text-gray-200">
                  Unlock every feature and keep your inspiration organized without limits.
                </p>
              </div>
              <button
                type="button"
                onClick={onUpgrade}
                className="btn-neo flex h-[28px] items-center justify-center gap-2 rounded-full bg-orange-300 px-3"
              >
                <span className="font-heading text-[12px] leading-normal whitespace-nowrap text-ink">
                  Upgrade to Pro
                </span>
                <img
                  src={arrowRightIcon}
                  alt=""
                  className="h-4 w-4 shrink-0"
                />
              </button>
            </div>
          )}

          <div
            className={`flex items-center border-t border-ink/10 pb-2 pt-4 ${
              isCollapsed ? 'flex-col justify-center gap-2 px-2' : 'justify-between px-4'
            }`}
          >
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className={`flex min-w-0 items-center ${
                isCollapsed ? 'justify-center p-1' : 'gap-2 pr-2'
              }`}
            >
              <img
                src={user.avatar || avatarPlaceholder}
                alt={user.name}
                className="h-10 w-10 shrink-0 rounded-full object-cover"
              />
              {!isCollapsed && (
                <div className="flex w-[150px] min-w-0 flex-col items-start justify-center gap-[3px]">
                  <p className="w-full truncate font-sans text-[16px] font-normal leading-normal text-ink">
                    {user.name}
                  </p>
                  <p className="font-sans text-[14px] font-normal leading-normal whitespace-nowrap text-gray-200">
                    {user.plan}
                  </p>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={handleLogoutClick}
              aria-label="Log out"
              title="Log out"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] transition-colors hover:bg-ink/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
            >
              <img src={logoutIcon} alt="" className="h-10 w-10" />
            </button>
          </div>
        </div>
      </aside>
    )
  }

  return (
    <>
      {/* Mobile top bar toggle */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-ink bg-gray-50 px-4 md:hidden">
        <Link to="/" aria-label="Vault home" className="flex items-center">
          <img
            src={vaultLogo}
            alt="Vault"
            className="h-[24px] w-auto shrink-0 object-contain"
          />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="flex h-10 w-10 items-center justify-center rounded-[4px] hover:bg-ink/8"
        >
          <img src={collapseIcon} alt="" className="h-9 w-9" />
        </button>
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-ink/40"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50 h-full">{sidebarContent(true)}</div>
        </div>
      )}

      {/* Desktop sticky sidebar */}
      <div className="sticky top-0 hidden h-screen shrink-0 md:block">
        {sidebarContent(false)}
      </div>
    </>
  )
}

export default Sidebar
