function rand(i, j) {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453
  return s - Math.floor(s)
}

export default function MapBackground({ width = 400, height = 600 }) {
  const block = 46
  const gap = 10
  const blocks = []
  for (let i = 0; i * (block + gap) < width; i++) {
    for (let j = 0; j * (block + gap) < height; j++) {
      const r = rand(i, j)
      const fill = r > 0.86 ? '#C9DDB0' : r > 0.7 ? '#E2DCBF' : '#F7F1E3'
      blocks.push(
        <rect key={`${i}-${j}`} x={i * (block + gap) + gap / 2} y={j * (block + gap) + gap / 2}
          width={block} height={block} rx="5" fill={fill} />,
      )
    }
  }
  const river = `M ${width * 1.05} ${height * 0.38}
    C ${width * 0.7} ${height * 0.45}, ${width * 0.95} ${height * 0.62}, ${width * 0.72} ${height * 0.7}
    S ${width * 0.4} ${height * 0.82}, ${width * 0.5} ${height * 1.05}`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect width={width} height={height} fill="#E6DECA" />
      {blocks}
      <rect x={width * 0.08} y={height * 0.52} width={width * 0.26} height={height * 0.16} rx="14" fill="#BFD9A2" />
      <rect x={width * 0.36} y={height * 0.04} width={width * 0.26} height={height * 0.13} rx="14" fill="#BFD9A2" />
      <path d={`M ${width * 0.2} ${height} L ${width * 0.2} 0`} stroke="#FFFFFF" strokeWidth="9" opacity=".8" />
      <path d={`M 0 ${height * 0.44} Q ${width * 0.5} ${height * 0.4} ${width} ${height * 0.47}`} stroke="#FFFFFF" strokeWidth="9" fill="none" opacity=".8" />
      <path d={river} stroke="#A9C9D6" strokeWidth="22" fill="none" strokeLinecap="round" />
      <path d={river} stroke="#C4DCE5" strokeWidth="12" fill="none" strokeLinecap="round" />
    </svg>
  )
}
