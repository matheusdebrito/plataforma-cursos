// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { CourseCover } from './CourseCover';

afterEach(cleanup);

describe('CourseCover', () => {
  it('usa a thumbnail real como fundo da capa', () => {
    const { container } = render(
      <CourseCover title="Curso" thumbnailUrl="https://exemplo.com/capa.png" />
    );

    const image = container.querySelector('img');
    expect(image?.getAttribute('src')).toBe('https://exemplo.com/capa.png');
    expect(container.querySelector('.cover-title')?.textContent).toBe('Curso');
  });

  it('gera capa neutra com o título curto quando não há thumbnail', () => {
    const { container } = render(<CourseCover title="Curso sem capa" />);

    expect(container.querySelector('.cover-title')?.textContent).toBe('Curso');
  });
});
