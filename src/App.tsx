import { useEffect, useRef, useState } from "react"
import cytoscape from "cytoscape"
import { initializePhysics } from "./physicsEngine"
import { elements } from "./characters"
import { getRelationship } from "./relationships"
import { CharacterEditor } from "./CharacterEditor"

interface CharacterData {
  id: string
  label: string
  groups?: string[]
  [key: string]: any
}

export default function App() {
  const graphRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<any>(null)
  const [selectedNode, setSelectedNode] = useState<CharacterData | null>(null)
  const [selectedEdge, setSelectedEdge] = useState<any>(null)
  const [relatedCharacters, setRelatedCharacters] = useState<any[]>([])
  const [addRelationshipMode, setAddRelationshipMode] = useState(false)
  const [selectedRelationType, setSelectedRelationType] = useState("COWORKER")
  
  // Use refs to track current state in event handlers
  const stateRef = useRef({
    selectedNode,
    selectedEdge,
    addRelationshipMode,
    selectedRelationType,
  })

  // Update refs when state changes
  useEffect(() => {
    stateRef.current = {
      selectedNode,
      selectedEdge,
      addRelationshipMode,
      selectedRelationType,
    }
  }, [selectedNode, selectedEdge, addRelationshipMode, selectedRelationType])

  useEffect(() => {
    if (!graphRef.current) return

    const cy = cytoscape({
      container: graphRef.current,

      elements: elements,

      style: [
        {
          selector: "node",
          style: {
            label: "data(label)",
            "background-color": "#3b82f6",
            color: "#fff",
            width: 85,
            height: 85,
            "font-size": 15,
            "font-weight": "bold",
            "text-valign": "center",
            "text-halign": "center",
            "text-wrap": "wrap",
          },
        },
        {
          selector: "node:selected",
          style: {
            "background-color": "#fbbf24",
            "border-width": 3,
            "border-color": "#f59e0b",
          },
        },
        {
          selector: "edge",
          style: {
            width: "mapData(weight, 0.5, 1.0, 0.5, 5)",
            "line-color": "data(color)",
            "curve-style": "bezier",
            opacity: 1,
          },
        },
      ],
    })

    cyRef.current = cy

    // Apply relationship colors to edges
    cy.edges().forEach((edge: any) => {
      const relationType = edge.data("relationType") || "NEUTRAL"
      const relationship = getRelationship(relationType)
      edge.data("color", relationship.color)
      edge.data("weight", relationship.weight)
      edge.data("negative", relationship.negative)
    })

    // Handle node selection
    cy.on("tap", "node", (evt: any) => {
      const node = evt.target
      const data = node.data()
      const state = stateRef.current
      
      if (state.addRelationshipMode) {
        // Add relationship mode - create new edge
        if (data.id !== state.selectedNode?.id && state.selectedNode) {
          const newEdgeId = `e${Date.now()}`
          const newEdge = {
            data: {
              id: newEdgeId,
              source: state.selectedNode.id,
              target: data.id,
              relationType: state.selectedRelationType,
            },
          }
          
          // Add edge to cytoscape
          cy.add(newEdge)
          
          // Apply styling
          const relationship = getRelationship(state.selectedRelationType)
          const edge = cy.$(`#${newEdgeId}`)
          edge.data("color", relationship.color)
          edge.data("weight", relationship.weight)
          edge.data("negative", relationship.negative)
          
          setAddRelationshipMode(false)
          updateRelatedCharacters(state.selectedNode.id, cy)
        }
      } else {
        // Normal selection mode
        setSelectedEdge(null)
        setSelectedNode(data)
        updateRelatedCharacters(data.id, cy)
      }
    })

    cy.on("tap", "edge", (evt: any) => {
      const edge = evt.target
      const data = edge.data()
      const relationType = data.relationType || "NEUTRAL"
      const relationship = getRelationship(relationType)
      
      setSelectedNode(null)
      setSelectedEdge({
        id: data.id,
        source: data.source,
        target: data.target,
        relationType: data.relationType,
        color: data.color,
        weight: data.weight,
        negative: data.negative !== undefined ? data.negative : relationship.negative,
      })
    })

    cy.on("tap", (evt: any) => {
      if (evt.target === cy) {
        setAddRelationshipMode(false)
        setSelectedNode(null)
        setSelectedEdge(null)
      }
    })

    // Initialize physics simulation
    initializePhysics(cy)

    cy.nodes().grabify()

    return () => {
      cy.destroy()
    }
  }, [])

  const updateRelatedCharacters = (nodeId: string, cy: any) => {
    const node = cy.$(`#${nodeId}`)
    const connectedEdges = node.connectedEdges()
    
    const related = connectedEdges.map((edge: any) => {
      const source = edge.source()
      const target = edge.target()
      const otherNode = source.id() === nodeId ? target : source
      
      return {
        edgeId: edge.id(),
        characterId: otherNode.id(),
        characterLabel: otherNode.data("label"),
        relationType: edge.data("relationType"),
      }
    })
    
    setRelatedCharacters(related)
  }

  const handleRemoveRelationship = (edgeId: string, nodeId: string) => {
    if (!cyRef.current) return
    const edge = cyRef.current.$(`#${edgeId}`)
    edge.remove()
    updateRelatedCharacters(nodeId, cyRef.current)
  }

  const handleRemoveRelationshipFromEditor = (edgeId: string) => {
    if (!selectedNode) return
    handleRemoveRelationship(edgeId, selectedNode.id)
  }

  const handleChangeRelationshipType = (edgeId: string, newType: string) => {
    if (!cyRef.current || !selectedNode) return
    const edge = cyRef.current.$(`#${edgeId}`)
    edge.data("relationType", newType)
    
    // Update edge styling based on new relationship type
    const relationship = getRelationship(newType)
    edge.data("color", relationship.color)
    edge.data("weight", relationship.weight)
    
    // Update related characters list
    updateRelatedCharacters(selectedNode.id, cyRef.current)
  }

  const handleLabelChange = (value: string) => {
    if (!selectedNode || !cyRef.current) return
    const node = cyRef.current.$(`#${selectedNode.id}`)
    node.data("label", value)
    setSelectedNode({ ...selectedNode, label: value })
  }

  const handleDescriptionChange = (value: string) => {
    if (!selectedNode || !cyRef.current) return
    const node = cyRef.current.$(`#${selectedNode.id}`)
    node.data("description", value)
    setSelectedNode({ ...selectedNode, description: value })
  }

  const handleChangeEdgeColor = (edgeId: string, color: string) => {
    if (!cyRef.current) return
    const edge = cyRef.current.$(`#${edgeId}`)
    edge.data("color", color)
    setSelectedEdge((prev: any) => (prev ? { ...prev, color } : null))
  }

  const handleChangeEdgeWeight = (edgeId: string, weight: number) => {
    if (!cyRef.current) return
    const edge = cyRef.current.$(`#${edgeId}`)
    edge.data("weight", weight)
    setSelectedEdge((prev: any) => (prev ? { ...prev, weight } : null))
  }

  return (
    <div className="grid h-screen grid-cols-[260px_1fr_320px] bg-slate-950 text-white">
      <aside className="border-r border-slate-800 p-4">
        <h2 className="mb-4 text-lg font-bold">World Explorer</h2>
      </aside>

      <main className="relative">
        <div ref={graphRef} className="h-full w-full" />
      </main>

      <aside className="border-l border-slate-800 p-4 overflow-y-auto">
        <CharacterEditor
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          relatedCharacters={relatedCharacters}
          addRelationshipMode={addRelationshipMode}
          selectedRelationType={selectedRelationType}
          onSetAddRelationshipMode={setAddRelationshipMode}
          onSetRelationType={setSelectedRelationType}
          onLabelChange={handleLabelChange}
          onDescriptionChange={handleDescriptionChange}
          onRemoveRelationship={handleRemoveRelationshipFromEditor}
          onChangeRelationshipType={handleChangeRelationshipType}
          onChangeEdgeColor={handleChangeEdgeColor}
          onChangeEdgeWeight={handleChangeEdgeWeight}
        />
      </aside>
    </div>
  )
}