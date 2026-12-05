'use client'

import { useRef, useCallback, useEffect, useState } from 'react'
import {
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  Image, Video, List, ListOrdered, Palette,
} from 'lucide-react'
import { cn } from '@/lib/utils'

function encodeImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  placeholder?: string
}

export default function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const lastHtmlRef = useRef(value)
  const [isFocused, setIsFocused] = useState(false)
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showImageUpload, setShowImageUpload] = useState(false)
  const [showVideoInput, setShowVideoInput] = useState(false)
  const [videoUrl, setVideoUrl] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageUrl, setImageUrl] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedMedia, setSelectedMedia] = useState<{
    type: 'image' | 'video'
    el: HTMLElement
    width: string
    height: string
    align: 'left' | 'center' | 'right'
    canResizeHeight: boolean
  } | null>(null)

  function focusEditor() {
    if (!editorRef.current) return
    editorRef.current.focus()
    const range = document.createRange()
    range.selectNodeContents(editorRef.current)
    range.collapse(false)
    const sel = window.getSelection()
    if (sel) {
      sel.removeAllRanges()
      sel.addRange(range)
    }
  }

  const emitChange = useCallback(() => {
    if (!editorRef.current) return
    const html = editorRef.current.innerHTML
    lastHtmlRef.current = html
    onChange(html)
  }, [onChange])

  function insertHtml(html: string) {
    focusEditor()
    document.execCommand('insertHTML', false, html)
    emitChange()
  }

  useEffect(() => {
    if (!editorRef.current) return
    if (value === lastHtmlRef.current) return
    if (editorRef.current.innerHTML === value) {
      lastHtmlRef.current = value
      return
    }
    editorRef.current.innerHTML = value || ''
    lastHtmlRef.current = value
    setSelectedMedia(null)
  }, [value])

  const exec = useCallback((command: string, val?: string) => {
    document.execCommand(command, false, val)
    editorRef.current?.focus()
    emitChange()
  }, [emitChange])

  const handleInput = useCallback(() => {
    emitChange()
  }, [emitChange])

  const getMediaElement = useCallback((target: EventTarget | null) => {
    const node = target as HTMLElement | null
    if (!node) return null
    const media = node.closest?.('[data-media="image"], [data-media="video"]') as HTMLElement | null
    if (media && editorRef.current?.contains(media)) return media
    const el = node.closest?.('img, iframe, video') as HTMLElement | null
    if (!el || !editorRef.current?.contains(el)) return null
    if (el.tagName.toLowerCase() === 'iframe') {
      const wrapper = el.parentElement as HTMLElement | null
      if (wrapper && editorRef.current.contains(wrapper)) return wrapper
    }
    return el
  }, [])

  const readAlign = useCallback((el: HTMLElement): 'left' | 'center' | 'right' => {
    const ml = el.style.marginLeft || ''
    const mr = el.style.marginRight || ''
    if ((ml === '0px' || ml === '0') && (mr === 'auto')) return 'left'
    if (ml === 'auto' && (mr === '0px' || mr === '0')) return 'right'
    if (ml === 'auto' && mr === 'auto') return 'center'
    const m = el.style.margin || ''
    if (m.includes('auto')) {
      if (m.startsWith('0 ') || m.startsWith('0px ')) return 'center'
      return 'center'
    }
    return 'center'
  }, [])

  const syncSelectedMedia = useCallback((el: HTMLElement | null) => {
    if (!el) {
      setSelectedMedia(null)
      return
    }
    const type = el.tagName.toLowerCase() === 'img' ? 'image' : 'video'
    const wrapper = (el.tagName.toLowerCase() === 'iframe' ? (el.parentElement as HTMLElement | null) : null)
    const target = wrapper && wrapper.style.paddingBottom ? wrapper : el
    const widthRaw = target.style.width || '100%'
    const isIframeWrapper = target.tagName.toLowerCase() === 'div'
    const heightRaw = isIframeWrapper ? (target.style.paddingBottom || '56.25%') : (target.style.height || 'auto')
    setSelectedMedia({
      type,
      el: target,
      width: widthRaw,
      height: heightRaw,
      align: readAlign(target),
      canResizeHeight: true,
    })
  }, [readAlign])

  const applyMediaStyle = useCallback((patch: { width?: string; height?: string; align?: 'left' | 'center' | 'right' }) => {
    setSelectedMedia((current) => {
      if (!current || !editorRef.current?.contains(current.el)) return null
      const el = current.el
      const width = patch.width ?? current.width
      const height = patch.height ?? current.height
      const align = patch.align ?? current.align
      el.style.width = width
      el.style.maxWidth = '100%'
      el.style.display = 'block'
      el.style.marginTop = el.style.marginTop || '16px'
      el.style.marginBottom = el.style.marginBottom || '16px'
      if (align === 'left') {
        el.style.marginLeft = '0px'
        el.style.marginRight = 'auto'
      } else if (align === 'right') {
        el.style.marginLeft = 'auto'
        el.style.marginRight = '0px'
      } else {
        el.style.marginLeft = 'auto'
        el.style.marginRight = 'auto'
      }
      if (el.tagName.toLowerCase() === 'div') {
        el.style.height = '0'
        el.style.paddingBottom = height
      } else {
        el.style.height = height === 'auto' ? 'auto' : height
      }
      const html = editorRef.current.innerHTML
      lastHtmlRef.current = html
      onChange(html)
      return { ...current, width, height, align }
    })
  }, [onChange])

  const moveSelectedMedia = useCallback((direction: 'up' | 'down') => {
    setSelectedMedia((current) => {
      if (!current || !editorRef.current?.contains(current.el)) return null
      const el = current.el
      const sibling = direction === 'up' ? el.previousElementSibling : el.nextElementSibling
      if (!sibling) return current
      if (direction === 'up') {
        el.parentElement?.insertBefore(el, sibling)
      } else {
        el.parentElement?.insertBefore(sibling, el)
      }
      const html = editorRef.current.innerHTML
      lastHtmlRef.current = html
      onChange(html)
      return { ...current }
    })
  }, [onChange])

  const insertVideo = useCallback(() => {
    if (!videoUrl.trim()) return
    let html = ''
    const url = videoUrl.trim()
    const ytMatch = url.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/
    )
    if (ytMatch) {
      html = `<div data-media="video" style="position:relative;padding-bottom:56.25%;height:0;margin:16px auto;width:100%;max-width:100%;display:block">
<iframe src="https://www.youtube.com/embed/${ytMatch[1]}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allowfullscreen></iframe>
</div>`
    } else {
      html = `<video data-media="video" src="${url}" controls style="width:100%;max-width:100%;display:block;margin:16px auto"></video>`
    }
    insertHtml(html)
    setVideoUrl('')
    setShowVideoInput(false)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoUrl])

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text/plain')
    document.execCommand('insertText', false, text)
  }, [])

  return (
    <div className="border border-hairline bg-canvas">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-hairline bg-surface-soft">
        <ToolbarButton onClick={() => exec('bold')} title="Bold" icon={<Bold className="w-3.5 h-3.5" />} />
        <ToolbarButton onClick={() => exec('italic')} title="Italic" icon={<Italic className="w-3.5 h-3.5" />} />
        <ToolbarButton onClick={() => exec('underline')} title="Underline" icon={<Underline className="w-3.5 h-3.5" />} />

        <div className="w-px h-5 bg-hairline mx-1" />

        <select
          onChange={(e) => exec('fontSize', e.target.value)}
          className="h-7 border border-hairline bg-canvas text-[11px] text-ink px-1 cursor-pointer outline-none uppercase tracking-[0.08em]"
          title="Font Size"
        >
          <option value="">Size</option>
          <option value="1">Small</option>
          <option value="3">Normal</option>
          <option value="5">Large</option>
          <option value="7">X-Large</option>
        </select>

        <ToolbarButton onClick={() => setShowColorPicker(!showColorPicker)} title="Text Color" icon={<Palette className="w-3.5 h-3.5" />} />
        {showColorPicker && (
          <input
            type="color"
            onChange={(e) => { exec('foreColor', e.target.value); setShowColorPicker(false) }}
            className="w-6 h-6 p-0 border-0 cursor-pointer"
          />
        )}

        <div className="w-px h-5 bg-hairline mx-1" />

        <ToolbarButton onClick={() => exec('justifyLeft')} title="Align Left" icon={<AlignLeft className="w-3.5 h-3.5" />} />
        <ToolbarButton onClick={() => exec('justifyCenter')} title="Align Center" icon={<AlignCenter className="w-3.5 h-3.5" />} />
        <ToolbarButton onClick={() => exec('justifyRight')} title="Align Right" icon={<AlignRight className="w-3.5 h-3.5" />} />

        <div className="w-px h-5 bg-hairline mx-1" />

        <ToolbarButton onClick={() => exec('insertUnorderedList')} title="Bullet List" icon={<List className="w-3.5 h-3.5" />} />
        <ToolbarButton onClick={() => exec('insertOrderedList')} title="Numbered List" icon={<ListOrdered className="w-3.5 h-3.5" />} />

        <div className="w-px h-5 bg-hairline mx-1" />

        <ToolbarButton onClick={() => setShowImageUpload(true)} title="Insert Image" icon={<Image className="w-3.5 h-3.5" />} />
        <ToolbarButton onClick={() => setShowVideoInput(true)} title="Insert Video" icon={<Video className="w-3.5 h-3.5" />} />
      </div>

      {/* Editor area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onPaste={handlePaste}
        onClick={(e) => syncSelectedMedia(getMediaElement(e.target))}
        className={cn(
          'md-content min-h-[300px] max-h-[600px] overflow-y-auto px-4 py-3 text-body-md text-ink focus:outline-none leading-relaxed cursor-text',
          !value && isFocused === false && 'before:content-[attr(data-placeholder)] before:text-mute/50 before:pointer-events-none'
        )}
        data-placeholder={placeholder || 'Type your content here...'}
        style={{ whiteSpace: 'pre-wrap' }}
      />

      {selectedMedia && (
        <div className="border-t border-hairline px-3 py-2 bg-surface-soft flex flex-wrap items-center gap-2">
          <span className="text-caption text-ink uppercase tracking-[0.08em] font-600">
            {selectedMedia.type} settings
          </span>
          <label className="text-caption text-mute">Width</label>
          <select
            value={selectedMedia.width}
            onChange={(e) => applyMediaStyle({ width: e.target.value })}
            className="h-8 border border-hairline bg-canvas text-[11px] text-ink px-2"
          >
            <option value="25%">25%</option>
            <option value="40%">40%</option>
            <option value="50%">50%</option>
            <option value="60%">60%</option>
            <option value="75%">75%</option>
            <option value="100%">100%</option>
          </select>
          <label className="text-caption text-mute">Height</label>
          <select
            value={selectedMedia.height}
            onChange={(e) => applyMediaStyle({ height: e.target.value })}
            className="h-8 border border-hairline bg-canvas text-[11px] text-ink px-2"
          >
            {selectedMedia.el.tagName.toLowerCase() === 'img' ? (
              <>
                <option value="auto">Auto</option>
                <option value="200px">200px</option>
                <option value="320px">320px</option>
                <option value="480px">480px</option>
              </>
            ) : selectedMedia.el.tagName.toLowerCase() === 'div' ? (
              <>
                <option value="56.25%">16:9</option>
                <option value="75%">4:3</option>
                <option value="100%">1:1</option>
              </>
            ) : (
              <>
                <option value="auto">Auto</option>
                <option value="240px">240px</option>
                <option value="360px">360px</option>
                <option value="480px">480px</option>
              </>
            )}
          </select>
          <label className="text-caption text-mute">Position</label>
          <select
            value={selectedMedia.align}
            onChange={(e) => applyMediaStyle({ align: e.target.value as 'left' | 'center' | 'right' })}
            className="h-8 border border-hairline bg-canvas text-[11px] text-ink px-2"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
          <button
            onClick={() => moveSelectedMedia('up')}
            className="border border-hairline-strong bg-canvas text-ink text-button-sm font-bold uppercase px-3 py-1.5 cursor-pointer hover:bg-surface-soft transition-colors"
          >
            Move up
          </button>
          <button
            onClick={() => moveSelectedMedia('down')}
            className="border border-hairline-strong bg-canvas text-ink text-button-sm font-bold uppercase px-3 py-1.5 cursor-pointer hover:bg-surface-soft transition-colors"
          >
            Move down
          </button>
          <button
            onClick={() => { selectedMedia.el.remove(); setSelectedMedia(null); handleInput() }}
            className="ml-auto border border-hairline-strong bg-canvas text-ink text-button-sm font-bold uppercase px-3 py-1.5 cursor-pointer hover:bg-surface-soft transition-colors"
          >
            Remove
          </button>
        </div>
      )}

      {/* Image upload modal (inline) */}
      {showImageUpload && (
        <div className="border-t border-hairline p-4 bg-surface-soft">
          <div className="flex items-center justify-between mb-3">
            <p className="text-caption text-ink uppercase tracking-[0.1em] font-600">Insert Image</p>
            <button
              onClick={() => { setShowImageUpload(false); setImagePreview(null); setImageUrl('') }}
              className="text-mute hover:text-ink bg-transparent border-none cursor-pointer text-[13px]"
            >
              Cancel
            </button>
          </div>
          <div className="border-2 border-dashed border-hairline-strong p-4 text-center">
            {imagePreview ? (
              <div>
                <img src={imagePreview} alt="" className="max-h-40 mx-auto object-contain mb-2" />
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => {
                      if (imagePreview) {
                        insertHtml(
                          `<img src="${imagePreview}" alt="" data-media="image" style="width:100%;max-width:100%;height:auto;display:block;margin:16px auto" />`
                        )
                      }
                      setImagePreview(null)
                      setImageUrl('')
                      setShowImageUpload(false)
                    }}
                    className="border border-ink bg-ink text-canvas text-button-sm font-bold uppercase px-3 py-1.5 cursor-pointer hover:bg-ink/90 transition-colors"
                  >
                    Insert
                  </button>
                  <button
                    onClick={() => { setImagePreview(null) }}
                    className="border border-hairline-strong bg-canvas text-ink text-button-sm font-bold uppercase px-3 py-1.5 cursor-pointer hover:bg-surface-soft transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="cursor-pointer block">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const b64 = await encodeImageToBase64(file)
                    setImagePreview(b64)
                  }}
                />
                <Image className="w-8 h-8 text-mute mx-auto mb-1" />
                <p className="text-body-sm text-mute">Click to upload an image</p>
              </label>
            )}
          </div>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex-1 h-px bg-hairline" />
            <span className="text-caption text-ash uppercase tracking-[0.1em]">or paste URL</span>
            <div className="flex-1 h-px bg-hairline" />
          </div>
          <div className="flex gap-2 mt-2">
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="flex-1 border border-hairline-strong bg-canvas text-ink text-body-sm px-3 py-1.5 outline-none focus:border-ink"
            />
            <button
              onClick={() => {
                if (imageUrl.trim()) {
                  insertHtml(
                    `<img src="${imageUrl.trim()}" alt="" data-media="image" style="width:100%;max-width:100%;height:auto;display:block;margin:16px auto" />`
                  )
                }
                setImageUrl('')
                setImagePreview(null)
                setShowImageUpload(false)
              }}
              disabled={!imageUrl.trim()}
              className="border border-ink bg-ink text-canvas text-button-sm font-bold uppercase px-3 py-1.5 cursor-pointer hover:bg-ink/90 transition-colors disabled:opacity-40 shrink-0"
            >
              Insert
            </button>
          </div>
        </div>
      )}

      {/* Video URL input (inline) */}
      {showVideoInput && (
        <div className="border-t border-hairline p-4 bg-surface-soft">
          <div className="flex items-center justify-between mb-3">
            <p className="text-caption text-ink uppercase tracking-[0.1em] font-600">Insert Video</p>
            <button
              onClick={() => { setShowVideoInput(false); setVideoUrl('') }}
              className="text-mute hover:text-ink bg-transparent border-none cursor-pointer text-[13px]"
            >
              Cancel
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="YouTube URL or direct video URL..."
              className="flex-1 border border-hairline-strong bg-canvas text-ink text-body-sm px-3 py-1.5 outline-none focus:border-ink"
            />
            <button
              onClick={insertVideo}
              disabled={!videoUrl.trim()}
              className="border border-ink bg-ink text-canvas text-button-sm font-bold uppercase px-3 py-1.5 cursor-pointer hover:bg-ink/90 transition-colors disabled:opacity-40 shrink-0"
            >
              Insert
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ToolbarButton({
  onClick,
  title,
  icon,
  active,
}: {
  onClick: () => void
  title: string
  icon: React.ReactNode
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        'w-7 h-7 flex items-center justify-center bg-transparent border-none cursor-pointer rounded-none transition-colors',
        active ? 'bg-ink text-canvas' : 'text-mute hover:text-ink hover:bg-canvas'
      )}
    >
      {icon}
    </button>
  )
}
