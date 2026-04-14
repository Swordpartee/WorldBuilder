import { RELATIONSHIPS } from "./relationships"

export const PHYSICS_CONFIG = {
  SPRING: 0.025,
  DAMPING: 0.85,
  REST_LENGTH: 90,
  REPULSION: 12000,
  NEGATIVE_REPULSION: 1000,
  NEGATIVE_MIN_DISTANCE: 80,
  INIT_RADIUS: 200,
  CENTER_X: 400,
  CENTER_Y: 300,
}

export function initializePhysics(cy: any) {
  const velocity: Record<string, { x: number; y: number }> = {}
  const nodes = cy.nodes()
  let frameCount = 0

  // Initialize positions in a circle
  nodes.forEach((n: any, i: number) => {
    const angle = (i / nodes.length) * Math.PI * 2
    const radius = PHYSICS_CONFIG.INIT_RADIUS

    n.position({
      x: PHYSICS_CONFIG.CENTER_X + Math.cos(angle) * radius,
      y: PHYSICS_CONFIG.CENTER_Y + Math.sin(angle) * radius,
    })

    velocity[n.id()] = { x: 0, y: 0 }
  })

  function step() {
    // Damp velocities
    nodes.forEach((n: any) => {
      const v = velocity[n.id()]
      v.x *= PHYSICS_CONFIG.DAMPING
      v.y *= PHYSICS_CONFIG.DAMPING
    })

    // Spring forces (edges only = stable + meaningful)
    // Re-query edges each frame to reflect any additions/removals
    const edges = cy.edges()
    edges.forEach((e: any) => {
      const s = e.source()
      const t = e.target()

      const sx = s.position("x")
      const sy = s.position("y")
      const tx = t.position("x")
      const ty = t.position("y")

      const dx = tx - sx
      const dy = ty - sy

      const dist = Math.sqrt(dx * dx + dy * dy) || 1
      
      // Use edge weight to scale spring force strength
      const weight = e.data("weight") || 0.5
      let isNegative = e.data("negative")
      
      // If negative not explicitly set, check relationship type
      if (isNegative === undefined) {
        const relationType = e.data("relationType") || ""
        const relationship = RELATIONSHIPS[relationType as keyof typeof RELATIONSHIPS]
        isNegative = relationship?.negative || false
      }
      
      // Negative relationships don't have spring forces - only repulsion
      if (isNegative) return
      
      const force = (dist - PHYSICS_CONFIG.REST_LENGTH) * PHYSICS_CONFIG.SPRING * weight

      const fx = (dx / dist) * force
      const fy = (dy / dist) * force

      velocity[s.id()].x += fx
      velocity[s.id()].y += fy
      velocity[t.id()].x -= fx
      velocity[t.id()].y -= fy
    })

    // Gradually ramp up repulsion over first 60 frames to prevent violent initial spreading
    const repulsionMultiplier = Math.min(1, frameCount / 60)
    const scaledRepulsion = PHYSICS_CONFIG.REPULSION * repulsionMultiplier

    // Repulsion forces
    const nodeList = nodes.toArray()

    for (let i = 0; i < nodeList.length; i++) {
      for (let j = i + 1; j < nodeList.length; j++) {
        const a = nodeList[i]
        const b = nodeList[j]

        const dx = b.position("x") - a.position("x")
        const dy = b.position("y") - a.position("y")

        const distSq = dx * dx + dy * dy + 0.01
        const dist = Math.sqrt(distSq)

        const force = scaledRepulsion / distSq

        const fx = (dx / dist) * force
        const fy = (dy / dist) * force

        velocity[a.id()].x -= fx
        velocity[a.id()].y -= fy

        velocity[b.id()].x += fx
        velocity[b.id()].y += fy
      }
    }

    // Repulsion for negative relationships - scaled by weight
    edges.forEach((e: any) => {
      const weight = e.data("weight") || 0.5
      let isNegative = e.data("negative")
      
      // If negative not explicitly set, check relationship type
      if (isNegative === undefined) {
        const relationType = e.data("relationType") || ""
        const relationship = RELATIONSHIPS[relationType as keyof typeof RELATIONSHIPS]
        isNegative = relationship?.negative || false
      }
      
      if (!isNegative) return
      
      const s = e.source()
      const t = e.target()
      
      const sx = s.position("x")
      const sy = s.position("y")
      const tx = t.position("x")
      const ty = t.position("y")
      
      const dx = tx - sx
      const dy = ty - sy
      const dist = Math.sqrt(dx * dx + dy * dy) || 1
      
      // Target distance scales with weight - higher weight = farther apart
      const targetDistance = PHYSICS_CONFIG.NEGATIVE_MIN_DISTANCE + weight * 100
      
      if (dist < targetDistance) {
        const force = (targetDistance - dist) / targetDistance * PHYSICS_CONFIG.NEGATIVE_REPULSION * repulsionMultiplier

        const fx = (dx / dist) * force
        const fy = (dy / dist) * force

        velocity[s.id()].x -= fx
        velocity[s.id()].y -= fy
        velocity[t.id()].x += fx
        velocity[t.id()].y += fy
      }
    })

    // Apply motion
    nodes.forEach((n: any) => {
      if (n.grabbed()) return

      const v = velocity[n.id()]
      const p = n.position()

      n.position({
        x: p.x + v.x,
        y: p.y + v.y,
      })
    })

    frameCount++
    requestAnimationFrame(step)
  }

  step()

  // Handle interaction
  cy.on("grab", "node", (evt: any) => {
    const n = evt.target
    velocity[n.id()] = { x: 0, y: 0 }
  })

  cy.on("free", "node", (evt: any) => {
    const n = evt.target
    // Reset velocity on release for smooth physics continuation
    velocity[n.id()] = { x: 0, y: 0 }
  })
}
