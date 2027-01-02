import { useEffect } from 'react'

import PlatformIcon from './PlatformIcon'
import folderIcon from '../../assets/profile/folder.svg'

function PostPreviewModal({ post, onClose }) {
  useEffect(() => {
    if (!post) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [post, onClose])

  if (!post) return null

  const isDraft = post.status === 'draft'
  const title = post.title || 'Untitled draft'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Preview: ${title}`}
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-[820px] flex-col gap-6 overflow-y-auto rounded-[4px] border border-ink bg-surface p-6 shadow-[4px_4px_0_0_#1a1a1a] sm:flex-row sm:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close post preview"
          className="btn-neo absolute right-4 top-4 z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-surface text-ink hover:bg-orange-75"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="flex w-full shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-ink bg-gray-50 sm:w-[340px]">
          {post.imageUrl ? (
            <img
              src={post.imageUrl}
              alt={title}
              className="h-full max-h-[440px] w-full object-contain"
            />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center">
              <img src={folderIcon} alt="" className="h-14 w-14" />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4 pr-8 sm:pr-0">
          <div className="flex flex-wrap items-center gap-2">
            {post.category && (
              <span className="rounded-full border border-ink bg-orange-75 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-ink">
                {post.category}
              </span>
            )}
            {isDraft && (
              <span className="rounded-full border border-ink bg-gray-75 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-ink">
                Draft
              </span>
            )}
          </div>

          <div>
            <h2 className="font-heading text-[26px] font-medium leading-[1.3] text-ink">
              {title}
            </h2>
            <p className="mt-1 font-sans text-[13px] text-gray-200">
              by{' '}
              <span className="font-semibold text-ink">
                @{post.author?.username || 'vault-user'}
              </span>
            </p>
          </div>

          {post.description && (
            <p className="font-sans text-[14px] leading-[1.6] text-gray-300">
              {post.description}
            </p>
          )}

          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-ink bg-white px-2.5 py-0.5 font-sans text-[11px] text-ink"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-auto flex flex-col gap-2 border-t border-gray-75 pt-4">
            {post.sourcePlatform && (
              <p className="flex items-center gap-2 font-sans text-[12px] text-gray-300">
                <PlatformIcon
                  platform={post.sourcePlatform}
                  className="h-4 w-4"
                  showFallbackLabel={false}
                />
                {post.sourcePlatform}
              </p>
            )}
            {post.originalUrl && (
              <a
                href={post.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-sans text-[12px] font-medium text-orange-300 underline underline-offset-2 hover:opacity-80"
              >
                View original post
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PostPreviewModal
