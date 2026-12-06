import { useEffect, useMemo, useRef, useState } from "react"
import {
	Link,
	Navigate,
	Route,
	Routes,
	useLocation,
	useNavigate,
	useParams,
} from "react-router-dom"
import {
	ArrowLeft,
	Check,
	Clock3,
	Pencil,
	Trophy,
	UsersRound,
	X,
	Plus,
	Play,
	RotateCcw,
} from "lucide-react"

type Participant = {
	id: string
	name: string
	color: string
	points: number
	pointsAdded: number
	pointsRemoved: number
}
const STORE = "points-counter:participants"
const TIMER_STORE = "points-counter:timers"
const COLORS = [
	"#D95D39",
	"#E58E26",
	"#D9A441",
	"#789262",
	"#3E8E7E",
	"#2E7D9A",
	"#3973A5",
	"#5964A6",
	"#785A9F",
	"#9A5A8D",
	"#B24C72",
	"#C95B62",
	"#8C6B4F",
	"#5F6B66",
	"#637B96",
	"#946E5C",
]
function readJson<T>(key: string, fallback: T): T {
	try {
		const value = localStorage.getItem(key)
		return value ? (JSON.parse(value) as T) : fallback
	} catch {
		return fallback
	}
}
function initials(name: string) {
	return name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map(word => word[0])
		.join("")
		.toUpperCase()
}
function nextAvailableColor(participants: Participant[]) {
	const used = new Set(participants.map(person => person.color))
	return COLORS.find(item => !used.has(item)) ?? COLORS[participants.length % COLORS.length]
}
function formatTime(total: number) {
	const h = Math.floor(total / 3600)
	const m = Math.floor((total % 3600) / 60)
	const s = total % 60
	return [h, m, s].map(unit => String(unit).padStart(2, "0")).join(":")
}
function Shell({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
	return <main className={dark ? "app-shell dark-shell" : "app-shell"}>{children}</main>
}

export default function App() {
	const [participants, setParticipants] = useState<Participant[]>(() =>
		readJson<Participant[]>(STORE, []).map(person => ({
			...person,
			pointsAdded: person.pointsAdded ?? person.points ?? 0,
			pointsRemoved: person.pointsRemoved ?? 0,
		}))
	)
	useEffect(() => localStorage.setItem(STORE, JSON.stringify(participants)), [participants])
	return (
		<Routes>
			<Route
				path="/setup"
				element={<SetupPage participants={participants} onSave={setParticipants} />}
			/>
			<Route
				path="/dashboard"
				element={
					participants.length ? (
						<Dashboard participants={participants} />
					) : (
						<Navigate to="/setup" replace />
					)
				}
			/>
			<Route
				path="/score/:id"
				element={<ScorePage participants={participants} onUpdate={setParticipants} />}
			/>
			<Route
				path="/results"
				element={
					<ResultsPage
						participants={participants}
						onClear={() => {
							localStorage.clear()
							setParticipants([])
						}}
					/>
				}
			/>
			<Route path="/timer" element={<TimerPage />} />
			<Route path="/timer/run" element={<TimerRunPage />} />
			<Route
				path="*"
				element={<Navigate to={participants.length ? "/dashboard" : "/setup"} replace />}
			/>
		</Routes>
	)
}

function SetupPage({
	participants,
	onSave,
}: {
	participants: Participant[]
	onSave: (items: Participant[]) => void
}) {
	const navigate = useNavigate()
	const [draft, setDraft] = useState(participants)
	const [name, setName] = useState("")
	const [color, setColor] = useState(nextAvailableColor(draft))
	const add = () => {
		const clean = name.trim()
		if (!clean) return
		const assignedColor = nextAvailableColor(draft)
		setDraft([
			...draft,
			{
				id: crypto.randomUUID(),
				name: clean,
				color: assignedColor,
				points: 0,
				pointsAdded: 0,
				pointsRemoved: 0,
			},
		])
		setName("")
		setColor(
			nextAvailableColor([
				...draft,
				{
					id: "preview",
					name: clean,
					color: assignedColor,
					points: 0,
					pointsAdded: 0,
					pointsRemoved: 0,
				},
			])
		)
	}
	const save = () => {
		if (draft.length) {
			onSave(draft)
			navigate("/dashboard")
		}
	}
	return (
		<Shell>
			<section className="setup-layout">
				<div className="setup-intro">
					<span className="eyebrow">PUNTOS / JUEGO</span>
					<h1>Armen la mesa.</h1>
					<p>
						Registra a quienes van a participar. Cada persona tendrá su propio color y
						marcador durante la partida.
					</p>
					<div className="setup-mark">
						<UsersRound size={22} />
						<span>{draft.length} participantes</span>
					</div>
				</div>
				<div className="setup-panel">
					<div className="panel-heading">
						<div>
							<span className="eyebrow">Participantes</span>
							<h2>
								{participants.length
									? "Modificar participantes"
									: "¿Quién juega hoy?"}
							</h2>
						</div>
						{participants.length > 0 && (
							<Link className="text-link" to="/dashboard">
								Cancelar
							</Link>
						)}
					</div>
					<div className="participant-form">
						<label>
							Nombre completo
							<input
								data-testid="participant-name"
								autoFocus
								value={name}
								onChange={event => setName(event.target.value)}
								onKeyDown={event => event.key === "Enter" && add()}
								placeholder="Ej. Ana García"
							/>
						</label>
						<div className="color-label">
							Color{" "}
							<div className="color-grid">
								{COLORS.map(item => (
									<button
										type="button"
										aria-label={`Color ${item}`}
										className={`color-swatch ${color === item ? "selected" : ""}`}
										key={item}
										disabled
										style={{ backgroundColor: item }}
									/>
								))}
							</div>
						</div>
						<button
							data-testid="add-participant"
							className="button dark-button full-button"
							onClick={add}
						>
							<Plus size={17} /> Agregar participante
						</button>
					</div>
					<div className="draft-list">
						{draft.map((person, index) => (
							<div className="draft-row" key={person.id}>
								<span
									className="avatar small-avatar"
									style={{ backgroundColor: person.color }}
								>
									{initials(person.name)}
								</span>
								<span>{person.name}</span>
								<button
									aria-label={`Eliminar a ${person.name}`}
									onClick={() =>
										setDraft(draft.filter(item => item.id !== person.id))
									}
								>
									<X size={17} />
								</button>
								<span className="row-number">
									{String(index + 1).padStart(2, "0")}
								</span>
							</div>
						))}
					</div>
					<button
						data-testid="continue-to-dashboard"
						className="button accent-button full-button"
						disabled={!draft.length}
						onClick={save}
					>
						Continuar <ArrowLeft size={17} className="rotate-180" />
					</button>
				</div>
			</section>
		</Shell>
	)
}

function Dashboard({ participants }: { participants: Participant[] }) {
	const navigate = useNavigate()
	const ordered = useMemo(
		() => [...participants].sort((a, b) => b.points - a.points),
		[participants]
	)
	const totalAdded = participants.reduce((total, person) => total + person.pointsAdded, 0)
	const totalRemoved = participants.reduce((total, person) => total + person.pointsRemoved, 0)
	return (
		<Shell>
			<div className="page-wrap">
				<header className="topbar">
					<div>
						<span className="eyebrow">PUNTOS / JUEGO</span>
						<h1>La partida está viva.</h1>
					</div>
					<div className="topbar-actions">
						<Link className="icon-button" to="/setup" aria-label="Editar participantes">
							<Pencil size={19} />
						</Link>
						<Link className="icon-button" to="/timer" aria-label="Abrir temporizador">
							<Clock3 size={19} />
						</Link>
					</div>
				</header>
				<div className="summary-strip">
					<span>
						<strong>{participants.length}</strong> jugadores
					</span>
					<span className="strip-dot" />
					<span>Ordenados por puntaje</span>
					<span className="strip-dot" />
					<span>
						+{totalAdded} sumados / -{totalRemoved} restados
					</span>
				</div>
				<section className="score-grid">
					{ordered.map((person, index) => (
						<article
							className="score-card"
							key={person.id}
							style={{ "--card-accent": person.color } as React.CSSProperties}
						>
							<div className="card-kicker">
								<span>MARCADOR</span>
								<span className="rank">{String(index + 1).padStart(2, "0")}</span>
							</div>
							<div
								className="points-ring"
								style={{ backgroundColor: person.color, color: "#fff" }}
							>
								<span>{person.points}</span>
								<small>puntos</small>
							</div>
							<div className="card-footer">
								<div>
									<span
										className="avatar tiny-avatar"
										style={{ backgroundColor: person.color }}
									>
										{initials(person.name)}
									</span>
									<h2>{person.name}</h2>
								</div>
							</div>
							<button
								data-testid={`score-${person.id}`}
								className="button accent-button add-points-button"
								aria-label={`Agregar puntos a ${person.name}`}
								onClick={() => navigate(`/score/${person.id}`)}
							>
								<Plus size={16} /> Agregar puntos
							</button>
							<div className="card-stats">
								+{person.pointsAdded} sumados · -{person.pointsRemoved} restados
							</div>
						</article>
					))}
				</section>
				<button
					className="floating-button finish-button"
					onClick={() => navigate("/results")}
				>
					<Trophy size={18} /> Finalizar partida
				</button>
			</div>
		</Shell>
	)
}

function ScorePage({
	participants,
	onUpdate,
}: {
	participants: Participant[]
	onUpdate: (items: Participant[]) => void
}) {
	const { id } = useParams()
	const navigate = useNavigate()
	const person = participants.find(item => item.id === id)
	const [delta, setDelta] = useState(0)
	if (!person) return <Navigate to="/dashboard" replace />
	const save = () => {
		onUpdate(
			participants.map(item =>
				item.id === person.id
					? {
							...item,
							points: Math.max(0, item.points + delta),
							pointsAdded: item.pointsAdded + Math.max(delta, 0),
							pointsRemoved: item.pointsRemoved + Math.abs(Math.min(delta, 0)),
						}
					: item
			)
		)
		navigate("/dashboard")
	}
	return (
		<Shell>
			<div className="score-screen">
				<button className="back-link" onClick={() => navigate("/dashboard")}>
					<ArrowLeft size={18} /> Volver a la mesa
				</button>
				<div className="score-hero">
					<span className="avatar hero-avatar" style={{ backgroundColor: person.color }}>
						{initials(person.name)}
					</span>
					<span className="eyebrow">Sumar puntos</span>
					<h1>{person.name}</h1>
					<div className="delta-editor">
						<button
							data-testid="adjust-minus-5"
							className="step-button secondary-step"
							onClick={() => setDelta(delta - 5)}
						>
							-5
						</button>
						<button
							data-testid="adjust-minus-10"
							className="step-button primary-step"
							onClick={() => setDelta(delta - 10)}
						>
							-10
						</button>
						<div className="delta-value">
							<strong>{Math.max(0, person.points + delta)}</strong>
							<small>PUNTOS TOTALES</small>
						</div>
						<button
							data-testid="adjust-plus-10"
							className="step-button primary-step"
							onClick={() => setDelta(delta + 10)}
						>
							+10
						</button>
						<button
							data-testid="adjust-plus-5"
							className="step-button secondary-step"
							onClick={() => setDelta(delta + 5)}
						>
							+5
						</button>
					</div>
					<div className={`delta-note ${delta < 0 ? "negative" : "positive"}`}>
						{delta >= 0 ? `+${delta}` : `-${Math.abs(delta)}`}
					</div>
					<button
						data-testid="save-points"
						className="button accent-button save-points"
						onClick={save}
					>
						<Check size={18} /> Guardar puntos
					</button>
					<small className="current-points">
						Acumulado actual: {person.points} puntos
					</small>
				</div>
			</div>
		</Shell>
	)
}

function ResultsPage({
	participants,
	onClear,
}: {
	participants: Participant[]
	onClear: () => void
}) {
	const navigate = useNavigate()
	const ordered = [...participants].sort((a, b) => b.points - a.points)
	return (
		<Shell>
			<div className="results-wrap">
				<span className="eyebrow">PARTIDA CERRADA</span>
				<h1>Así quedó la mesa.</h1>
				<p className="results-lead">
					Buen juego. Este es el marcador final, de mayor a menor puntaje.
				</p>
				<div className="results-table">
					<div className="table-head">
						<span>Participante</span>
						<span>Puntos</span>
					</div>
					{ordered.map((person, index) => (
						<div className="table-row" key={person.id}>
							<span>
								<b className="result-rank">{index + 1}</b>
								<span
									className="avatar tiny-avatar"
									style={{ backgroundColor: person.color }}
								>
									{initials(person.name)}
								</span>
								{person.name}
							</span>
							<strong>{person.points}</strong>
						</div>
					))}
				</div>
				<div className="results-actions">
					<button className="button ghost-button" onClick={() => navigate("/dashboard")}>
						<ArrowLeft size={17} /> Volver al marcador
					</button>
					<button className="button danger-button" onClick={onClear}>
						<RotateCcw size={17} /> Limpiar partida
					</button>
				</div>
			</div>
		</Shell>
	)
}

function TimerPage() {
	const navigate = useNavigate()
	const [hours, setHours] = useState(0)
	const [minutes, setMinutes] = useState(5)
	const [seconds, setSeconds] = useState(0)
	const [presets, setPresets] = useState<number[]>(() => readJson(TIMER_STORE, []))
	const total = hours * 3600 + minutes * 60 + seconds
	const addPreset = () => {
		if (!total || presets.includes(total)) return
		const next = [...presets, total].sort((a, b) => a - b)
		setPresets(next)
		localStorage.setItem(TIMER_STORE, JSON.stringify(next))
	}
	return (
		<Shell dark>
			<div className="timer-config">
				<button className="back-link light-link" onClick={() => navigate("/dashboard")}>
					<ArrowLeft size={18} /> Volver a la mesa
				</button>
				<div className="timer-heading">
					<span className="eyebrow">TEMPORIZADOR</span>
					<h1>El tiempo también juega.</h1>
				</div>
				<div className="wheels">
					<Wheel label="horas" value={hours} max={23} onChange={setHours} />
					<Wheel label="minutos" value={minutes} max={59} onChange={setMinutes} />
					<Wheel label="segundos" value={seconds} max={59} onChange={setSeconds} />
				</div>
				<div className="timer-actions">
					<button
						className="round-button cancel-round"
						onClick={() => navigate("/dashboard")}
					>
						<X size={20} />
					</button>
					<button
						className="round-button start-round"
						disabled={!total}
						onClick={() => navigate(`/timer/run?total=${total}`)}
					>
						<Play size={20} fill="currentColor" />
					</button>
				</div>
				<div className="presets">
					<div className="preset-heading">
						<span>Guardados</span>
						<button onClick={addPreset}>
							<Plus size={16} /> Guardar duración
						</button>
					</div>
					{presets.length ? (
						presets.map(preset => (
							<button
								className="preset-row"
								key={preset}
								onClick={() => navigate(`/timer/run?total=${preset}`)}
							>
								<span>{formatTime(preset)}</span>
								<span className="play-pill">
									<Play size={13} fill="currentColor" />
								</span>
							</button>
						))
					) : (
						<p className="empty-presets">Tus duraciones guardadas aparecerán aquí.</p>
					)}
				</div>
			</div>
		</Shell>
	)
}
function Wheel({
	label,
	value,
	max,
	onChange,
}: {
	label: string
	value: number
	max: number
	onChange: (value: number) => void
}) {
	const dragStart = useRef<number | null>(null)
	const step = (direction: -1 | 1) => {
		const next = value + direction
		onChange(next < 0 ? max : next > max ? 0 : next)
	}
	const visibleValues = [-2, -1, 0, 1, 2].map(offset => {
		const candidate = value + offset
		return candidate < 0
			? candidate + max + 1
			: candidate > max
				? candidate - max - 1
				: candidate
	})
	const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		dragStart.current = event.clientY
		event.currentTarget.setPointerCapture(event.pointerId)
	}
	const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		if (dragStart.current === null) return
		const distance = event.clientY - dragStart.current
		if (Math.abs(distance) < 24) return
		step(distance > 0 ? -1 : 1)
		dragStart.current = event.clientY
	}
	const stopDragging = () => {
		dragStart.current = null
	}
	return (
		<div className="wheel">
			<span>{label}</span>
			<div
				className="wheel-select"
				role="spinbutton"
				aria-label={`Seleccionar ${label}`}
				aria-valuemin={0}
				aria-valuemax={max}
				aria-valuenow={value}
				tabIndex={0}
				onKeyDown={event => {
					if (event.key === "ArrowUp") step(1)
					if (event.key === "ArrowDown") step(-1)
				}}
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={stopDragging}
				onPointerCancel={stopDragging}
			>
				<div className="wheel-values">
					{visibleValues.map((item, index) => (
						<button
							type="button"
							className={`wheel-value ${index === 2 ? "is-selected" : ""}`}
							key={`${item}-${index}`}
							onClick={() => index !== 2 && onChange(item)}
							aria-label={`${label} ${item}`}
						>
							{String(item).padStart(2, "0")}
						</button>
					))}
				</div>
			</div>
		</div>
	)
}
function TimerRunPage() {
	const navigate = useNavigate()
	const total = Number(new URLSearchParams(useLocation().search).get("total")) || 60
	const [left, setLeft] = useState(total)
	useEffect(() => {
		const interval = window.setInterval(() => setLeft(value => Math.max(0, value - 1)), 1000)
		return () => window.clearInterval(interval)
	}, [])
	useEffect(() => {
		if (left !== 0) return
		const redirect = window.setTimeout(() => navigate("/results"), 1800)
		return () => window.clearTimeout(redirect)
	}, [left, navigate])
	const ratio = left / total
	const urgent = ratio <= 0.1
	const warning = ratio <= 0.2 && !urgent
	const done = left === 0
	return (
		<Shell dark>
			<div
				className={`timer-run ${urgent ? "timer-urgent" : warning ? "timer-warning" : ""} ${done ? "timer-done" : ""}`}
			>
				{done ? (
					<div className="done-message">
						<span>TIEMPO</span>
						<strong>AGOTADO</strong>
						<button className="button light-button" onClick={() => navigate("/timer")}>
							Configurar otro
						</button>
					</div>
				) : (
					<>
						<button
							className="back-link light-link run-back"
							onClick={() => navigate("/timer")}
						>
							<ArrowLeft size={18} /> Salir
						</button>
						<div
							className="run-ring"
							style={
								{
									"--progress": `${ratio * 100}%`,
									"--ring-color": urgent
										? "#dc3545"
										: warning
											? "#ffc107"
											: "#198754",
									"--ring-bg": urgent
										? "#8d2925"
										: warning
											? "#8a6d16"
											: "#145c3d",
								} as React.CSSProperties
							}
						>
							<span>{formatTime(left)}</span>
						</div>
						<p className="run-caption">Tiempo restante</p>
					</>
				)}
			</div>
		</Shell>
	)
}
