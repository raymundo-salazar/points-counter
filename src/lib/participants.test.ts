import { describe, expect, it } from "vitest"
import { formatTime, getInitials, sortParticipants } from "./participants"

describe("participant helpers", () => {
	it("creates initials from the first two name parts", () => {
		expect(getInitials("Ana María García")).toBe("AM")
		expect(getInitials("  Luis ")).toBe("L")
	})

	it("orders the scoreboard from highest to lowest", () => {
		const result = sortParticipants([
			{ id: "a", name: "Ana", color: "red", points: 5 },
			{ id: "b", name: "Luis", color: "blue", points: 12 },
		])
		expect(result.map(person => person.name)).toEqual(["Luis", "Ana"])
	})

	it("formats timer durations", () => {
		expect(formatTime(3661)).toBe("01:01:01")
	})
})
