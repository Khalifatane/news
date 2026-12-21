import {SpeedInsights} from '@vercel/speed-insights/next'
import type {Metadata, Viewport} from 'next'
import {VisualEditing} from 'next-sanity/visual-editing'
import {draftMode} from 'next/headers'
import {Toaster} from 'sonner'

import {DraftModeProvider} from '@/components/DraftModeContext'
import {liveWaitFor, SanityLive} from '@/sanity/lib/live'

import {handleError} from './client-functions'
import {DraftModeToast} from './DraftModeToast'

export const metadata: Metadata = {
  title: {template: '%s | Sunu Ndar', default: 'Sunu Ndar'},
  description: 'Actualités, analyses et reportages indépendants de Saint-Louis et du Sénégal.',
}
export const viewport: Viewport = {themeColor: '#03100f'}
export default async function WebsiteLayout({children}: LayoutProps<'/'>) {
  'use cache'

  const {isEnabled: isDraftMode} = await draftMode()
  return (
    <DraftModeProvider isDraftMode={isDraftMode}>
      <div className="min-h-screen">{children}</div>
      <Toaster />
      <SanityLive onError={handleError} includeDrafts={isDraftMode} waitFor={liveWaitFor} />
      {isDraftMode && (
        <>
          <DraftModeToast
            action={async () => {
              'use server'
              ;(await draftMode()).disable()
            }}
          />
          <VisualEditing />
        </>
      )}
      <SpeedInsights />
    </DraftModeProvider>
  )
}
