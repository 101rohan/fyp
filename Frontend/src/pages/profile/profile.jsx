import { useState } from 'react'
import { useParams } from 'react-router-dom'

import Sidebar from '../../components/sidebar/Sidebar'
import ShareProfileModal from '../../components/profile/ShareProfileModal'
import folderAddIcon from '../../assets/profile/folder-add.svg'
import addPlusIcon from '../../assets/profile/add-plus.svg'
import folderIcon from '../../assets/profile/folder.svg'
import lockIcon from '../../assets/profile/lock.svg'
import globeIcon from '../../assets/profile/globe.svg'
import moreIcon from '../../assets/profile/more.svg'
import qrCodeIcon from '../../assets/profile/qr-code.svg'
import avatarImg from '../../assets/profile/avatar.png'
import collage1 from '../../assets/profile/collage-1.png'
import collage2 from '../../assets/profile/collage-2.png'
import collage3 from '../../assets/profile/collage-3.png'
import collage4 from '../../assets/profile/collage-4.png'

const INITIAL_COLLECTIONS = [
  {
    id: 'col-1',
    title: 'Digital Experiences',
    meta: '3 assets · Updated yesterday',
    visibility: 'private',
    images: [],
    tab: 'saved',
  },
  {
    id: 'col-2',
    title: 'Digital Experiences',
    meta: '3 assets · Updated yesterday',
    visibility: 'public',
    images: [collage1, collage2, collage3, collage4],
    tab: 'saved',
  },
  {
    id: 'col-3',
    title: 'Digital Experiences',
    meta: '3 assets · Updated yesterday',
    visibility: 'private',
    images: [],
    tab: 'saved',
  },
]

const DEFAULT_PROFILE = {
  id: 'rohan-shrestha',
  name: 'Rohan Shrestha',
  username: 'rohan-shrestha',
  avatar: avatarImg,
}

function Profile() {
  const { userId } = useParams()
  const [activeTab, setActiveTab] = useState('saved')
  const [collections, setCollections] = useState(INITIAL_COLLECTIONS)
  const [openMenuId, setOpenMenuId] = useState(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const profileId = userId || DEFAULT_PROFILE.id
  const profileUsername = userId || DEFAULT_PROFILE.username
  const profileUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/profile/${encodeURIComponent(profileId)}`
      : `/profile/${encodeURIComponent(profileId)}`

  const showNotice = (message) => {
    setNotice(message)
    window.setTimeout(() => {
      setNotice((current) => (current === message ? '' : current))
    }, 2500)
  }

  const handleToggleVisibility = (id) => {
    setCollections((prev) =>
      prev.map((col) =>
        col.id === id
          ? {
              ...col,
              visibility: col.visibility === 'public' ? 'private' : 'public',
            }
          : col
      )
    )
    setOpenMenuId(null)
  }

  const handleDeleteCollection = (id) => {
    setCollections((prev) => prev.filter((col) => col.id !== id))
    setOpenMenuId(null)
    showNotice('Collection removed (preview only).')
  }

  const visibleCollections =
    activeTab === 'saved'
      ? collections
      : collections.filter((col) => col.visibility === 'public')

  return (
    <div
      className="flex min-h-screen bg-surface font-sans text-ink"
      onClick={() => openMenuId && setOpenMenuId(null)}
    >
      <Sidebar activeItem="saved" />

      <main className="min-w-0 flex-1 px-6 pb-16 pt-20 md:px-10 lg:px-[140px] lg:pt-[54px]">
        <div className="mx-auto w-full max-w-[1144px]">
          {/* Profile header */}
          <section
            aria-label="Profile information"
            className="flex flex-col items-start gap-[27px] sm:flex-row sm:items-center"
          >
            <div className="h-[150px] w-[150px] shrink-0 overflow-hidden rounded-full border border-ink bg-[#d9d9d9]">
              <img
                src={avatarImg}
                alt="Rohan Shrestha"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col items-start gap-6">
              <div className="flex flex-col items-start gap-4">
                <div className="flex flex-col gap-2 text-ink">
                  <h1 className="font-heading text-[32px] font-medium leading-normal sm:text-[40px]">
                    Rohan Shrestha
                  </h1>
                  <p className="font-sans text-[18px] leading-normal">
                    <span className="font-normal">0 followers - </span>
                    <span className="font-semibold">1 following</span>
                  </p>
                </div>

                <p className="font-sans text-[18px] font-normal leading-normal text-gray-200">
                  Add a short bio to make your profile your own
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => showNotice('Edit profile dialog coming soon.')}
                  className="btn-neo flex h-10 items-center justify-center gap-2 rounded-full bg-orange-300 pl-3 pr-4 font-body text-[16px] font-normal leading-[1.6] text-ink"
                >
                  <img src={addPlusIcon} alt="" className="h-5 w-5 shrink-0" />
                  Edit profile
                </button>

                <button
                  type="button"
                  onClick={() => setShareOpen(true)}
                  className="btn-neo flex h-10 items-center justify-center gap-2 rounded-full bg-orange-75 pl-3 pr-4 font-body text-[16px] font-normal leading-[1.6] text-ink"
                >
                  <img src={qrCodeIcon} alt="" className="h-[18px] w-[18px] shrink-0" />
                  Share profile
                </button>
              </div>
            </div>
          </section>

          {/* Subtle status toast */}
          {notice && (
            <p
              role="status"
              className="mt-6 inline-block rounded-[4px] border border-ink bg-orange-75 px-3 py-1.5 font-sans text-[13px] text-ink"
            >
              {notice}
            </p>
          )}

          {/* Tabs & action pills */}
          <section
            aria-label="Library controls"
            className="mt-16 flex flex-wrap items-center justify-between gap-4 lg:mt-[126px]"
          >
            <div
              role="tablist"
              aria-label="Profile content tabs"
              className="flex items-center gap-4 font-heading text-[16px] font-medium leading-[1.4]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'library'}
                onClick={() => setActiveTab('library')}
                className={`whitespace-nowrap transition-colors ${
                  activeTab === 'library'
                    ? 'text-gray-500 underline underline-offset-4'
                    : 'text-gray-200 hover:text-gray-500'
                }`}
              >
                Your Library
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'saved'}
                onClick={() => setActiveTab('saved')}
                className={`whitespace-nowrap transition-colors ${
                  activeTab === 'saved'
                    ? 'text-gray-500 underline underline-offset-4'
                    : 'text-gray-200 hover:text-gray-500'
                }`}
              >
                Saved
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => showNotice('Create Folder modal coming soon.')}
                className="btn-neo flex h-10 items-center justify-center gap-2 rounded-full bg-orange-75 pl-3 pr-4 font-body text-[16px] font-normal leading-[1.6] text-ink"
              >
                <img src={folderAddIcon} alt="" className="h-[18px] w-[18px] shrink-0" />
                Create Folder
              </button>

              <button
                type="button"
                onClick={() => showNotice('Add Collections modal coming soon.')}
                className="btn-neo flex h-10 items-center justify-center gap-2 rounded-full bg-orange-300 pl-3 pr-4 font-body text-[16px] font-normal leading-[1.6] text-ink"
              >
                <img src={addPlusIcon} alt="" className="h-5 w-5 shrink-0" />
                Add Collections
              </button>
            </div>
          </section>

          {/* Collections / folders grid */}
          <section
            aria-label={activeTab === 'saved' ? 'Saved collections' : 'Your Library'}
            className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3"
          >
            {visibleCollections.map((collection) => {
              const hasImages = collection.images.length > 0
              const isPublic = collection.visibility === 'public'
              const menuOpen = openMenuId === collection.id

              return (
                <article
                  key={collection.id}
                  className="relative flex flex-col rounded-[4px] border border-gray-500 bg-surface"
                >
                  {/* Visual preview */}
                  <div className="relative aspect-square w-full overflow-hidden rounded-t-[4px]">
                    {hasImages ? (
                      <>
                        <div className="grid h-full w-full grid-cols-2 grid-rows-2 bg-white">
                          {collection.images.slice(0, 4).map((imgSrc, index) => (
                            <div
                              key={index}
                              className="overflow-hidden rounded-[8px] border border-gray-75"
                            >
                              <img
                                src={imgSrc}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent from-[28%] to-black/45" />
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-surface">
                        <img src={folderIcon} alt="" className="h-12 w-12" />
                      </div>
                    )}

                    {/* Visibility badge */}
                    <span className="absolute left-4 top-4 flex items-center gap-1 rounded-[3px] border-[0.8px] border-ink bg-gray-75 px-[7px] py-[5px]">
                      <img
                        src={isPublic ? globeIcon : lockIcon}
                        alt=""
                        className="h-[13px] w-[13px] shrink-0"
                      />
                      <span className="font-sans text-[9px] font-normal leading-[13.5px] tracking-[0.72px] text-ink uppercase">
                        {isPublic ? 'Public' : 'Private'}
                      </span>
                    </span>
                  </div>

                  {/* Card footer */}
                  <div className="relative flex h-[79px] items-center justify-between border-t border-gray-500 px-4 py-[15px]">
                    <div className="min-w-0 pr-2">
                      <h2 className="truncate font-heading text-[20px] font-medium leading-[1.4] text-ink">
                        {collection.title}
                      </h2>
                      <p className="mt-[5px] truncate font-sans text-[11px] font-normal leading-[16.5px] text-gray-300">
                        {collection.meta}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={`Menu for ${collection.title}`}
                      aria-expanded={menuOpen}
                      onClick={(event) => {
                        event.stopPropagation()
                        setOpenMenuId(menuOpen ? null : collection.id)
                      }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] transition-colors hover:bg-ink/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
                    >
                      <img src={moreIcon} alt="" className="h-[18px] w-[18px]" />
                    </button>

                    {menuOpen && (
                      <div
                        role="menu"
                        onClick={(event) => event.stopPropagation()}
                        className="absolute bottom-[68px] right-4 z-20 w-44 rounded-[4px] border border-ink bg-surface py-1 shadow-[3px_3px_0_0_#1a1a1a]"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleToggleVisibility(collection.id)}
                          className="w-full px-3 py-2 text-left font-sans text-[13px] text-ink hover:bg-orange-75"
                        >
                          Make {isPublic ? 'private' : 'public'}
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleDeleteCollection(collection.id)}
                          className="w-full px-3 py-2 text-left font-sans text-[13px] text-red-700 hover:bg-red-50"
                        >
                          Delete collection
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}

            {visibleCollections.length === 0 && (
              <p className="col-span-full py-12 text-center font-body text-[16px] text-gray-300">
                No collections to display here yet.
              </p>
            )}
          </section>
        </div>
      </main>

      <ShareProfileModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        profile={{
          name: DEFAULT_PROFILE.name,
          username: profileUsername,
          avatar: DEFAULT_PROFILE.avatar,
          url: profileUrl,
        }}
      />
    </div>
  )
}

export default Profile
