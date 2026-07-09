export function FormulaBox({ formula, visible }: { formula?: string; visible: boolean }) {
  if (!formula || !visible) return null

  return (
    <div className="formula-box">
      <div className="panel__title">Képlet</div>
      <code>{formula}</code>
    </div>
  )
}
