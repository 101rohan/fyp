import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import Sidebar from '../../components/sidebar/Sidebar'
import {
  buildSidebarUser,
  createPost,
  fetchCurrentUser,
  logoutUser,
} from '../../lib/api'

const CATEGORIES = [
  'Desktop',
  'Mobile',
  'Typography',
  'Motion',
  'Animation',
  'Illustration',
  'ID',
  'iOS',
]

const SOURCE_PLATFORMS = [
  'Instagram',
  'Facebook',
  'Reddit',
  'Pinterest',
  'X / Twitter',
  'Other',
]

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

const MAX_IMAGE_SIZE_BYTES = 20 * 1024 * 1024
const MAX_TITLE_LENGTH = 80
const MAX_DESCRIPTION_LENGTH = 500
const MAX_TAGS = 10
const MAX_TAG_LENGTH = 30

const slugifyUsername = (value) =>
  (value || 'vault-user')
    .toString()
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9]+/g, '') || 'vault-user'

const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function ShareInspiration() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [authChecked, setAuthChecked] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Typography')
  const [tags, setTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [sourcePlatform, setSourcePlatform] = useState('')
  const [originalUrl, setOriginalUrl] = useState('')

  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [imageError, setImageError] = useState('')

  const [submitting, setSubmitting] = useState(null)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchCurrentUser().then((user) => {
      if (cancelled) return
      if (!user) {
        navigate('/login', { replace: true })
        return
      }
      setCurrentUser(user)
      setAuthChecked(true)
    })
    return () => {
      cancelled = true
    }
  }, [navigate])

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    },
    [previewUrl]
  )

  const username = slugifyUsername(currentUser?.name)

  const handleLogout = async () => {
    await logoutUser()
    navigate('/login', { replace: true })
  }

  const openFilePicker = () => {
    fileInputRef.current?.click()
  }

  const applyFile = (file) => {
    setFormError('')
    setNotice('')

    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError('Only JPG, PNG, WEBP and GIF images are allowed.')
      return
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError('Image is too large. Maximum allowed size is 20 MB.')
      return
    }

    setImageError('')
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleFileInputChange = (event) => {
    const file = event.target.files?.[0]
    applyFile(file)
    // Allow picking the same file again after removing it.
    event.target.value = ''
  }

  const handleRemoveImage = (event) => {
    event.stopPropagation()
    setImageFile(null)
    setPreviewUrl('')
    setImageError('')
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer?.files?.[0]
    applyFile(file)
  }

  const addTag = (rawValue) => {
    const cleaned = rawValue.trim().replace(/^#+/, '').slice(0, MAX_TAG_LENGTH)
    if (!cleaned) return

    setTags((prev) => {
      if (prev.length >= MAX_TAGS) return prev
      if (prev.some((tag) => tag.toLowerCase() === cleaned.toLowerCase())) return prev
      return [...prev, cleaned]
    })
  }

  const handleTagKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addTag(tagInput)
      setTagInput('')
    } else if (event.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1))
    }
  }

  const handleRemoveTag = (tagToRemove) => {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove))
  }

  const getFinalTags = () => {
    const pending = tagInput.trim().replace(/^#+/, '').slice(0, MAX_TAG_LENGTH)
    if (!pending) return tags
    const exists = tags.some((tag) => tag.toLowerCase() === pending.toLowerCase())
    if (exists || tags.length >= MAX_TAGS) return tags
    return [...tags, pending]
  }

  const validateForm = (status) => {
    setFormError('')
    setNotice('')

    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()
    const trimmedUrl = originalUrl.trim()

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      return 'Post title must be 80 characters or fewer.'
    }

    if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
      return 'Description must be 500 characters or fewer.'
    }

    if (trimmedUrl) {
      try {
        const parsed = new URL(trimmedUrl)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          return 'Original Post URL must start with http:// or https://.'
        }
      } catch {
        return 'Original Post URL must be a valid URL.'
      }
    }

    if (status === 'published') {
      if (!imageFile) {
        setImageError('A thumbnail image is required to publish a post.')
        return 'Please upload a thumbnail image to publish.'
      }
      if (!trimmedTitle) {
        return 'Post title is required.'
      }
      if (!category) {
        return 'Please choose a category.'
      }
    }

    return ''
  }

  const submitPost = async (status) => {
    const validationError = validateForm(status)
    if (validationError) {
      setFormError(validationError)
      return
    }

    const finalTags = getFinalTags()
    setTags(finalTags)
    setTagInput('')
    setSubmitting(status)

    try {
      await createPost({
        title: title.trim(),
        description: description.trim(),
        category,
        tags: finalTags,
        sourcePlatform,
        originalUrl: originalUrl.trim(),
        imageFile,
        status,
      })

      if (status === 'published') {
        navigate('/profile?tab=library', {
          state: { notice: 'Your inspiration has been published!' },
        })
        return
      }

      setNotice('Draft saved. You can find it in Your Library.')
    } catch (err) {
      if (err?.status === 401) {
        navigate('/login', { replace: true })
        return
      }
      setFormError(err?.message || 'Unable to save post. Please try again.')
    } finally {
      setSubmitting(null)
    }
  }

  const handlePublishSubmit = (event) => {
    event.preventDefault()
    submitPost('published')
  }

  const handleDraftClick = () => {
    submitPost('draft')
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface font-body text-[15px] text-gray-200">
        Loading...
      </div>
    )
  }

  const previewTitle = title.trim() || 'Your inspiration starts here'
  const previewDescription =
    description.trim() || 'Image, title and details will appear here.'

  return (
    <div className="flex min-h-screen bg-surface font-sans text-ink">
      <Sidebar user={buildSidebarUser(currentUser)} onLogout={handleLogout} />

      <main className="min-w-0 flex-1 px-6 pb-16 pt-20 md:px-10 lg:px-12 lg:pt-10">
        <div className="mx-auto w-full max-w-[1160px]">
          {/* Back link */}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-sans text-[12px] font-medium text-ink transition-opacity hover:opacity-70"
          >
            <svg
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12.667 8H3.333M7.333 4L3.333 8L7.333 12" />
            </svg>
            Discover
          </Link>

          {/* Heading */}
          <header className="mt-5 border-b border-gray-75 pb-6">
            <h1 className="font-heading text-[32px] font-medium leading-[1.3] text-ink sm:text-[40px]">
              Share Inspiration
            </h1>
            <p className="mt-1.5 font-body text-[14px] text-gray-200">
              Share something inspiring with the Vault community.
            </p>
          </header>

          <form
            onSubmit={handlePublishSubmit}
            className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12"
            noValidate
          >
            {/* Left column: image upload + feed preview */}
            <section aria-label="Upload thumbnail" className="min-w-0">
              <div className="flex items-center justify-between">
                <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-ink">
                  <span className="mr-1 text-orange-300">01</span> Upload Thumbnail
                </p>
                <span className="font-sans text-[11px] text-gray-200">
                  1 image · Up to 20 MB
                </span>
              </div>

              <input
                ref={fileInputRef}
                id="post-thumbnail"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileInputChange}
                className="sr-only"
              />

              <div
                role="button"
                tabIndex={0}
                onClick={openFilePicker}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    openFilePicker()
                  }
                }}
                onDragOver={(event) => {
                  event.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={(event) => {
                  event.preventDefault()
                  setIsDragging(false)
                }}
                onDrop={handleDrop}
                className={`mt-2 flex min-h-[290px] cursor-pointer flex-col items-center justify-center rounded-[4px] border border-ink px-6 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${
                  isDragging ? 'bg-orange-75' : 'bg-white hover:bg-orange-75/40'
                }`}
              >
                {previewUrl ? (
                  <div className="flex w-full flex-col items-center gap-4">
                    <img
                      src={previewUrl}
                      alt="Selected thumbnail preview"
                      className="max-h-[200px] w-auto max-w-full rounded-[4px] border border-gray-75 object-contain"
                    />
                    <div className="flex max-w-full flex-col items-center gap-1">
                      <p className="max-w-full truncate font-sans text-[12px] font-medium text-ink">
                        {imageFile?.name}
                      </p>
                      <p className="font-sans text-[11px] text-gray-200">
                        {formatBytes(imageFile?.size)} · Click to replace
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          openFilePicker()
                        }}
                        className="btn-neo flex h-9 items-center justify-center rounded-full bg-orange-300 px-4 font-body text-[14px] font-medium text-ink"
                      >
                        Replace image
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="btn-neo flex h-9 items-center justify-center rounded-full bg-surface px-4 font-body text-[14px] font-medium text-ink"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <svg
                      viewBox="0 0 40 40"
                      className="h-10 w-10 text-ink"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 27V9M20 9L13 16M20 9L27 16" />
                      <path d="M7 28V31C7 32.657 8.343 34 10 34H30C31.657 34 33 32.657 33 31V28" />
                    </svg>
                    <h2 className="mt-4 font-heading text-[22px] font-medium leading-[1.3] text-ink">
                      Upload your inspiration
                    </h2>
                    <p className="mt-2 font-sans text-[12px] text-gray-200">
                      Drag and drop an image here, or browse files.
                    </p>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        openFilePicker()
                      }}
                      className="btn-neo mt-5 flex h-10 items-center justify-center rounded-full bg-orange-300 px-6 font-body text-[16px] font-medium text-ink"
                    >
                      Browse Files
                    </button>
                    <p className="mt-4 font-sans text-[10px] uppercase tracking-[0.08em] text-gray-200">
                      JPG, PNG, WEBP and GIF
                    </p>
                  </>
                )}
              </div>

              {imageError && (
                <p
                  role="alert"
                  className="mt-3 rounded-[4px] border border-red-700 bg-red-50 px-3 py-2 font-sans text-[12px] text-red-700"
                >
                  {imageError}
                </p>
              )}

              {/* In the feed preview */}
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-ink">
                    In the Feed
                  </p>
                  <span className="font-sans text-[10px] text-gray-200">
                    Post preview
                  </span>
                </div>

                <div className="mt-3 flex items-start gap-4">
                  <div className="flex h-[112px] w-[112px] shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-ink bg-gray-50">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="h-6 w-6 text-ink"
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
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-heading text-[16px] font-medium leading-[1.4] text-ink">
                      {previewTitle}
                    </h3>
                    <p className="mt-1 truncate font-sans text-[12px] text-gray-200">
                      by @{username}
                    </p>
                    <p className="mt-1.5 line-clamp-2 font-sans text-[12px] leading-[1.5] text-gray-300">
                      {previewDescription}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 font-sans text-[11px] font-medium text-ink">
                      <svg
                        viewBox="0 0 24 24"
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      Preview Post
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Right column: details */}
            <section aria-label="Post details" className="min-w-0">
              <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.08em] text-ink">
                <span className="mr-1 text-orange-300">02</span> The Details
              </p>

              <div className="mt-3 flex flex-col gap-5">
                {/* Title */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="post-title"
                      className="font-sans text-[12px] font-semibold text-ink"
                    >
                      Post Title *
                    </label>
                    <span className="font-sans text-[11px] text-gray-200">
                      {title.length} / {MAX_TITLE_LENGTH}
                    </span>
                  </div>
                  <input
                    id="post-title"
                    name="title"
                    type="text"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    maxLength={MAX_TITLE_LENGTH}
                    placeholder="Give your inspiration a title"
                    className="mt-2 h-11 w-full rounded-[4px] border border-ink bg-white px-3 font-sans text-[13px] text-ink outline-none placeholder:text-gray-200 focus-visible:ring-2 focus-visible:ring-orange-300"
                  />
                </div>

                {/* Description */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="post-description"
                      className="font-sans text-[12px] font-semibold text-ink"
                    >
                      Description
                    </label>
                    <span className="font-sans text-[11px] text-gray-200">
                      {description.length} / {MAX_DESCRIPTION_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="post-description"
                    name="description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    maxLength={MAX_DESCRIPTION_LENGTH}
                    rows={4}
                    placeholder="Tell the community what makes this design interesting..."
                    className="mt-2 min-h-[112px] w-full resize-y rounded-[4px] border border-ink bg-white px-3 py-2.5 font-sans text-[13px] leading-[1.5] text-ink outline-none placeholder:text-gray-200 focus-visible:ring-2 focus-visible:ring-orange-300"
                  />
                </div>

                {/* Category */}
                <div>
                  <p className="font-sans text-[12px] font-semibold text-ink">
                    Category *
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Category">
                    {CATEGORIES.map((option) => {
                      const selected = category === option
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setCategory(selected ? '' : option)}
                          className={`rounded-full border px-4 py-1.5 font-sans text-[12px] leading-[1.4] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${
                            selected
                              ? 'border-ink bg-orange-75 font-semibold text-ink'
                              : 'border-gray-75 bg-white text-ink hover:border-ink'
                          }`}
                        >
                          {option}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label
                    htmlFor="post-tags"
                    className="font-sans text-[12px] font-semibold text-ink"
                  >
                    Tags *
                  </label>
                  <div className="mt-2 flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-[4px] border border-ink bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-orange-300">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full border border-ink bg-orange-75 px-2 py-0.5 font-sans text-[11px] text-ink"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          aria-label={`Remove tag ${tag}`}
                          className="flex h-4 w-4 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-orange-300"
                        >
                          <svg
                            viewBox="0 0 12 12"
                            className="h-2.5 w-2.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            aria-hidden="true"
                          >
                            <path d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5" />
                          </svg>
                        </button>
                      </span>
                    ))}
                    <input
                      id="post-tags"
                      type="text"
                      value={tagInput}
                      onChange={(event) => setTagInput(event.target.value)}
                      onKeyDown={handleTagKeyDown}
                      placeholder={tags.length === 0 ? 'Add tags, then press Enter' : 'Add another tag...'}
                      maxLength={MAX_TAG_LENGTH}
                      className="min-w-[120px] flex-1 bg-transparent py-0.5 font-sans text-[13px] text-ink outline-none placeholder:text-gray-200"
                    />
                  </div>
                </div>

                {/* Source platform */}
                <div>
                  <p className="font-sans text-[12px] font-semibold text-ink">
                    Source Platform
                  </p>
                  <div
                    className="mt-2 flex flex-wrap gap-2"
                    role="group"
                    aria-label="Source platform"
                  >
                    {SOURCE_PLATFORMS.map((platform) => {
                      const selected = sourcePlatform === platform
                      return (
                        <button
                          key={platform}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            setSourcePlatform(selected ? '' : platform)
                          }
                          className={`rounded-full border px-4 py-1.5 font-sans text-[12px] leading-[1.4] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${
                            selected
                              ? 'border-ink bg-orange-75 font-semibold text-ink'
                              : 'border-gray-75 bg-white text-ink hover:border-ink'
                          }`}
                        >
                          {platform}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Original post URL */}
                <div>
                  <label
                    htmlFor="post-original-url"
                    className="font-sans text-[12px] font-semibold text-ink"
                  >
                    Original Post URL
                  </label>
                  <input
                    id="post-original-url"
                    name="originalUrl"
                    type="url"
                    value={originalUrl}
                    onChange={(event) => setOriginalUrl(event.target.value)}
                    placeholder="Paste the original post link"
                    className="mt-2 h-11 w-full rounded-[4px] border border-ink bg-white px-3 font-sans text-[13px] text-ink outline-none placeholder:text-gray-200 focus-visible:ring-2 focus-visible:ring-orange-300"
                  />
                  <p className="mt-1.5 font-sans text-[11px] text-gray-200">
                    Optional for original work. Give credit where it&apos;s due.
                  </p>
                </div>

                <div className="border-t border-gray-75" />

                {formError && (
                  <p
                    role="alert"
                    className="rounded-[4px] border border-red-700 bg-red-50 px-3 py-2 font-sans text-[12px] text-red-700"
                  >
                    {formError}
                  </p>
                )}

                {notice && (
                  <p
                    role="status"
                    className="rounded-[4px] border border-ink bg-orange-75 px-3 py-2 font-sans text-[12px] text-ink"
                  >
                    {notice}
                  </p>
                )}

                {/* Actions */}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={Boolean(submitting)}
                      className="btn-neo flex h-11 min-w-[200px] flex-1 items-center justify-center rounded-full bg-orange-300 px-6 font-body text-[16px] font-medium text-ink disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting === 'published' ? 'Publishing...' : 'Publish Post'}
                    </button>

                    <button
                      type="button"
                      onClick={handleDraftClick}
                      disabled={Boolean(submitting)}
                      className="btn-neo flex h-11 items-center justify-center rounded-full bg-surface px-6 font-body text-[16px] font-medium text-ink disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting === 'draft' ? 'Saving...' : 'Save as Draft'}
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(-1)}
                      disabled={Boolean(submitting)}
                      className="px-2 font-body text-[14px] font-medium text-ink underline-offset-2 transition-opacity hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  </div>

                  <p className="mt-3 font-sans text-[11px] text-gray-200">
                    By publishing, you confirm you have permission to share this image.
                  </p>
                </div>
              </div>
            </section>
          </form>
        </div>
      </main>
    </div>
  )
}

export default ShareInspiration
