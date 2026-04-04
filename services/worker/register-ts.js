import { tsx } from 'tsx/esm/api'
import { pathToFileURL } from 'node:url'

await tsx.import(pathToFileURL('./src/server.ts'), import.meta.url)
