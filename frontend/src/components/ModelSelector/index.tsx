import { useEffect } from 'react'
import { useSessionStore } from '../../store/useSessionStore'
import { fetchModels } from '../../lib/api'
import { ChevronDown } from 'lucide-react'

const GROUPED_MODELS = {
  Fast: ['gemma3:4b-cloud', 'ministral-3:3b-cloud', 'ministral-3:8b-cloud', 'gemini-3-flash-preview:cloud'],
  Balanced: ['gemma3:12b-cloud', 'gemma3:27b-cloud', 'ministral-3:14b-cloud', 'devstral-small-2:24b-cloud'],
  Powerful: ['mistral-large-3:675b-cloud', 'qwen3.5:397b-cloud', 'deepseek-v3.1:671b-cloud', 'kimi-k2:1t-cloud', 'devstral-2:123b-cloud'],
  Specialist: ['glm-5:cloud', 'cogito-2.1:671b-cloud', 'gpt-oss:120b-cloud', 'deepseek-v3.2:cloud'],
}

export function ModelSelector() {
  const { model, setModel, availableModels, setAvailableModels } = useSessionStore()

  useEffect(() => {
    fetchModels()
      .then(setAvailableModels)
      .catch(() => {/* silently use fallback list */})
  }, [setAvailableModels])

  useEffect(() => {
    if (availableModels.length === 0) return

    const migrationKey = 'ppt-fast-model-migration-v1'
    const hasMigrated = localStorage.getItem(migrationKey) === '1'
    const hasFastCloud = availableModels.some((m) => m.name === 'gemma3:4b-cloud')

    // One-time migration away from old slow local default.
    if (!hasMigrated && model === 'llama3.2:latest' && hasFastCloud) {
      setModel('gemma3:4b-cloud')
      localStorage.setItem(migrationKey, '1')
      return
    }

    if (!availableModels.some((m) => m.name === model)) {
      setModel(availableModels[0].name)
    }
  }, [availableModels, model, setModel])

  return (
    <div style={{ position: 'relative' }}>
      <select
        value={model}
        aria-label="Select AI model"
        onChange={(e) => setModel(e.target.value)}
        style={{
          appearance: 'none',
          background: '#12121A',
          color: '#E2E8F0',
          border: '1px solid #1E1E2E',
          borderRadius: '6px',
          padding: '4px 28px 4px 8px',
          fontSize: '11px',
          cursor: 'pointer',
          outline: 'none',
          fontFamily: 'inherit',
          minWidth: '140px',
          maxWidth: '180px',
        }}
      >
        {availableModels.length > 0
          ? availableModels.map((m) => (
              <option key={m.name} value={m.name}>{m.name}</option>
            ))
          : Object.entries(GROUPED_MODELS).map(([group, models]) => (
              <optgroup key={group} label={group}>
                {models.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </optgroup>
            ))}
      </select>
      <ChevronDown
        size={12}
        style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', color: '#64748B', pointerEvents: 'none' }}
      />
    </div>
  )
}
