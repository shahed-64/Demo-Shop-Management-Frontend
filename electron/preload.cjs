
const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  isDesktop: true,

  localApiBaseURL: 'http://127.0.0.1:18765/api',
})
