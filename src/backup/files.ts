import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Écrit la sauvegarde dans le cache puis ouvre le partage Android (Drive, mail, fichiers…). */
export async function shareBackupFile(json: string, filename: string): Promise<void> {
  const file = new File(Paths.cache, filename);
  if (!file.exists) file.create();
  await file.write(json);
  if (!(await Sharing.isAvailableAsync()))
    throw new Error('Le partage de fichiers n’est pas disponible sur cet appareil.');
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Sauvegarde I-Speak',
  });
}

/** Demande à l'utilisateur de choisir un fichier ; renvoie son contenu texte, ou null s'il annule. */
export async function pickBackupFile(): Promise<string | null> {
  const res = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
  });
  if (res.canceled || !res.assets?.[0]) return null;
  return new File(res.assets[0].uri).text();
}
