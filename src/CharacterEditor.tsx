import { RELATIONSHIPS } from "./relationships"

interface CharacterData {
    id: string
    label: string
    description?: string
    groups?: string[]
    [key: string]: any
}

interface RelatedCharacter {
    edgeId: string
    characterId: string
    characterLabel: string
    relationType: string
}

interface EdgeData {
    id: string
    source: string
    target: string
    relationType: string
    color: string
    weight: number
}

interface CharacterEditorProps {
    selectedNode: CharacterData | null
    selectedEdge: EdgeData | null
    relatedCharacters: RelatedCharacter[]
    addRelationshipMode: boolean
    selectedRelationType: string
    onSetAddRelationshipMode: (mode: boolean) => void
    onSetRelationType: (type: string) => void
    onLabelChange: (value: string) => void
    onDescriptionChange: (value: string) => void
    onRemoveRelationship: (edgeId: string) => void
    onChangeRelationshipType: (edgeId: string, newType: string) => void
    onChangeEdgeColor: (edgeId: string, color: string) => void
    onChangeEdgeWeight: (edgeId: string, weight: number) => void
}

export function CharacterEditor({
    selectedNode,
    selectedEdge,
    relatedCharacters,
    addRelationshipMode,
    selectedRelationType,
    onSetAddRelationshipMode,
    onSetRelationType,
    onLabelChange,
    onDescriptionChange,
    onRemoveRelationship,
    onChangeRelationshipType,
    onChangeEdgeColor,
    onChangeEdgeWeight,
}: CharacterEditorProps) {
    // Show edge editor if edge is selected
    if (selectedEdge) {
        return (
            <div className="space-y-4 text-sm">

                {/* HEADER */}
                <div className="rounded-lg bg-slate-900/60 border border-slate-800 p-3">
                    <div className="text-lg font-bold text-white">
                        Relationship
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                        {selectedEdge.relationType}
                    </div>
                </div>

                {/* CONNECTION */}
                <div className="rounded-lg bg-slate-900/40 border border-slate-800 p-3 space-y-2">
                    <div className="text-xs uppercase text-slate-500 tracking-wider">
                        Connection
                    </div>
                    <div className="text-sm text-slate-300">
                        {selectedEdge.source} ↔ {selectedEdge.target}
                    </div>
                </div>

                {/* PROPERTIES */}
                <div className="rounded-lg bg-slate-900/40 border border-slate-800 p-3 space-y-3">
                    <div className="text-xs uppercase text-slate-500 tracking-wider">
                        Properties
                    </div>

                    {/* Color */}
                    <div className="space-y-1">
                        <label className="text-xs text-slate-400">Color</label>
                        <div className="flex gap-2 items-center">
                            <input
                                type="color"
                                value={selectedEdge.color}
                                onChange={(e) => onChangeEdgeColor(selectedEdge.id, e.target.value)}
                                className="w-12 h-8 rounded cursor-pointer"
                            />
                            <input
                                type="text"
                                value={selectedEdge.color}
                                onChange={(e) => onChangeEdgeColor(selectedEdge.id, e.target.value)}
                                className="flex-1 bg-slate-800 text-white rounded px-2 py-1 text-xs"
                            />
                        </div>
                    </div>

                    {/* Weight/Strength */}
                    <div className="space-y-1">
                        <label className="text-xs text-slate-400">Strength</label>
                        <div className="flex gap-2 items-center">
                            <input
                                type="range"
                                min="0.1"
                                max="10"
                                step="0.1"
                                value={selectedEdge.weight}
                                onChange={(e) => onChangeEdgeWeight(selectedEdge.id, parseFloat(e.target.value))}
                                className="flex-1"
                            />
                            <input
                                type="number"
                                min="0.1"
                                max="10"
                                step="0.1"
                                value={selectedEdge.weight}
                                onChange={(e) => onChangeEdgeWeight(selectedEdge.id, parseFloat(e.target.value))}
                                className="w-16 bg-slate-800 text-white rounded px-2 py-1 text-xs"
                            />
                        </div>
                    </div>
                </div>

                {/* RAW */}
                <details className="text-xs text-slate-500">
                    <summary className="cursor-pointer hover:text-slate-300">
                        Raw Data
                    </summary>
                    <pre className="mt-2 p-2 bg-slate-950 rounded overflow-auto max-h-64 text-[10px]">
                        {JSON.stringify(selectedEdge, null, 2)}
                    </pre>
                </details>

            </div>
        )
    }

    if (!selectedNode) {
        return (
            <div className="text-slate-500 text-sm">
                Click a character to edit
            </div>
        )
    }

    return (
        <div className="space-y-4 text-sm">

            {/* HEADER */}
            <div className="rounded-lg bg-slate-900/60 border border-slate-800 p-3">
                <div className="text-lg font-bold text-white">
                    {selectedNode.label}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                    {selectedNode.groups?.join(" • ") || "Unassigned"}
                </div>
            </div>

            {/* IDENTITY */}
            <div className="rounded-lg bg-slate-900/40 border border-slate-800 p-3 space-y-3">
                <div className="text-xs uppercase text-slate-500 tracking-wider">
                    Identity
                </div>

                <input
                    value={selectedNode.label}
                    onChange={(e) => onLabelChange(e.target.value)}
                    className="w-full bg-slate-800 text-white rounded px-2 py-1"
                />

                <textarea
                    value={selectedNode.description || ""}
                    onChange={(e) => onDescriptionChange(e.target.value)}
                    className="w-full bg-slate-800 text-white rounded px-2 py-1 h-20 resize-none"
                    placeholder="Character description..."
                />
            </div>

            {/* RELATIONSHIPS */}
            <div className="rounded-lg bg-slate-900/40 border border-slate-800 p-3 space-y-3">

                <div className="text-xs uppercase text-slate-500 tracking-wider">
                    Relationships
                </div>

                {/* Add relationship mode */}
                {addRelationshipMode ? (
                    <div className="space-y-2 p-2 rounded bg-slate-800 border border-slate-700">

                        <select
                            value={selectedRelationType}
                            onChange={(e) => onSetRelationType(e.target.value)}
                            className="w-full bg-slate-700 text-white rounded px-2 py-1 text-xs"
                        >
                            {Object.keys(RELATIONSHIPS).map((type) => (
                                <option key={type} value={type}>
                                    {RELATIONSHIPS[type as keyof typeof RELATIONSHIPS].label}
                                </option>
                            ))}
                        </select>

                        <div className="text-xs text-slate-400">
                            Click another character to connect
                        </div>

                        <button
                            onClick={() => onSetAddRelationshipMode(false)}
                            className="w-full text-xs py-1 bg-slate-700 rounded"
                        >
                            Cancel
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => onSetAddRelationshipMode(true)}
                        className="w-full text-xs py-1 bg-green-900 rounded"
                    >
                        + Add Relationship
                    </button>
                )}

                {/* Relationship list */}
                <div className="space-y-2">
                    {relatedCharacters.length === 0 ? (
                        <div className="text-xs text-slate-500">
                            No relationships yet
                        </div>
                    ) : (
                        relatedCharacters.map((rel) => (
                            <div
                                key={rel.edgeId}
                                className="bg-slate-800/50 border border-slate-700 rounded p-2 space-y-2"
                            >

                                {/* identity (single line, no duplication) */}
                                <div className="text-white font-medium">
                                    {rel.characterLabel}
                                </div>

                                {/* editable type */}
                                <select
                                    value={rel.relationType}
                                    onChange={(e) =>
                                        onChangeRelationshipType(rel.edgeId, e.target.value)
                                    }
                                    className="w-full bg-slate-700 text-xs rounded px-2 py-1"
                                >
                                    {Object.keys(RELATIONSHIPS).map((type) => (
                                        <option key={type} value={type}>
                                            {RELATIONSHIPS[type as keyof typeof RELATIONSHIPS].label}
                                        </option>
                                    ))}
                                </select>

                                {/* delete */}
                                <button
                                    onClick={() => onRemoveRelationship(rel.edgeId)}
                                    className="text-xs px-2 py-1 bg-red-900 rounded w-full"
                                >
                                    Remove
                                </button>

                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* GROUPS */}
            {selectedNode.groups && (
                <div className="rounded-lg bg-slate-900/40 border border-slate-800 p-3">
                    <div className="text-xs uppercase text-slate-500 mb-2">
                        Groups
                    </div>

                    <div className="flex flex-wrap gap-1">
                        {selectedNode.groups.map((g: string) => (
                            <span
                                key={g}
                                className="px-2 py-1 text-xs rounded bg-blue-900 text-blue-100"
                            >
                                {g}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* RAW */}
            <details className="text-xs text-slate-500">
                <summary className="cursor-pointer hover:text-slate-300">
                    Raw Data
                </summary>
                <pre className="mt-2 p-2 bg-slate-950 rounded overflow-auto max-h-64 text-[10px]">
                    {JSON.stringify(selectedNode, null, 2)}
                </pre>
            </details>

        </div>
    )
}