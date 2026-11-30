import { describe, expect, it } from 'vitest';
import { matchesMediaSignature } from './upload-content';

describe('Assinatura binária de upload', () => {
  it('rejeita HTML declarado como vídeo', () => {
    expect(matchesMediaSignature(Buffer.from('<html><script>'), 'video/mp4')).toBe(false);
  });
  it('aceita cabeçalhos de formatos suportados', () => {
    expect(matchesMediaSignature(Buffer.from([0xff, 0xd8, 0xff, 0xe0]), 'image/jpeg')).toBe(true);
    expect(
      matchesMediaSignature(
        Buffer.from([0, 0, 0, 24, 102, 116, 121, 112, 105, 115, 111, 109]),
        'video/mp4'
      )
    ).toBe(true);
    expect(matchesMediaSignature(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), 'video/webm')).toBe(true);
  });
  it('não aceita imagem com MIME de vídeo', () => {
    expect(matchesMediaSignature(Buffer.from([0xff, 0xd8, 0xff]), 'video/webm')).toBe(false);
  });
});
