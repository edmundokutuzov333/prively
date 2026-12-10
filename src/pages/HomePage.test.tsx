import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import '@/lib/i18n';
import { persistAgeVerification } from '@/lib/ageGate';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.cookie = 'prively_age_verified=; Max-Age=0; Path=/';
  });

  it('presents the private access threshold before the public experience', () => {
    render(<MemoryRouter><HomePage /></MemoryRouter>);

    expect(screen.getByRole('region', { name: /18 anos ou mais/i })).toBeVisible();
    expect(screen.getByTestId('age-gate-confirm')).toBeVisible();

    fireEvent.click(screen.getByTestId('age-gate-confirm'));

    expect(screen.getByRole('heading', { name: 'O teu espaço. As tuas regras.' })).toBeVisible();
    expect(window.localStorage.getItem('prively.age_verified')).toBe('1');
  });

  it('presents both real entry paths without showing explicit content', () => {
    persistAgeVerification();
    render(<MemoryRouter><HomePage /></MemoryRouter>);

    expect(screen.getByRole('heading', { name: 'O teu espaço. As tuas regras.' })).toBeVisible();
    expect(screen.getAllByRole('link', { name: /Entrar no Privê/i })[0]).toHaveAttribute('href', '/idade?role=client');
    expect(screen.getAllByRole('link', { name: /Sê criadora/i })[0]).toHaveAttribute('href', '/idade?role=creator');
    expect(screen.getByText('Sem conteúdo explícito nesta página')).toBeVisible();
  });

  it('opens and closes the curtain without navigating away', () => {
    persistAgeVerification();
    render(<MemoryRouter><HomePage /></MemoryRouter>);

    const curtain = screen.getByRole('button', { name: 'Abrir a sala' });
    expect(curtain).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(curtain);

    expect(screen.getByRole('button', { name: 'Fechar a sala' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('switches the product tour between real platform pillars', async () => {
    persistAgeVerification();
    render(<MemoryRouter><HomePage /></MemoryRouter>);

    const socialTab = screen.getByRole('button', { name: /Rede social/ });
    fireEvent.click(socialTab);

    expect(socialTab).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Rede social' })).toBeVisible());
    await waitFor(() => expect(screen.getByText(/Perfis, seguir, comentários/i)).toBeVisible());
  });
});
