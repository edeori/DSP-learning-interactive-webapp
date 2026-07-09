export function TakeawayBox({ text }: { text: string }) {
  return (
    <div className="takeaway-box">
      <div className="panel__title">Pluginfejlesztői takeaway</div>
      <p>{text}</p>
    </div>
  )
}
