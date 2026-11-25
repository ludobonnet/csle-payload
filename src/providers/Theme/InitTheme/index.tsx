'use client'

import React, { useSyncExternalStore } from 'react'

import { defaultTheme, themeLocalStorageKey } from '../ThemeSelector/types'

const subscribe = () => () => {}

/**
 * Pose data-theme sur <html> avant le premier rendu (pas de flash de thème). Script en ligne
 * ordinaire, rendu par le serveur dans <head> : exécuté à la lecture du HTML.
 *
 * Sur une 404, Next 16 sert un shell vide (`<html id="__next_error__">`) et React rend toute la
 * page côté client : un <script> créé là ne s'exécute jamais et React le signale. On ne le
 * rend donc qu'au serveur et à l'hydratation (instantané serveur) ; sur un rendu purement
 * client, ThemeProvider repose data-theme au montage.
 */
export const InitTheme: React.FC = () => {
  const renderedByServer = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  )
  if (!renderedByServer) return null

  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
  (function () {
    function getImplicitPreference() {
      var mediaQuery = '(prefers-color-scheme: dark)'
      var mql = window.matchMedia(mediaQuery)
      var hasImplicitPreference = typeof mql.matches === 'boolean'

      if (hasImplicitPreference) {
        return mql.matches ? 'dark' : 'light'
      }

      return null
    }

    function themeIsValid(theme) {
      return theme === 'light' || theme === 'dark'
    }

    var themeToSet = '${defaultTheme}'
    var preference = window.localStorage.getItem('${themeLocalStorageKey}')

    if (themeIsValid(preference)) {
      themeToSet = preference
    } else {
      var implicitPreference = getImplicitPreference()

      if (implicitPreference) {
        themeToSet = implicitPreference
      }
    }

    document.documentElement.setAttribute('data-theme', themeToSet)
  })();
  `,
      }}
      id="theme-script"
    />
  )
}
