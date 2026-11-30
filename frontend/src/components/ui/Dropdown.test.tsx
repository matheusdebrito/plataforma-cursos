// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Dropdown } from './Dropdown';

afterEach(cleanup);

describe('Dropdown', () => {
  it('mantém o gatilho visível ao abrir e fecha ao clicar fora', () => {
    render(
      <Dropdown
        trigger={<span>Perfil do usuário</span>}
        items={[{ label: 'Sair', value: 'logout' }]}
        onSelect={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Perfil do usuário' }));

    expect(screen.getByText('Perfil do usuário')).toBeTruthy();
    expect(screen.getByRole('option', { name: 'Sair' })).toBeTruthy();

    fireEvent.mouseDown(document.body);

    expect(screen.queryByRole('option', { name: 'Sair' })).toBeNull();
    expect(screen.getByText('Perfil do usuário')).toBeTruthy();
  });

  it('seleciona uma opção e fecha o menu', () => {
    const onSelect = vi.fn();
    render(
      <Dropdown
        trigger={<span>Mais ações</span>}
        items={[{ label: 'Excluir', value: 'delete' }]}
        onSelect={onSelect}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Mais ações' }));
    fireEvent.click(screen.getByRole('option', { name: 'Excluir' }));

    expect(onSelect).toHaveBeenCalledWith('delete');
    expect(screen.queryByRole('option', { name: 'Excluir' })).toBeNull();
  });
});
