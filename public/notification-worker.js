self.addEventListener('push', (event) => {
  if (!event.data) return
  const { title, body, tag } = event.data.json()
  event.waitUntil(self.registration.showNotification(title, { body, tag }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL('dashboard/', self.registration.scope).href
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const dashboard = windows.find((client) => client.url === url)
    if (dashboard) await dashboard.focus()
    else await self.clients.openWindow(url)
  })())
})
