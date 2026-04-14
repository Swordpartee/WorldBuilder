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

interface CharacterEditorProps {
  selectedNode: CharacterData | null
  relatedCharacters: RelatedCharacter[]
  addRelationshipMode: boolean
  selectedRelationType: string
  onSetAddRelationshipMode: (mode: boolean) => void
  onSetRelationType: (type: string) => void
  onLabelChange: (value: string) => void
  onDescriptionChange: (value: string) => void
  onRemoveRelationship: (edgeId: string) => void
  onChangeRelationshipType: (edgeId: string, newType: string) => void
}

export function CharacterEditor({
  selectedNode,
  relatedCharacters,
  addRelationshipMode,
  selectedRelationType,
  onSetAddRelationshipMode,
  onSetRelationType,
  onLabelChange,
  onDescriptionChange,
  onRemoveRelationship,
  onChangeRelationshipType,
}: CharacterEditorProps) {
  if (!selectedNode) {
    return (
      <div className="text-slate-500 text-sm">
        Click a character to edit
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-400 mb-2">Character Editor</h3>
        <div className="bg-slate-900 rounded p-3 space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Name</label>
            <input
              type="text"
              value={selectedNode.label}
              onChange={(e) => onLabelChange(e.target.value)}
              className="w-full bg-slate-800 text-white border border-slate-700 rounded px-2 py-1 text-sm hover:border-slate-600 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Description</label>
            <textarea
              value={selectedNode.description || ""}
              onChange={(e) => onDescriptionChange(e.target.value)}
              className="w-full bg-slate-800 text-white border border-slate-700 rounded px-2 py-1 text-sm hover:border-slate-600 focus:border-blue-500 focus:outline-none resize-none h-20"
              placeholder="Add character description..."
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-2">Relationships</label>
            
            {addRelationshipMode ? (
              <div className="bg-slate-800 rounded p-2 mb-2 space-y-2">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Relationship Type</label>
                  <select
                    value={selectedRelationType}
                    onChange={(e) => onSetRelationType(e.target.value)}
                    className="w-full bg-slate-700 text-white border border-slate-600 rounded px-2 py-1 text-xs"
                  >
                    {Object.keys(RELATIONSHIPS).map((type) => (
                      <option key={type} value={type}>
                        {RELATIONSHIPS[type as keyof typeof RELATIONSHIPS].label}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-xs text-slate-400 p-2 bg-slate-700 rounded">
                  Click another character to create relationship...
                </p>
                <button
                  onClick={() => onSetAddRelationshipMode(false)}
                  className="w-full text-xs px-2 py-1 bg-slate-700 hover:bg-slate-600 rounded text-slate-300"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => onSetAddRelationshipMode(true)}
                className="w-full text-xs px-2 py-1 bg-green-900 hover:bg-green-800 rounded text-green-100 mb-2"
              >
                + Add Relationship
              </button>
            )}
            
            {relatedCharacters.length > 0 ? (
              <div className="space-y-1">
                {relatedCharacters.map((rel) => (
                  <div key={rel.edgeId} className="bg-slate-800 p-2 rounded text-xs space-y-1">
                    <div className="font-semibold text-sm">{rel.characterLabel}</div>
                    <div className="flex items-center justify-between gap-1">
                      <select
                        value={rel.relationType}
                        onChange={(e) => onChangeRelationshipType(rel.edgeId, e.target.value)}
                        className="flex-1 bg-slate-700 text-white border border-slate-600 rounded px-1 py-0.5 text-xs dark-select"
                      >
                        {Object.keys(RELATIONSHIPS).map((type) => (
                          <option key={type} value={type}>
                            {RELATIONSHIPS[type as keyof typeof RELATIONSHIPS].label}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => onRemoveRelationship(rel.edgeId)}
                        className="px-2 py-0.5 bg-red-900 hover:bg-red-800 rounded text-red-100 flex-shrink-0"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-slate-500 p-2 bg-slate-800 rounded">
                No relationships yet
              </div>
            )}
          </div>

          {selectedNode.groups && (
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Groups</label>
              <div className="flex flex-wrap gap-1">
                {selectedNode.groups.map((group: string) => (
                  <span key={group} className="px-2 py-1 bg-blue-900 rounded text-xs">
                    {group}
                  </span>
                ))}
              </div>
            </div>
          )}
        <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">ID</label>
            <input
                type="text"
                value={selectedNode.id}
                disabled
                className="w-full bg-slate-800 text-slate-300 border border-slate-700 rounded px-2 py-1 text-sm cursor-not-allowed"
            />
        </div>
                  <details className="pt-2 border-t border-slate-700">
                      <summary className="text-xs font-semibold text-slate-400 cursor-pointer hover:text-slate-300">
                          Raw Data
                      </summary>
                      <pre className="mt-2 text-xs bg-slate-950 p-2 rounded overflow-auto max-h-64">
                          {JSON.stringify(selectedNode, null, 2)}
                      </pre>
                  </details>
        </div>
      </div>
    </div>
  )
}
