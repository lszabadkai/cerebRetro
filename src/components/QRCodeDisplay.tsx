import QRCode from 'qrcode.react'

interface QRCodeDisplayProps {
  value: string
  size?: number
  className?: string
}

export default function QRCodeDisplay({
  value,
  size = 150,
  className = ''
}: QRCodeDisplayProps) {
  return (
    <div className={`inline-block p-4 bg-white rounded-lg border ${className}`}>
      <QRCode
        value={value}
        size={size}
        level="M"
        includeMargin={false}
      />
    </div>
  )
}