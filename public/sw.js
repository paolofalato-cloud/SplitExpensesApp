// Listener per le notifiche Push in arrivo
self.addEventListener('push', (event) => {
  let payload = {}

  if (event.data) {
    try {
      payload = event.data.json()
    } catch {
      payload = {
        title: 'SplitExpenses 💸',
        body: event.data.text() || 'Nuova attività nel gruppo.',
      }
    }
  }

  const title = payload.title || 'SplitExpenses 💸'
  const icon = payload.icon || '/icon-192.png'

  const options = {
    body: payload.body || 'Nuova spesa o aggiornamento nel tuo gruppo.',
    icon,
    badge: payload.badge || icon,
    data: { url: payload.url || '/' },
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

// Listener per il click sulla notifica (apre l'app)
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const rawData = event.notification.data
  const targetPath = typeof rawData === 'string' ? rawData : rawData?.url || '/'
  const targetUrl = new URL(targetPath, self.location.origin).href

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.startsWith(self.location.origin) && 'focus' in client) {
            return client.focus()
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl)
        }
        return undefined
      })
  )
})