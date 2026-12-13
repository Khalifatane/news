import {defineEnableDraftMode} from 'next-sanity/draft-mode'

import {getClient} from '@/sanity/lib/client'
import {token} from '@/sanity/lib/token'

export const {GET} = defineEnableDraftMode({
  client: getClient().withConfig({token}),
})
