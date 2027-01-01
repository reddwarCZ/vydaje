// Práce se soubory přes rozhraní prohlížeče (aplikace se instaluje ze Safari).

/** Vrátí false, když uživatel sdílení zavřel. Volat přímo z klepnutí, jinak Safari sdílení zakáže. */
export async function saveFile(name: string, content: string): Promise<boolean> {
  // Některé prohlížeče neumí sdílet .json, ale .txt ano.
  const candidates = [
    new File([content], `${name}.json`, { type: 'application/json' }),
    new File([content], `${name}.txt`, { type: 'text/plain' }),
  ];
  const shareable = candidates.find((file) => navigator.canShare?.({ files: [file] }));
  if (shareable) {
    try {
      await navigator.share({ files: [shareable] });
      return true;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false;
      throw e;
    }
  }

  const url = URL.createObjectURL(candidates[0]);
  const link = document.createElement('a');
  link.href = url;
  link.download = candidates[0].name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return true;
}

/** Otevře výběr souboru a předá jeho obsah. Když uživatel nic nevybere, nestane se nic. */
export function pickFile(onContent: (content: string) => void, onError: () => void) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,.txt,application/json,text/plain';
  input.style.display = 'none';
  input.addEventListener('change', () => {
    input.files?.[0]?.text().then(onContent, onError);
    input.remove();
  });
  input.addEventListener('cancel', () => input.remove());
  document.body.append(input);
  input.click();
}
