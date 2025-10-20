import type { ImmutableObject } from 'seamless-immutable'

export interface Config {
  apiBaseUrl?: string
}

export type IMConfig = ImmutableObject<Config>