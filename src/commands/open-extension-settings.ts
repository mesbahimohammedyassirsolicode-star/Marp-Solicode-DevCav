import { commands } from 'vscode'
import pkg from '../../package.json'

export const command = 'marp-solicode.openExtensionSettings'

export default async function openExtensionSettings() {
  await commands.executeCommand(
    'workbench.action.openSettings',
    `@ext:${pkg.publisher}.${pkg.name}`,
  )
}
