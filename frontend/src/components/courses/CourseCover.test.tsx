// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { CourseCover } from './CourseCover';

afterEach(cleanup);

describe('CourseCover', () => {
  it('usa a thumbnail real quando disponível', () => {
    const { container } = render(
      <CourseCover title="Curso" thumbnailUrl="https://exemplo.com/capa.png" />
    );

    const image = container.querySelector('img');
    expect(image?.getAttribute('src')).toBe('https://exemplo.com/capa.png');
    expect(screen.queryByText('Curso')).toBeNull();
  });

  it('gera capa neutra com o título quando não há thumbnail', () => {
    const { container } = render(<CourseCover title="Curso sem capa" />);

    expect(screen.getByText('Curso sem capa')).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
  });
});
