import { useMemo, useState } from 'react'
import type { ActivityDay, BookListItem } from '../api/types'
import { Link } from 'react-router-dom'

/** Local calendar day — no UTC shift. */
function atLocalDay(y: number, m: number, d: number): Date {
  return new Date(y, m, d)
}

function parseDay(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return atLocalDay(y, m - 1, d)
}

function toIso(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function startOfDay(d: Date): Date {
  return atLocalDay(d.getFullYear(), d.getMonth(), d.getDate())
}

function addDays(d: Date, n: number): Date {
  return atLocalDay(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

/** Monday of the week that contains `d` (Mon=0 … Sun=6). */
function startOfWeekMonday(d: Date): Date {
  const day = startOfDay(d)
  const mondayOffset = (day.getDay() + 6) % 7
  return addDays(day, -mondayOffset)
}

function dayClass(read: boolean): string {
  return read ? 'bg-cobalt/80' : 'bg-cloud/60'
}

function formatDayTitle(d: Date, read: boolean): string {
  const date = d.toLocaleDateString('ru-RU', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return `${date}: ${read ? 'чтение' : 'без чтения'}`
}

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const MONTHS = [
  'янв',
  'фев',
  'мар',
  'апр',
  'май',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
]

type DayCell = {
  date: Date
  iso: string
  /** Shown in the grid (in selected year and not in the future). */
  visible: boolean
}

export function ReadingHeatmap({
  year,
  days,
}: {
  year: number
  days: ActivityDay[]
}) {
  const byDay = useMemo(() => {
    const map = new Map<string, ActivityDay>()
    for (const d of days) map.set(d.day, d)
    return map
  }, [days])

  const [selected, setSelected] = useState<ActivityDay | null>(null)

  const { weeks, monthLabels } = useMemo(() => {
    const today = startOfDay(new Date())
    const yearStart = atLocalDay(year, 0, 1)
    const rangeEnd =
      year < today.getFullYear()
        ? atLocalDay(year, 11, 31)
        : year > today.getFullYear()
          ? yearStart
          : today

    // Columns = weeks; each column has 7 day-cells (Mon→Sun).
    let weekStart = startOfWeekMonday(yearStart)
    const lastWeekStart = startOfWeekMonday(rangeEnd)

    const weeksArr: DayCell[][] = []
    const labels: { weekIndex: number; label: string }[] = []
    let weekIndex = 0

    while (weekStart.getTime() <= lastWeekStart.getTime()) {
      const week: DayCell[] = []
      for (let i = 0; i < 7; i++) {
        const date = addDays(weekStart, i)
        const inYear = date.getFullYear() === year
        const inFuture = date.getTime() > today.getTime()
        week.push({
          date,
          iso: toIso(date),
          visible: inYear && !inFuture && date.getTime() <= rangeEnd.getTime(),
        })
      }

      // GitHub rule: month label sits on the week that contains the 1st.
      const firstOfMonth = week.find(
        (cell) =>
          cell.visible &&
          cell.date.getDate() === 1 &&
          cell.date.getFullYear() === year,
      )
      if (firstOfMonth) {
        labels.push({
          weekIndex,
          label: MONTHS[firstOfMonth.date.getMonth()],
        })
      }

      weeksArr.push(week)
      weekStart = addDays(weekStart, 7)
      weekIndex++
    }

    return { weeks: weeksArr, monthLabels: labels }
  }, [year])

  const labelByWeek = useMemo(() => {
    const map = new Map<number, string>()
    for (const m of monthLabels) map.set(m.weekIndex, m.label)
    return map
  }, [monthLabels])

  const colCount = Math.max(weeks.length, 1)
  const gridStyle = {
    width: '100%',
    gridTemplateColumns: `1.75rem repeat(${colCount}, minmax(0, 1fr))`,
  } as const

  return (
    <div className="w-full">
      <div className="w-full min-w-0 overflow-x-auto pb-2">
        <div className="w-full min-w-[36rem]">
          <div className="mb-1 grid gap-[3px]" style={gridStyle}>
            <div />
            {weeks.map((_, wi) => (
              <div key={wi} className="relative h-3 min-w-0 overflow-visible">
                {labelByWeek.get(wi) && (
                  <span className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap text-[10px] leading-none text-navy/60">
                    {labelByWeek.get(wi)}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="grid gap-[3px]" style={gridStyle}>
            {WEEKDAYS.map((weekday, di) => (
              <div key={weekday} className="contents">
                <div className="flex items-center text-[10px] leading-none text-navy/55">
                  {di % 2 === 0 ? weekday : ''}
                </div>
                {weeks.map((week, wi) => {
                  const cell = week[di]
                  const activity = byDay.get(cell.iso)
                  const read = (activity?.count ?? 0) > 0
                  return (
                    <div
                      key={`${wi}-${cell.iso}`}
                      className="relative w-full min-w-0 pb-[100%]"
                    >
                      <button
                        type="button"
                        disabled={!cell.visible}
                        title={
                          cell.visible
                            ? formatDayTitle(cell.date, read)
                            : undefined
                        }
                        aria-label={
                          cell.visible
                            ? formatDayTitle(cell.date, read)
                            : undefined
                        }
                        onClick={() => {
                          if (!cell.visible) return
                          if (activity) setSelected(activity)
                          else setSelected(null)
                        }}
                        className={[
                          'absolute inset-0 rounded-[2px] p-0',
                          cell.visible
                            ? `border border-navy/15 ${dayClass(read)}`
                            : 'border-transparent bg-transparent',
                          cell.visible && read
                            ? 'cursor-pointer hover:ring-1 hover:ring-gold'
                            : '',
                        ].join(' ')}
                      />
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs text-navy/70">
        <span className="flex items-center gap-1.5">
          <span
            className={`inline-block h-3 w-3 rounded-[2px] border border-navy/15 ${dayClass(false)}`}
          />
          без чтения
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className={`inline-block h-3 w-3 rounded-[2px] border border-navy/15 ${dayClass(true)}`}
          />
          чтение
        </span>
      </div>

      {selected && (
        <div className="mt-5 border border-dashed border-ochre/60 bg-paper-deep/50 p-4">
          <p className="text-sm font-medium text-navy">
            {parseDay(selected.day).toLocaleDateString('ru-RU', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
            {' — чтение'}
          </p>
          <ul className="mt-2 space-y-1">
            {selected.books.map((b: BookListItem) => (
              <li key={b.id}>
                <Link
                  to={`/books/${b.id}`}
                  className="text-cobalt underline decoration-dotted underline-offset-2 hover:text-navy"
                >
                  {b.title}
                  {b.author ? ` — ${b.author}` : ''}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
