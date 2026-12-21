import { useEffect, useState } from 'react'

type HealthState = { status: 'loading' } | { status: 'ok' } | { status: 'error'; message: string }

async function fetchHealth(signal: AbortSignal): Promise<HealthState> {
  try {
    const res = await fetch('/api/health', { signal })
    if (!res.ok) return { status: 'error', message: `Máy chủ trả về mã ${res.status}` }
    const body: unknown = await res.json()
    const isOk = typeof body === 'object' && body !== null && 'ok' in body && body.ok === true
    return isOk ? { status: 'ok' } : { status: 'error', message: 'Phản hồi không hợp lệ' }
  } catch {
    return { status: 'error', message: 'Không kết nối được tới máy chủ' }
  }
}

function describeHealth(health: HealthState): string {
  if (health.status === 'loading') return 'Đang kiểm tra máy chủ…'
  if (health.status === 'ok') return 'Máy chủ hoạt động (ok)'
  return health.message
}

export function App() {
  const [health, setHealth] = useState<HealthState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchHealth(controller.signal).then((result) => {
      if (!controller.signal.aborted) setHealth(result)
    })
    return () => controller.abort()
  }, [])

  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-3xl font-bold">Đề Vừa Sức</h1>
      <p className="mt-4" role="status">
        {describeHealth(health)}
      </p>
    </main>
  )
}
