export interface Dataset {
  id: string
  name: string
}

export interface RoleName {
  user: string
  assistant: string
}

export interface Option {
  value: string
  name: string
}

export interface ContextBlockType {
  show?: boolean
  selectable?: boolean
  datasets: Dataset[]
  onAddContext?: () => void
  onInsert?: () => void
  onDelete?: () => void
}

export interface QueryBlockType {
  show?: boolean
  selectable?: boolean
  onInsert?: () => void
  onDelete?: () => void
}

export interface HistoryBlockType {
  show?: boolean
  selectable?: boolean
  history?: RoleName
  onInsert?: () => void
  onDelete?: () => void
  onEditRole?: (roleName: RoleName) => void
}

export interface VariableBlockType {
  value: string[]
}

export interface ExternalToolBlockType {
  show?: boolean
  selectable?: boolean
  tools: Option[]
  onInsert?: () => void
  onDelete?: () => void
}

export interface MenuTextMatch {
  leadOffset: number
  matchingString: string
  replaceableString: string
}
