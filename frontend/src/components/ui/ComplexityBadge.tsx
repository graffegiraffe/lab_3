interface ComplexityBadgeProps {
  score: number
}

export default function ComplexityBadge({ score }: ComplexityBadgeProps) {
  let cls = ''
  let label = ''

  if (score < 25) {
    cls = 'complexity-low'
    label = 'Simple'
  } else if (score < 50) {
    cls = 'complexity-medium'
    label = 'Moderate'
  } else if (score < 75) {
    cls = 'complexity-high'
    label = 'Complex'
  } else {
    cls = 'complexity-very-high'
    label = 'Very Complex'
  }

  return (
    <span className={`badge ${cls}`} title={`Complexity score: ${score.toFixed(1)}`}>
      {label} ({score.toFixed(1)})
    </span>
  )
}
