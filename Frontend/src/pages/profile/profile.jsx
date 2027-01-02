import { useEffect, useState } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'

import Sidebar from '../../components/sidebar/Sidebar'
import ShareProfileModal from '../../components/profile/ShareProfileModal'
import PostPreviewModal from '../../components/profile/PostPreviewModal'
import PlatformIcon from '../../components/profile/PlatformIcon'
import avatarPlaceholder from '../../assets/sidebar/avatar-placeholder.svg'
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
import {
  buildSidebarUser,
  fetchCurrentUser,
  fetchFeedPosts,
  fetchMyPosts,
  logoutUser,
} from '../../lib/api'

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

const slugifyUsername = (value) =>
  (value || 'vault-user')
    .toString()
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9]+/g, '') || 'vault-user'

function Profile() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const activeTab = searchParams.get('tab') === 'library' ? 'library' : 'saved'
  const setActiveTab = (tab) => {
    setSearchParams(tab === 'library' ? { tab: 'library' } : {})
  }

  const initialNotice = location.state?.notice || ''
  const [collections, setCollections] = useState(INITIAL_COLLECTIONS)
  const [openMenuId, setOpenMenuId] = useState(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [previewPost, setPreviewPost] = useState(null)
  const [notice, setNotice] = useState(initialNotice)

  const [currentUser, setCurrentUser] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [posts, setPosts] = useState([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [postsError, setPostsError] = useState('')

  useEffect(() => {
    if (!initialNotice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 4000)
    return () => window.clearTimeout(timer)
  }, [initialNotice])

  useEffect(() => {
    let cancelled = false
    fetchCurrentUser().then((user) => {
      if (cancelled) return
      setCurrentUser(user)
      setAuthChecked(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!authChecked) return undefined

    let cancelled = false
    setPostsLoading(true)
    setPostsError('')

    const isOwnProfile = !userId || userId === currentUser?.id

    const loadPosts = async () => {
      try {
        let items
        if (isOwnProfile) {
          items = currentUser ? await fetchMyPosts() : []
        } else {
          items = await fetchFeedPosts({ author: userId })
        }
        if (!cancelled) setPosts(items)
      } catch (err) {
        if (!cancelled) setPostsError(err.message || 'Unable to load posts')
      } finally {
        if (!cancelled) setPostsLoading(false)
      }
    }

    loadPosts()

    return () => {
      cancelled = true
    }
  }, [authChecked, userId, currentUser])

  const isOwnProfile = !userId || userId === currentUser?.id
  const displayName = isOwnProfile
    ? currentUser?.name || 'Your Profile'
    : posts[0]?.author?.name || userId || 'Vault User'
  const profileUsername = isOwnProfile
    ? slugifyUsername(currentUser?.name)
    : userId || slugifyUsername(displayName)
  const profileId = isOwnProfile ? currentUser?.id || 'profile' : userId
  const avatarSource = isOwnProfile ? currentUser?.avatar || avatarImg : avatarPlaceholder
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

  const handleLogout = async () => {
    await logoutUser()
    navigate('/login', { replace: true })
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

  return (
    <div
      className="flex min-h-screen bg-surface font-sans text-ink"
      onClick={() => openMenuId && setOpenMenuId(null)}
    >
      <Sidebar
        activeItem="saved"
        user={buildSidebarUser(currentUser)}
        onLogout={handleLogout}
      />

      <main className="min-w-0 flex-1 px-6 pb-16 pt-20 md:px-10 lg:px-[140px] lg:pt-[54px]">
        <div className="mx-auto w-full max-w-[1144px]">
          {/* Profile header */}
          <section
            aria-label="Profile information"
            className="flex flex-col items-start gap-[27px] sm:flex-row sm:items-center"
          >
            <div className="h-[150px] w-[150px] shrink-0 overflow-hidden rounded-full border border-ink bg-[#d9d9d9]">
              <img
                src={avatarSource}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col items-start gap-6">
              <div className="flex flex-col items-start gap-4">
                <div className="flex flex-col gap-2 text-ink">
                  <h1 className="font-heading text-[32px] font-medium leading-normal sm:text-[40px]">
                    {displayName}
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
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => showNotice('Edit profile dialog coming soon.')}
                    className="btn-neo flex h-10 items-center justify-center gap-2 rounded-full bg-orange-300 pl-3 pr-4 font-body text-[16px] font-normal leading-[1.6] text-ink"
                  >
                    <img src={addPlusIcon} alt="" className="h-5 w-5 shrink-0" />
                    Edit profile
                  </button>
                )}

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

          {activeTab === 'library' ? (
            /* Your Library: uploaded posts (drafts only visible on own profile) */
            <section
              aria-label={isOwnProfile ? 'Your Library' : `${displayName}'s Library`}
              className="mt-8"
            >
              {postsError && (
                <p
                  role="alert"
                  className="mb-6 rounded-[4px] border border-red-700 bg-red-50 px-3 py-2 font-sans text-[13px] text-red-700"
                >
                  {postsError}
                </p>
              )}

              {postsLoading ? (
                <p className="py-12 text-center font-body text-[16px] text-gray-300">
                  Loading library...
                </p>
              ) : posts.length === 0 ? (
                <div className="flex flex-col items-center gap-4 py-12 text-center">
                  <p className="font-body text-[16px] text-gray-300">
                    {isOwnProfile
                      ? 'Your library is empty. Share your first inspiration!'
                      : 'No posts to display here yet.'}
                  </p>
                  {isOwnProfile && (
                    <Link
                      to={currentUser ? '/upload' : '/login'}
                      className="btn-neo flex h-10 items-center justify-center gap-2 rounded-full bg-orange-300 pl-3 pr-4 font-body text-[16px] font-normal leading-[1.6] text-ink"
                    >
                      <img src={addPlusIcon} alt="" className="h-5 w-5 shrink-0" />
                      Share Inspiration
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                  {posts.map((post) => {
                    const isDraft = post.status === 'draft'
                    const title = post.title || 'Untitled draft'

                    const authorHandle = post.author?.username || 'vault-user'

                    return (
                      <article key={post.id} className="group flex flex-col">
                        <button
                          type="button"
                          onClick={() => setPreviewPost(post)}
                          title={`${title} by @${authorHandle}`}
                          aria-label={`Open preview for ${title} by @${authorHandle}`}
                          className="flex w-full flex-col rounded-[2px] text-left focus-visible:outline-none"
                        >
                          <div className="relative aspect-square w-full overflow-hidden rounded-[2px] border border-ink bg-gray-50 transition-all duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-[4px_4px_0_0_#1a1a1a] group-focus-visible:-translate-y-1 group-focus-visible:shadow-[4px_4px_0_0_#1a1a1a] group-focus-visible:ring-2 group-focus-visible:ring-orange-300 group-focus-visible:ring-offset-2">
                            {post.imageUrl ? (
                              <img
                                src={post.imageUrl}
                                alt={title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-surface">
                                <img src={folderIcon} alt="" className="h-12 w-12" />
                              </div>
                            )}

                            {isDraft && (
                              <span className="absolute left-3 top-3 z-10 rounded-[3px] border border-ink bg-gray-75 px-2 py-0.5 font-sans text-[11px] font-semibold uppercase leading-[15px] tracking-[0.72px] text-ink">
                                Draft
                              </span>
                            )}
                          </div>

                          <div className="mt-3 flex w-full items-start justify-between gap-3">
                            <div className="min-w-0 font-sans">
                              <p className="truncate text-[16px] font-normal leading-[1.5] text-gray-200">
                                {title} by
                              </p>
                              <p className="mt-1 truncate text-[16px] font-semibold leading-[1.5] text-ink group-hover:underline group-hover:underline-offset-2 group-focus-visible:underline group-focus-visible:underline-offset-2">
                                @{authorHandle}
                              </p>
                            </div>
                            {post.sourcePlatform && (
                              <div className="mt-0.5 flex max-w-[45%] shrink-0 items-center justify-end">
                                <PlatformIcon
                                  platform={post.sourcePlatform}
                                  className="h-6 w-6"
                                />
                              </div>
                            )}
                          </div>
                        </button>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>
          ) : (
            /* Saved collections / folders grid */
            <section
              aria-label="Saved collections"
              className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3"
            >
              {collections.map((collection) => {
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

              {collections.length === 0 && (
                <p className="col-span-full py-12 text-center font-body text-[16px] text-gray-300">
                  No collections to display here yet.
                </p>
              )}
            </section>
          )}
        </div>
      </main>

      <ShareProfileModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        profile={{
          name: displayName,
          username: profileUsername,
          avatar: avatarSource,
          url: profileUrl,
        }}
      />

      <PostPreviewModal
        post={previewPost}
        onClose={() => setPreviewPost(null)}
      />
    </div>
  )
}

export default Profile
