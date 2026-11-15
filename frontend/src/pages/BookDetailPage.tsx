import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Book, BookStatus } from '../api/types'
import { BookCover } from '../components/BookCover'
import {
  BookNotesField,
  BookNotesView,
  notesPayload,
  notesToMarkdown,
} from '../components/BookNotes'
import { CoverPicker } from '../components/CoverPicker'
import { SketchPage } from '../components/SketchPage'

const STATUS_LABEL: Record<string, string> = {
  reading: 'читаю',
  finished: 'прочитано',
  paused: 'на паузе',
  want: 'хочу прочитать',
}

type Meta = {
  title: string
  author: string
  genre: string
  status: BookStatus
  cover_url: string | null
}

function metaFromBook(b: Book): Meta {
  return {
    title: b.title,
    author: b.author,
    genre: b.genre,
    status: b.status as BookStatus,
    cover_url: b.cover_url,
  }
}

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [book, setBook] = useState<Book | null>(null)
  const [markdown, setMarkdown] = useState('')
  const [savedMarkdown, setSavedMarkdown] = useState('')
  const [editing, setEditing] = useState(false)
  const [meta, setMeta] = useState<Meta>({
    title: '',
    author: '',
    genre: '',
    status: 'reading',
    cover_url: null,
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    api
      .getBook(id)
      .then((b) => {
        setBook(b)
        setMeta(metaFromBook(b))
        const md = notesToMarkdown(b.notes)
        setMarkdown(md)
        setSavedMarkdown(md)
        setEditing(false)
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Ошибка'))
  }, [id])

  function cancelEdit() {
    if (!book) return
    setMeta(metaFromBook(book))
    setMarkdown(savedMarkdown)
    setEditing(false)
    setError(null)
  }

  async function saveAll() {
    if (!id || !book) return
    setSaving(true)
    setError(null)
    try {
      const [updated, savedNotes] = await Promise.all([
        api.updateBook(id, meta),
        api.saveNotes(id, notesPayload(markdown)),
      ])
      setBook(updated)
      setMeta(metaFromBook(updated))
      const md = notesToMarkdown(savedNotes)
      setMarkdown(md)
      setSavedMarkdown(md)
      setEditing(false)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось сохранить')
    } finally {
      setSaving(false)
    }
  }

  async function changeStatus(status: BookStatus) {
    if (!id || !book || status === book.status) return
    setError(null)
    try {
      const updated = await api.updateBook(id, { status })
      setBook(updated)
      setMeta(metaFromBook(updated))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось сменить статус')
    }
  }

  async function removeBook() {
    if (!id || !confirm('Удалить книгу из дневника?')) return
    await api.deleteBook(id)
    navigate('/books')
  }

  if (error && !book) {
    return (
      <SketchPage title="Книга">
        <p className="text-ochre">{error}</p>
        <Link to="/books" className="text-sm font-medium text-cobalt underline">
          ← к полке
        </Link>
      </SketchPage>
    )
  }

  if (!book) {
    return (
      <SketchPage title="Книга">
        <p className="text-base text-navy/60">Открываю страницу…</p>
      </SketchPage>
    )
  }

  return (
    <SketchPage>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/books" className="text-sm font-medium text-cobalt underline">
          ← к полке
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          {!editing && (
            <button
              type="button"
              onClick={() => {
                setError(null)
                setEditing(true)
              }}
              className="text-sm font-medium text-cobalt underline"
            >
              редактировать
            </button>
          )}
          <button
            type="button"
            onClick={removeBook}
            className="text-sm font-medium text-ochre underline"
          >
            удалить
          </button>
        </div>
      </div>

      <header className="mb-8 border-b border-dashed border-gold/50 pb-6">
        <div className="flex flex-wrap items-start gap-5 sm:gap-6">
          {editing ? (
            <CoverPicker
              src={meta.cover_url}
              onChange={(cover_url) => setMeta({ ...meta, cover_url })}
              size="lg"
            />
          ) : (
            <BookCover
              src={book.cover_url}
              size="lg"
              className="border-2 shadow-[4px_6px_0_rgba(30,58,95,0.15)]"
            />
          )}
          <div className="min-w-0 flex-1">
            {editing ? (
              <div className="space-y-3">
                <label className="block">
                  <span className="text-sm font-semibold text-navy">Название</span>
                  <input
                    value={meta.title}
                    onChange={(e) => setMeta({ ...meta, title: e.target.value })}
                    className="mt-1 w-full border-b-2 border-navy/20 bg-transparent outline-none focus:border-gold"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-navy">Автор</span>
                  <input
                    value={meta.author}
                    onChange={(e) => setMeta({ ...meta, author: e.target.value })}
                    className="mt-1 w-full border-b-2 border-navy/20 bg-transparent outline-none focus:border-gold"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-navy">Жанр</span>
                  <input
                    value={meta.genre}
                    onChange={(e) => setMeta({ ...meta, genre: e.target.value })}
                    className="mt-1 w-full border-b-2 border-navy/20 bg-transparent outline-none focus:border-gold"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-navy">Статус</span>
                  <select
                    value={meta.status}
                    onChange={(e) => setMeta({ ...meta, status: e.target.value as BookStatus })}
                    className="mt-1 w-full max-w-xs border-2 border-navy/20 bg-paper px-2 py-1 outline-none focus:border-gold"
                  >
                    {Object.entries(STATUS_LABEL).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ) : (
              <>
                <h1 className="font-display text-4xl font-semibold tracking-wide text-navy sm:text-5xl">
                  {book.title}
                </h1>
                <p className="mt-2 text-lg font-medium text-ochre">
                  {book.author || 'без автора'}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {book.genre && (
                    <p className="text-sm font-medium text-ochre">{book.genre}</p>
                  )}
                  <label className="inline-flex items-center">
                    <span className="sr-only">Статус</span>
                    <select
                      value={book.status}
                      onChange={(e) => void changeStatus(e.target.value as BookStatus)}
                      className="cursor-pointer border border-dashed border-cobalt/40 bg-transparent px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-cobalt outline-none hover:border-cobalt focus:border-gold"
                    >
                      {Object.entries(STATUS_LABEL).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <section>
        {editing ? (
          <>
            <BookNotesField value={markdown} onChange={setMarkdown} />
            <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
              {error && <span className="text-sm text-ochre">{error}</span>}
              <button
                type="button"
                onClick={cancelEdit}
                className="text-sm font-medium text-navy/60 underline"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={saveAll}
                disabled={saving}
                className="border-2 border-navy bg-navy px-5 py-2 text-sm font-semibold text-gold-soft hover:bg-cobalt disabled:opacity-60"
              >
                {saving ? 'Сохраняю…' : 'Сохранить'}
              </button>
            </div>
          </>
        ) : (
          <>
            <BookNotesView markdown={markdown} />
            {error && <p className="mt-3 text-sm text-ochre">{error}</p>}
          </>
        )}
      </section>
    </SketchPage>
  )
}
