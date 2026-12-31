
const {
  app,
  BrowserWindow,
  dialog,
} = require('electron')

const path = require('path')
const fs = require('fs')
const http = require('http')

const {
  spawn,
  execFileSync,
} = require('child_process')

// ======================================
// GLOBAL VARIABLES
// ======================================

let mainWindow = null
let backendProcess = null
let backendStartError = null

const isDev = !app.isPackaged

// Dedicated Electron Laravel Server Port
const backendPort = 18765
const backendUrl = `http://127.0.0.1:${backendPort}`

// Prevent multiple app instances
const gotTheLock = app.requestSingleInstanceLock()

if (!gotTheLock) {
  app.quit()
} else {

  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore()
      }

      mainWindow.show()
      mainWindow.focus()
    }
  })

  // ======================================
  // PHP PATH
  // ======================================

  const phpPath = isDev
    ? path.join(__dirname, 'php', 'php.exe')
    : path.join(process.resourcesPath, 'php', 'php.exe')

  // ======================================
  // BACKEND PATH
  // ======================================

  const backendPath = isDev
    ? path.resolve(__dirname, '../../shop-management-backend')
    : path.join(app.getPath('userData'), 'backend')

  // ======================================
  // DATABASE PATH
  // ======================================

  function getDatabasePath() {
    if (fs.existsSync('D:\\')) {
      return 'D:/BastroKutirData/database.sqlite'
    }

    return path.join(
      app.getPath('userData'),
      'database.sqlite'
    )
  }

  // ======================================
  // PREPARE STORAGE
  // ======================================

  function prepareStorage() {
    const directories = [
      'storage/app/private',
      'storage/app/public',
      'storage/framework/cache/data',
      'storage/framework/sessions',
      'storage/framework/views',
      'storage/logs',
      'bootstrap/cache',
    ]

    directories.forEach(directory => {
      fs.mkdirSync(
        path.join(backendPath, directory),
        { recursive: true }
      )
    })

    const publicStorage = path.join(
      backendPath,
      'public/storage'
    )

    const storageTarget = path.join(
      backendPath,
      'storage/app/public'
    )

    const existingStat = fs.lstatSync(
      publicStorage,
      { throwIfNoEntry: false }
    )

    if (existingStat) {
      if (existingStat.isSymbolicLink()) {
        const existingTarget = fs.readlinkSync(
          publicStorage
        )

        const resolvedTarget = path.resolve(
          path.dirname(publicStorage),
          existingTarget
        )

        if (
          path.resolve(resolvedTarget) ===
          path.resolve(storageTarget)
        ) {
          console.log('Storage link already correct.')
          return
        }

        fs.unlinkSync(publicStorage)

      } else if (existingStat.isDirectory()) {
        const contents = fs.readdirSync(publicStorage)

        if (contents.length === 0) {
          fs.rmdirSync(publicStorage)
        } else {
          console.warn(
            'Existing public/storage directory contains files. Keeping it unchanged.'
          )

          return
        }
      } else {
        fs.unlinkSync(publicStorage)
      }
    }

    fs.symlinkSync(
      storageTarget,
      publicStorage,
      process.platform === 'win32' ? 'junction' : 'dir'
    )

    console.log('Storage link created.')
  }

  // ======================================
  // PREPARE BACKEND
  // ======================================

  function prepareBackend() {
    if (isDev) {
      prepareStorage()
      return
    }

    const packagedBackend = path.join(
      process.resourcesPath,
      'backend'
    )

    const isFirstInstall = !fs.existsSync(backendPath)

    if (isFirstInstall) {
      if (!fs.existsSync(packagedBackend)) {
        throw new Error(
          'Packaged Laravel backend was not found.'
        )
      }

      fs.mkdirSync(
        path.dirname(backendPath),
        { recursive: true }
      )

      fs.cpSync(
        packagedBackend,
        backendPath,
        { recursive: true }
      )

      console.log('Laravel backend copied.')
    }

    const envPath = path.join(
      backendPath,
      '.env.desktop'
    )

    if (!fs.existsSync(envPath)) {
      throw new Error(
        '.env.desktop file was not found.'
      )
    }

    if (isFirstInstall) {
      let envContent = fs.readFileSync(
        envPath,
        'utf8'
      )

      envContent = envContent.replace(
        /^APP_ENV=.*/m,
        'APP_ENV=production'
      )

      envContent = envContent.replace(
        /^APP_DEBUG=.*/m,
        'APP_DEBUG=false'
      )

      if (/^APP_KEY=/m.test(envContent)) {
        envContent = envContent.replace(
          /^APP_KEY=.*/m,
          'APP_KEY='
        )
      } else {
        envContent += '\nAPP_KEY=\n'
      }

      fs.writeFileSync(
        envPath,
        envContent
      )
    }

    // Remove stale Laravel config cache.
    fs.rmSync(
      path.join(
        backendPath,
        'bootstrap/cache/config.php'
      ),
      { force: true }
    )

    prepareStorage()

    console.log('Backend prepared successfully.')
  }

  // ======================================
  // BACKEND ENVIRONMENT
  // ======================================

  function getBackendEnvironment() {
    const databasePath = getDatabasePath()

    fs.mkdirSync(
      path.dirname(databasePath),
      { recursive: true }
    )

    if (!fs.existsSync(databasePath)) {
      fs.closeSync(
        fs.openSync(databasePath, 'w')
      )
    }

    return {
      ...process.env,

      APP_ENV: isDev ? 'local' : 'production',
      APP_DEBUG: isDev ? 'true' : 'false',

      DB_CONNECTION: 'sqlite',

      DB_DATABASE: databasePath.replace(
        /\\/g,
        '/'
      ),

      DB_FOREIGN_KEYS: 'true',

      PHPRC: path.dirname(phpPath),

      PATH: `${path.dirname(phpPath)};${process.env.PATH || ''}`,
    }
  }

  // ======================================
  // RUN ARTISAN COMMAND
  // ======================================

  function runArtisan(command, env) {
    console.log(
      `Running Laravel command: ${command.join(' ')}`
    )

    execFileSync(
      phpPath,
      [
        'artisan',
        ...command,
      ],
      {
        cwd: backendPath,
        env,
        stdio: 'inherit',
        windowsHide: true,
      }
    )
  }

  // ======================================
  // INITIALIZE DATABASE
  // ======================================

  function initializeDatabase(env) {
    if (isDev) {
      return
    }

    const databasePath = getDatabasePath()

    const databaseWasExisting =
      fs.existsSync(databasePath) &&
      fs.statSync(databasePath).size > 0

    const envPath = path.join(
      backendPath,
      '.env.desktop'
    )

    const envContent = fs.readFileSync(
      envPath,
      'utf8'
    )

    const keyMatch = envContent.match(
      /^APP_KEY=(.*)$/m
    )

    if (!keyMatch || !keyMatch[1].trim()) {
      runArtisan(
        [
          'key:generate',
          '--force',
          '--env=desktop',
        ],
        env
      )
    }

    runArtisan(
      [
        'migrate',
        '--force',
        '--env=desktop',
      ],
      env
    )

    if (!databaseWasExisting) {
      runArtisan(
        [
          'db:seed',
          '--class=AdminUserSeeder',
          '--force',
          '--env=desktop',
        ],
        env
      )

      console.log('Admin user seeded.')
    }

    console.log('Database initialized.')
  }

  // ======================================
  // START BACKEND SERVER
  // ======================================

  function startBackend(env) {
    backendStartError = null

    backendProcess = spawn(
      phpPath,
      [
        'artisan',
        'serve',
        '--host=127.0.0.1',
        `--port=${backendPort}`,
        '--env=desktop',
      ],
      {
        cwd: backendPath,
        env,
        windowsHide: true,
        stdio: 'ignore',
      }
    )

    backendProcess.on('error', error => {
      backendStartError = error

      console.error(
        'Laravel backend error:',
        error
      )
    })

    backendProcess.on('exit', code => {
      console.log(
        'Laravel backend stopped:',
        code
      )

      backendProcess = null
    })
  }

  // ======================================
  // WAIT FOR BACKEND
  // ======================================

  function waitForBackend() {
    return new Promise((resolve, reject) => {
      let attempts = 0
      let completed = false

      function check() {
        if (backendStartError) {
          completed = true
          reject(backendStartError)
          return
        }

        if (!backendProcess) {
          completed = true

          reject(
            new Error(
              'Laravel backend process stopped unexpectedly.'
            )
          )

          return
        }

        const request = http.get(
          `${backendUrl}/up`,
          response => {
            response.resume()

            if (
              response.statusCode >= 200 &&
              response.statusCode < 400
            ) {
              completed = true
              resolve()
            } else {
              retry()
            }
          }
        )

        request.on('error', retry)

        request.setTimeout(1500, () => {
          request.destroy()
        })

        function retry() {
          if (completed) return

          attempts++

          if (attempts >= 60) {
            completed = true

            reject(
              new Error(
                'Laravel backend did not start on port ' +
                backendPort
              )
            )

            return
          }

          setTimeout(check, 1000)
        }
      }

      check()
    })
  }

  // ======================================
  // CREATE WINDOW
  // ======================================

  async function createWindow() {
    try {
      if (!fs.existsSync(phpPath)) {
        throw new Error(
          `PHP runtime not found: ${phpPath}`
        )
      }

      prepareBackend()

      const env = getBackendEnvironment()

      initializeDatabase(env)

      startBackend(env)

      await waitForBackend()

      mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,

        minWidth: 1000,
        minHeight: 650,

        show: false,

        webPreferences: {
          preload: path.join(
            __dirname,
            'preload.cjs'
          ),

          contextIsolation: true,
          nodeIntegration: false,
        },
      })

      mainWindow.once(
        'ready-to-show',
        () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.show()
            mainWindow.focus()
          }
        }
      )

      if (isDev) {
        await mainWindow.loadURL(
          'http://127.0.0.1:5188'
        )
      } else {
        await mainWindow.loadFile(
          path.join(
            __dirname,
            '../dist/index.html'
          )
        )
      }

      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.show()
        mainWindow.focus()
      }

    } catch (error) {
      console.error(error)

      dialog.showErrorBox(
        'Bastro Kutir Startup Error',
        error.message
      )

      app.quit()
    }
  }

  // ======================================
  // STOP BACKEND
  // ======================================

  function stopBackend() {
    if (
      !backendProcess ||
      !backendProcess.pid
    ) {
      return
    }

    const pid = backendProcess.pid

    if (process.platform === 'win32') {
      try {
        // Stop Laravel server and its child processes.
        execFileSync(
          'taskkill',
          [
            '/pid',
            String(pid),
            '/t',
            '/f',
          ],
          {
            windowsHide: true,
            stdio: 'ignore',
          }
        )
      } catch (error) {
        console.log(
          'Backend process cleanup:',
          error.message
        )
      }
    } else {
      backendProcess.kill()
    }

    backendProcess = null
  }

  // ======================================
  // APP EVENTS
  // ======================================

  app.whenReady().then(createWindow)

  app.on(
    'window-all-closed',
    () => {
      if (process.platform !== 'darwin') {
        app.quit()
      }
    }
  )

  app.on(
    'before-quit',
    stopBackend
  )

}
