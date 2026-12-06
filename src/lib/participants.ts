export type Participant = { id: string; name: string; color: string; points: number }

export const participantColors = [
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

export function getInitials(name: string) {
	return name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map(word => word[0])
		.join("")
		.toUpperCase()
}

export function sortParticipants(participants: Participant[]) {
	return [...participants].sort((left, right) => right.points - left.points)
}

export function formatTime(totalSeconds: number) {
	const hours = Math.floor(totalSeconds / 3600)
	const minutes = Math.floor((totalSeconds % 3600) / 60)
	const seconds = totalSeconds % 60
	return [hours, minutes, seconds].map(value => String(value).padStart(2, "0")).join(":")
}
