import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import Sidebar from '../../components/sidebar/Sidebar'
import {
  buildSidebarUser,
  fetchCurrentUser,
  fetchFeedPosts,
  logoutUser,
} from '../../lib/api'

const formatPostDate = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function Home() {
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    fetchCurrentUser().then((user) => {
      if (!cancelled) setCurrentUser(user)
    })

    fetchFeedPosts()
      .then((items) => {
        if (!cancelled) setPosts(items)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load the feed')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const handleLogout = async () => {
    await logoutUser()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-surface font-sans text-ink">
      <Sidebar user={buildSidebarUser(currentUser)} onLogout={handleLogout} />

      <main className="min-w-0 flex-1 px-6 pb-16 pt-20 md:px-10 lg:px-12 lg:pt-10">
        <div className="mx-auto w-full max-w-[1200px]">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gray-75 pb-6">
            <div>
              <h1 className="font-heading text-[32px] font-medium leading-[1.3] text-ink">
                Discover
              </h1>
              <p className="mt-1 font-body text-[15px] leading-[1.6] text-gray-200">
                Inspiration shared by the Vault community.
              </p>
            </div>

            <Link
              to={currentUser ? '/upload' : '/login'}
              className="btn-neo flex h-10 items-center justify-center rounded-full bg-orange-300 px-5 font-body text-[15px] font-medium text-ink"
            >
              Share Inspiration
            </Link>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-6 rounded-[4px] border border-red-700 bg-red-50 px-3 py-2 font-sans text-[13px] text-red-700"
            >
              {error}
            </p>
          )}

          {loading ? (
            <p className="mt-10 text-center font-body text-[16px] text-gray-200">
              Loading inspiration...
            </p>
          ) : posts.length === 0 ? (
            <div className="mt-10 flex flex-col items-center gap-4 rounded-[4px] border border-gray-500 bg-surface px-6 py-14 text-center">
              <p className="font-heading text-[22px] font-medium text-ink">
                Your creative inspiration feed is waiting
              </p>
              <p className="max-w-[420px] font-body text-[15px] leading-[1.6] text-gray-300">
                Be the first to share something inspiring with the Vault community.
              </p>
              <Link
                to={currentUser ? '/upload' : '/login'}
                className="btn-neo mt-1 flex h-10 items-center justify-center rounded-full bg-orange-300 px-5 font-body text-[15px] font-medium text-ink"
              >
                Share Inspiration
              </Link>
            </div>
          ) : (
            <section
              aria-label="Community feed"
              className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3"
            >
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="relative flex flex-col overflow-hidden rounded-[4px] border border-gray-500 bg-surface"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-gray-50">
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.title || 'Shared inspiration'}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-10 w-10 text-gray-200"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <rect x="3" y="4" width="18" height="16" rx="2" />
                          <circle cx="8.5" cy="9.5" r="1.5" />
                          <path d="M21 16L16 11L5 20" />
                        </svg>
                      </div>
                    )}

                    {post.category && (
                      <span className="absolute left-4 top-4 rounded-full border border-ink bg-orange-75 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-ink">
                        {post.category}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-1.5 border-t border-gray-500 p-4">
                    <h2 className="truncate font-heading text-[20px] font-medium leading-[1.4] text-ink">
                      {post.title}
                    </h2>
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={`/profile/${post.author.id}`}
                        className="truncate font-sans text-[12px] text-gray-200 underline-offset-2 hover:text-ink hover:underline"
                      >
                        by @{post.author.username}
                      </Link>
                      <span className="shrink-0 font-sans text-[11px] text-gray-200">
                        {formatPostDate(post.createdAt)}
                      </span>
                    </div>
                    {post.description && (
                      <p className="mt-1 line-clamp-2 font-sans text-[12px] leading-[1.5] text-gray-300">
                        {post.description}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>
      </main>
    </div>
  )
}

export default Home
