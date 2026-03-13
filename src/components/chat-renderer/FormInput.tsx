import { memo } from 'react'

export type InputType = 'text-input' | 'paragraph' | 'number' | 'select'

export interface FormVariable {
  key: string
  label: string
  type: InputType
  required?: boolean
  max_length?: number
  options?: string[]
  default?: string
}

interface FormInputProps {
  variables: FormVariable[]
  values: Record<string, string>
  onChange: (key: string, value: string) => void
}

export const FormInput = memo(function FormInput({ variables, values, onChange }: FormInputProps) {
  return (
    <div className="space-y-4">
      {variables.map((variable) => (
        <div key={variable.key}>
          <label className="block text-sm text-gray-400 mb-1.5">
            {variable.label}
            {variable.required && <span className="text-red-400 ml-1">*</span>}
            {!variable.required && (
              <span className="text-gray-600 ml-1 text-xs">(optional)</span>
            )}
          </label>

          {variable.type === 'text-input' && (
            <input
              type="text"
              value={values[variable.key] || ''}
              onChange={(e) => onChange(variable.key, e.target.value)}
              maxLength={variable.max_length}
              placeholder={`Enter ${variable.label.toLowerCase()}`}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          )}

          {variable.type === 'paragraph' && (
            <textarea
              value={values[variable.key] || ''}
              onChange={(e) => onChange(variable.key, e.target.value)}
              maxLength={variable.max_length}
              rows={4}
              placeholder={`Enter ${variable.label.toLowerCase()}`}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none"
            />
          )}

          {variable.type === 'number' && (
            <input
              type="number"
              value={values[variable.key] || ''}
              onChange={(e) => onChange(variable.key, e.target.value)}
              placeholder={`Enter ${variable.label.toLowerCase()}`}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          )}

          {variable.type === 'select' && (
            <select
              value={values[variable.key] || variable.default || ''}
              onChange={(e) => onChange(variable.key, e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
            >
              <option value="">Select {variable.label.toLowerCase()}</option>
              {variable.options?.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}
        </div>
      ))}
    </div>
  )
})
