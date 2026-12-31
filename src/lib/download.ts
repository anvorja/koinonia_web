/** Hands a file to the browser, as if the person had followed a link to it. */
export function saveFile(file: Blob, name: string) {
  const address = URL.createObjectURL(file)
  const link = document.createElement("a")
  link.href = address
  link.download = name
  link.click()
  // Some browsers read the file after the click.
  setTimeout(() => URL.revokeObjectURL(address), 10_000)
}

type Handle = {
  name: string
  createWritable: () => Promise<{
    write: (file: Blob) => Promise<void>
    close: () => Promise<void>
  }>
  remove?: () => Promise<void>
}

/**
 * Asks where to leave a file before it exists, because the browser only lets
 * it right after a click. Where it cannot ask, the file goes to the downloads.
 *
 * @param fetchFile receives the name they chose; browsers never say the folder
 * @returns false when the person closes the window without choosing
 */
export async function saveWhereChosen(
  name: string,
  fetchFile: (chosen: string) => Promise<Blob>
) {
  const { showSaveFilePicker } = window as unknown as {
    showSaveFilePicker?: (options: { suggestedName: string }) => Promise<Handle>
  }
  if (!showSaveFilePicker) {
    saveFile(await fetchFile(name), name)
    return true
  }
  let place: Handle
  try {
    place = await showSaveFilePicker({ suggestedName: name })
  } catch (error) {
    if ((error as Error).name === "AbortError") return false
    throw new Error("El navegador no pudo guardar ahí. Elige otra carpeta.", {
      cause: error,
    })
  }
  try {
    const file = await fetchFile(place.name)
    const writing = await place.createWritable()
    await writing.write(file)
    await writing.close()
    return true
  } catch (error) {
    // The browser already left an empty file there.
    await place.remove?.().catch(() => {})
    throw error
  }
}
