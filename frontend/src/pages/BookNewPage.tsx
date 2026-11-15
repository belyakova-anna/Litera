import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { BookStatus, GoogleBookSuggestion } from '../api/types'
import { BookCover } from '../components/BookCover'
import { BookNotesField, notesPayload } from '../components/BookNotes'
import { CoverPicker } from '../components/CoverPicker'
import { SketchPage } from '../components/SketchPage'

export function BookNewPage() {
  const navigate = useNavigate()
  const skipSearchRef = useRef(false)
  const searchGenRef = useRef(0)
  const customCoverRef = useRef(false)
  const [suggestions, setSuggestions] = useState<GoogleBookSuggestion[]>([])
  const [searching, setSearching] = useState(false)
  const [searchHint, setSearchHint] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [genre, setGenre] = useState('')
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [googleId, setGoogleId] = useState<string | null>(null)
  const [description, setDescription] = useState<string | null>(null)
  const [status, setStatus] = useState<BookStatus>('reading')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (skipSearchRef.current) {
      skipSearchRef.current = false
      return
    }
    if (title.trim().length < 2) {
      searchGenRef.current += 1
      setSuggestions([])
      setSearching(false)
      setSearchHint(null)
      return
    }
    const gen = ++searchGenRef.current
    const handle = window.setTimeout(async () => {
      setSearching(true)
      setSearchHint(null)
      try {
        const items = await api.googleBooks(title.trim())
        if (gen !== searchGenRef.current) return
        setSuggestions(items)
        setSearchHint(items.length === 0 ? 'Ничего не нашлось — можно ввести название вручную' : null)
      } catch {
        if (gen !== searchGenRef.current) return
        setSuggestions([])
        setSearchHint('Поиск недоступен — введите название вручную')
      } finally {
        if (gen === searchGenRef.current) setSearching(false)
      }
    }, 350)
    return () => window.clearTimeout(handle)
  }, [title])

  function applySuggestion(s: GoogleBookSuggestion) {
    skipSearchRef.current = true
    searchGenRef.current += 1
    customCoverRef.current = false
    setTitle(s.title)
    setAuthor(s.author)
    setGenre(s.genre)
    setCoverUrl(s.cover_url)
    setGoogleId(s.google_books_id)
    setDescription(s.description_hint)
    setSuggestions([])
    setSearchHint(null)
    setSearching(false)
  }

  function setCover(url: string | null) {
    customCoverRef.current = url !== null
    setCoverUrl(url)
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const book = await api.createBook({
        title,
        author,
        genre,
        cover_url: coverUrl,
        google_books_id: googleId,
        description_hint: description,
        status,
        started_at: status === 'reading' ? new Date().toISOString().slice(0, 10) : null,
      })
      if (notes.trim()) {
        await api.saveNotes(book.id, notesPayload(notes))
      }
      navigate(`/books/${book.id}`)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось создать')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SketchPage title="Новая запись">
      <div className="-mt-2 mb-5">
        <Link to="/books" className="text-sm font-medium text-cobalt underline">
          ← к полке
        </Link>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <CoverPicker src={coverUrl} onChange={setCover} size="lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="relative z-30">
              <label className="block">
                <span className="text-sm font-semibold text-navy">Название</span>
                <span className="mt-1 block">
                  <input
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value)
                      setGoogleId(null)
                      setDescription(null)
                      if (!customCoverRef.current) setCoverUrl(null)
                    }}
                    placeholder="Начните вводить — подскажу из каталога…"
                    autoComplete="off"
                    className="w-full border-b-2 border-navy/20 bg-transparent px-1 py-1 outline-none focus:border-gold"
                  />
                </span>
              </label>
              {searching && (
                <div className="mt-2 border-2 border-gold/60 bg-paper px-3 py-4 shadow-[4px_6px_0_rgba(30,58,95,0.15)]">
                  <p className="text-sm text-navy/50">Ищу в каталоге…</p>
                </div>
              )}
              {!searching && searchHint && (
                <p className="mt-2 text-sm text-ochre">{searchHint}</p>
              )}
              {!searching && suggestions.length > 0 && (
                <ul className="mt-2 max-h-64 overflow-auto border-2 border-gold/60 bg-paper shadow-[4px_6px_0_rgba(30,58,95,0.15)]">
                  {suggestions.map((s) => (
                    <li key={s.google_books_id} className="border-b border-gold/30 last:border-b-0">
                      <button
                        type="button"
                        onClick={() => applySuggestion(s)}
                        className="flex w-full gap-3 px-3 py-2 text-left hover:bg-cloud/50"
                      >
                        <BookCover src={s.cover_url} size="sm" />
                        <span>
                          <span className="block font-display text-lg text-navy">{s.title}</span>
                          <span className="block text-sm text-ink/60">{s.author}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <label className="block">
              <span className="text-sm font-semibold text-navy">Автор</span>
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="mt-1 w-full border-b-2 border-navy/20 bg-transparent px-1 py-1 outline-none focus:border-gold"
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-navy">Жанр</span>
              <input
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="mt-1 w-full border-b-2 border-navy/20 bg-transparent px-1 py-1 outline-none focus:border-gold"
              />
            </label>
            <label className="block sm:max-w-xs">
              <span className="text-sm font-semibold text-navy">Статус</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BookStatus)}
                className="mt-1 w-full border-2 border-navy/20 bg-paper px-2 py-2 outline-none focus:border-gold"
              >
                <option value="reading">читаю</option>
                <option value="finished">прочитано</option>
                <option value="paused">на паузе</option>
                <option value="want">хочу прочитать</option>
              </select>
            </label>
          </div>
        </div>

        <BookNotesField value={notes} onChange={setNotes} rows={10} />

        {error && <p className="text-ochre">{error}</p>}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving || !title.trim()}
            className="border-2 border-navy bg-navy px-5 py-2 text-sm font-semibold text-gold-soft hover:bg-cobalt disabled:opacity-60"
          >
            {saving ? 'Сохраняю…' : 'Добавить в дневник'}
          </button>
        </div>
      </form>
    </SketchPage>
  )
}
