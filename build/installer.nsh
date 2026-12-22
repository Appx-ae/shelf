; SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
; Copyright (c) 2026 walidriachy
; electron-builder puts these parts into the Windows installer.

; An update needs no clicks, also when an older Shelf starts it and asks for the window.
; Shelf may still be writing to the library, and the installer would stop it after a second.
; Windows only lets us open the app's file for writing once the app has closed: wait for that, two minutes at most.
!macro customInit
  ${if} ${isUpdated}
    SetSilent silent
    ${if} $hasPerMachineInstallation != "1"
    ${andIf} ${FileExists} "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
      StrCpy $R1 0
      ${do}
        ClearErrors
        FileOpen $R0 "$INSTDIR\${APP_EXECUTABLE_FILENAME}" a
        ${ifNot} ${errors}
          FileClose $R0
          ${exitDo}
        ${endIf}
        Sleep 500
        IntOp $R1 $R1 + 1
      ${loopUntil} $R1 >= 240
    ${endIf}
  ${endIf}
!macroend

; Open the app itself afterwards. Through its Start menu shortcut Windows can say "ok" and open nothing.
!macro customInstall
  StrCpy $launchLink "$appExe"
!macroend
