// Sons do vídeo inteiro. Use a biblioteca do Fusemotion (lista em sons.json, na pasta do vídeo): 'biblioteca/<id>.mp3'.
// O app copia para public/audio/biblioteca cada som da biblioteca que aparecer escrito no código, inclusive nas cenas.
export const TRILHA: string = 'trilha.wav';
export const VOLUME_TRILHA = 1; // multiplica o volume padrão; a trilha abaixa sozinha enquanto a voz fala
export const CORTE: string = 'sfx-whoosh.wav'; // som em cada troca de cena; '' para nenhum
export const VOLUME_CORTE = 0.45;
