import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App';
import { TABLE_ROWS, missing } from '../src/i18n';
import { LESSONS } from '../src/ui/Tutorials';
import { TILES } from '../src/ui/tiles';
import { StoreProvider, initialState, reducer, loadState } from '../src/state/store';

const renderApp = () => render(<StoreProvider init={initialState()}><App /></StoreProvider>);

beforeEach(() => { localStorage.clear(); });

describe('app UI', () => {
  it('renders the hand view with the animal suit legend', () => {
    renderApp();
    fireEvent.click(screen.getAllByText('Hand')[0]);
    expect(screen.getAllByText(/Cat=C/).length).toBeGreaterThan(0);
    expect(screen.getByText('PACK SAYS')).toBeInTheDocument();
  });

  it('picks hole cards from the grid and shows a recommendation', () => {
    renderApp();
    fireEvent.click(screen.getAllByText('Hand')[0]);
    fireEvent.click(screen.getAllByText('Clear')[0]);
    const picker = screen.getByLabelText('Hole card picker');
    fireEvent.click(within(picker).getByLabelText('A of Spades (Snake)'));
    fireEvent.click(within(picker).getByLabelText('A of Diamonds (Dog)'));
    expect(screen.getAllByText('AA').length).toBeGreaterThan(0);
    expect(screen.getByText('raise')).toBeInTheDocument();
  });

  it('shows an honest message for unmodelled spots', () => {
    renderApp();
    fireEvent.click(screen.getAllByText('Hand')[0]);
    fireEvent.click(screen.getAllByRole('radio', { name: 'BB' })[0]);
    expect(screen.getByText(/BB never opens/)).toBeInTheDocument();
  });

  it('renders all 169 matrix cells', () => {
    renderApp();
    fireEvent.click(screen.getAllByText('Map')[0]);
    expect(screen.getAllByRole('gridcell')).toHaveLength(169);
  });

  it('names every map tile in words', () => {
    renderApp();
    fireEvent.click(screen.getAllByText('Map')[0]);
    fireEvent.click(screen.getByRole('radio', { name: 'Tile map' }));
    expect(screen.getByRole('gridcell', { name: 'AA: Raise' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('gridcell', { name: '72o: Fold' }));
    expect(screen.getByText(/72o, blocked/)).toBeInTheDocument();
    expect(within(screen.getByLabelText('What each tile means')).getByText('Raise')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'Chen score' }));
    expect(screen.getByText('AKs', { selector: 'button' })).toBeInTheDocument();
  });

  it('asks for a guess after the flop, then shows the maths', () => {
    renderApp();
    fireEvent.click(screen.getAllByText('Flop')[0]);
    expect(screen.queryByText('Your chance to win')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Call' }));
    expect(screen.getByText('Your chance to win')).toBeInTheDocument();
    expect(screen.getByText(/Price: 2 ÷ \(6 \+ 2\)/)).toHaveTextContent('25%');
    fireEvent.change(screen.getByLabelText('To call'), { target: { value: '0' } });
    expect(screen.queryByText('Your chance to win')).toBeNull();
    expect(screen.getByRole('button', { name: 'Check' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Fold' })).toBeNull();
    expect(screen.getByText(/only if everyone at the table agrees/)).toBeInTheDocument();
  });

  it('opens on one chart and covers hands and colors on tap', () => {
    renderApp();
    const aa = () => screen.getByRole('gridcell', { name: /^AA:/ });
    expect(aa()).toHaveAccessibleName('AA: Any seat');
    fireEvent.click(aa()); expect(aa()).toHaveAccessibleName('AA: covered');
    fireEvent.click(aa()); expect(aa()).toHaveAccessibleName('AA: Any seat');
    const key = within(screen.getByLabelText('Color key')).getByRole('button', { name: /Any seat/ });
    fireEvent.click(key);
    expect(aa()).toHaveAccessibleName('AA: covered');
    expect(screen.getByRole('gridcell', { name: '72o: Fold' })).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cover all and test me'));
    expect(screen.getAllByRole('gridcell', { name: /covered/ })).toHaveLength(169);
    fireEvent.click(screen.getByText('Show all'));
    expect(screen.queryAllByRole('gridcell', { name: /covered/ })).toHaveLength(0);
  });

  it('swaps hand names for emoji but keeps the worded key', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Show emoji' }));
    expect(screen.getByRole('gridcell', { name: 'AA: Any seat' })).toHaveTextContent('👑');
    expect(within(screen.getByLabelText('Color key')).getByText('Any seat')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show hand names' }));
    expect(screen.getByRole('gridcell', { name: 'AA: Any seat' })).toHaveTextContent('AA');
  });

  it('has every label in all three languages', () => {
    for (const r of TABLE_ROWS) {
      expect(r, r[0]).toHaveLength(3); expect(r.every((x) => x.trim())).toBe(true);
      const vars = (x: string) => [...new Set(x.match(/\{\w+\}/g) ?? [])].sort().join();
      expect(vars(r[1]), r[0]).toBe(vars(r[0])); expect(vars(r[2]), r[0]).toBe(vars(r[0]));
      expect(r.map((x) => x.split('**').length % 2)).toEqual([1, 1, 1]);
    }
    for (const lang of ['fr', 'es']) {
      const { unmount } = render(<StoreProvider init={initialState()}><App /></StoreProvider>);
      fireEvent.change(screen.getByRole('combobox'), { target: { value: lang } });
      missing.clear();
      for (const i of [0, 1, 2]) fireEvent.click(screen.getAllByRole('radio')[i]);
      fireEvent.click(screen.getAllByText('Flop')[0]);
      fireEvent.click(screen.getByRole('button', { name: lang === 'fr' ? 'Suivre' : 'Igualar' }));
      fireEvent.click(screen.getByRole('button', { name: /^Tutori/ }));
      for (const l of LESSONS) {
        fireEvent.click(within(screen.getByRole('dialog')).getAllByRole('listitem')[LESSONS.indexOf(l)].querySelector('button')!);
        const box = within(screen.getByRole('dialog'));
        fireEvent.click(box.getAllByRole('button').filter((b) => b.hasAttribute('aria-pressed'))[l.right]);
        fireEvent.click(box.getByText(lang === 'fr' ? 'Retour aux leçons' : 'Volver a las lecciones'));
      }
      expect([...missing]).toEqual([]);
      expect(screen.getByRole('button', { name: /6\/6/ })).toBeInTheDocument();
      unmount();
    }
  }, 20000);

  it('draws complete 8×8 tiles', () => {
    for (const t of Object.values(TILES)) {
      expect(t.grid).toHaveLength(8);
      for (const row of t.grid) { expect(row).toHaveLength(8); for (const c of row) expect(t.colors[c]).toBeTruthy(); }
    }
  });

  it('answers a quiz question and records the result', () => {
    renderApp();
    fireEvent.click(screen.getAllByText('Practice')[0]);
    const choice = screen.getAllByRole('button').find((b) => /^\d(raise|fold|jam|3bet|call)$/i.test(b.textContent ?? ''))!;
    fireEvent.click(choice);
    expect(screen.getByText(/Correct\.|Pack says/)).toBeInTheDocument();
  });

  it('adds a player and logs a hand', () => {
    renderApp();
    fireEvent.click(screen.getAllByText('Players')[0]);
    fireEvent.change(screen.getByPlaceholderText('Seat / nickname'), { target: { value: 'Test villain' } });
    fireEvent.click(screen.getByText('Add'));
    fireEvent.click(screen.getByText('Raise'));
    fireEvent.click(screen.getByText('Save hand'));
    expect(screen.getAllByText(/1 hands/).length).toBeGreaterThan(0);
  });

  it('rejects bad amounts and enforces the loss limit', () => {
    renderApp();
    fireEvent.click(screen.getAllByText('History')[0]);
    const amt = screen.getByLabelText('Amount');
    fireEvent.change(amt, { target: { value: 'abc' } });
    fireEvent.click(screen.getByText('Log'));
    expect(screen.getByRole('alert')).toHaveTextContent(/Enter a number/);
    fireEvent.change(amt, { target: { value: '-20' } });
    fireEvent.click(screen.getByText('Log'));
    expect(screen.getByText(/LIMIT REACHED/)).toBeInTheDocument();
  });
});

describe('store', () => {
  it('recovers from corrupt storage', () => {
    localStorage.setItem('animal-poker/v1', '{not json');
    expect(loadState().version).toBe(1);
  });
  it('reducer adds and removes ideas', () => {
    let s = initialState();
    s = reducer(s, { t: 'idea/add', idea: { id: 'x', text: 't', zeroCost: true, done: false } });
    expect(s.ideas.some((i) => i.id === 'x')).toBe(true);
    s = reducer(s, { t: 'idea/remove', id: 'x' });
    expect(s.ideas.some((i) => i.id === 'x')).toBe(false);
  });
});
