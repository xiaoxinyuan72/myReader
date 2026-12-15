// 跨平台 Electron 启动器
// 清除宿主环境可能继承的 ELECTRON_RUN_AS_NODE，确保以 GUI 主进程模式启动
const { spawn } = require('node:child_process')
const electronPath = require('electron')

const args = process.argv.slice(2)
const env = { ...process.env }
delete env.ELECTRON_RUN_AS_NODE

if (args.includes('--smoke')) {
  env.READER_SMOKE = '1'
  args.push('--no-sandbox', '--disable-gpu')
}

const child = spawn(electronPath, ['.', ...args.filter(a => a !== '--smoke')], {
  stdio: 'inherit',
  env
})

child.on('exit', code => process.exit(code == null ? 0 : code))
