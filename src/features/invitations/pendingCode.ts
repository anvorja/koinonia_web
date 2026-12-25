/**
 * The code of an invitation travels after the #, a part of the address that
 * browsers never send to a server. It waits in this tab while the person signs
 * in, because that visits another site and comes back.
 */
const KEY = "koinonia-invitation"

export const invitationLink = (code: string) =>
  `${window.location.origin}/invitacion#${code}`

export const pendingCode = () => sessionStorage.getItem(KEY)
export const keepCode = (code: string) => sessionStorage.setItem(KEY, code)
export const forgetCode = () => sessionStorage.removeItem(KEY)
