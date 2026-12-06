export type PointLedger = {
	points: number
	pointsAdded: number
	pointsRemoved: number
}

export function applyPointDelta<T extends PointLedger>(participant: T, delta: number): T {
	return {
		...participant,
		points: Math.max(0, participant.points + delta),
		pointsAdded: participant.pointsAdded + Math.max(delta, 0),
		pointsRemoved: participant.pointsRemoved + Math.abs(Math.min(delta, 0)),
	}
}
