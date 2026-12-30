import { describe, expect, it } from "vitest"
import { metersBetween, ringAround } from "@/features/nearby/distance"

const church = { latitude: 3.4516, longitude: -76.532 }

describe("distances on the map", () => {
  it("measures in meters, the same in both directions", () => {
    const north = { ...church, latitude: church.latitude + 0.0045 }
    const east = { ...church, longitude: church.longitude + 0.0045 }
    expect(metersBetween(church, church)).toBe(0)
    expect(metersBetween(church, north)).toBeCloseTo(500.4, 0)
    expect(metersBetween(east, church)).toBeCloseTo(499.5, 0)
  })

  it.each([100, 5000])("draws every edge at %i meters", (meters) => {
    const ring = ringAround(church, meters)
    expect(ring[0]).toEqual(ring.at(-1))
    for (const [longitude, latitude] of ring)
      expect(
        Math.abs(metersBetween(church, { latitude, longitude }) / meters - 1)
      ).toBeLessThan(0.001)
  })
})
