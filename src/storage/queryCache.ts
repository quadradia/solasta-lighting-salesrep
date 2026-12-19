import AsyncStorage from '@react-native-async-storage/async-storage'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'

/**
 * Keeps the last answers on the phone (AsyncStorage: a file on native, localStorage on web) so screens open with no
 * signal. Cleared on sign-out. Bump `buster` when the shapes in core/types.ts change.
 */
export const queryPersister = createAsyncStoragePersister({ storage: AsyncStorage, key: 'solasta.rep.cache' })
export const queryCacheBuster = '1'
/** Cached answers older than this are dropped rather than shown. */
export const queryCacheMaxAgeMs = 7 * 24 * 60 * 60 * 1000
