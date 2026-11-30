// Verificação inicial de assinatura binária, não substitui decodificação
// completa nem garante suporte do codec pelo navegador.
export const mediaExtensions: Record<string, string> = {
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export function matchesMediaSignature(buffer: Buffer, mime: string): boolean {
  if (mime === 'image/jpeg') return buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  if (mime === 'image/png')
    return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mime === 'image/webp')
    return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  if (mime === 'video/webm')
    return buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  const box = buffer.toString('ascii', 4, 8);
  if (mime === 'video/mp4') return buffer.length >= 12 && box === 'ftyp';
  if (mime === 'video/quicktime')
    return buffer.length >= 12 && ['ftyp', 'moov', 'mdat', 'wide'].includes(box);
  return false;
}
