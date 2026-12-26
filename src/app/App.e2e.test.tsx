import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CurateBaseApp } from './App';
import { clearAllLibraryData } from '../storage/db';

describe('CurateBase primary user journey (E2E)', () => {
  it('creates a collection, saves a reference, handles duplicates, searches, edits notes, and persists across remount', async () => {
    const dbName = `curatebase_e2e_${Date.now()}`;
    await clearAllLibraryData(dbName);

    const user = userEvent.setup();
    const { unmount } = render(<CurateBaseApp dbName={dbName} />);

    // Wait for empty shelf state
    expect(await screen.findByText(/Your shelf is empty/i)).toBeInTheDocument();

    // 1. Create a new collection
    await user.click(screen.getByRole('button', { name: /Create new collection/i }));
    const colDialog = screen.getByRole('dialog', { name: /New Collection/i });
    await user.type(within(colDialog).getByLabelText(/Collection name/i), 'Programming references');
    await user.click(within(colDialog).getByRole('button', { name: /Create Collection/i }));
    expect(await screen.findByText('Programming references')).toBeInTheDocument();

    // 2. Save a reference via full form with tags and collection membership
    await user.click(screen.getByRole('button', { name: /^Save Reference$/i }));
    const refDialog = screen.getByRole('dialog', { name: /Save Reference/i });
    await user.type(within(refDialog).getByLabelText(/^URL/i), 'https://example.org/ts-guide/');
    await user.type(within(refDialog).getByLabelText(/^Title/i), 'TypeScript Field Guide');
    await user.type(
      within(refDialog).getByLabelText(/Personal notes/i),
      'Great narrowing examples.',
    );
    const tagInput = within(refDialog).getByLabelText(/^Tags$/i);
    await user.type(tagInput, 'typescript,guide{Enter}');
    await user.click(within(refDialog).getByLabelText('Programming references'));
    await user.click(within(refDialog).getByRole('button', { name: /Save to Library/i }));

    expect(await screen.findByText('TypeScript Field Guide')).toBeInTheDocument();

    // 3. Trigger duplicate detection via Quick Capture with normalized URL variant
    const quickUrl = screen.getByPlaceholderText(/Paste a URL to save quickly/i);
    await user.type(quickUrl, 'https://EXAMPLE.ORG/ts-guide');
    await user.type(screen.getByPlaceholderText(/Optional quick note/i), 'Revisit generics');
    await user.click(screen.getByRole('button', { name: /Quick Save/i }));

    const dupDialog = await screen.findByRole('dialog', { name: /Duplicate URL Detected/i });
    await user.click(within(dupDialog).getByRole('button', { name: /Merge Into Existing/i }));
    expect(await screen.findByText(/Revisit generics/i)).toBeInTheDocument();

    // 4. Search by merged note phrase
    const searchInput = screen.getByPlaceholderText(/Search titles, URLs, notes/i);
    await user.type(searchInput, 'generics');
    expect(screen.getByText('TypeScript Field Guide')).toBeInTheDocument();

    // 5. Remount app (simulating full page reload) and verify IndexedDB persistence
    unmount();
    render(<CurateBaseApp dbName={dbName} />);
    expect(await screen.findByText('TypeScript Field Guide')).toBeInTheDocument();
    expect(screen.getByText(/Great narrowing examples/i)).toBeInTheDocument();
    expect(screen.getByText(/Revisit generics/i)).toBeInTheDocument();
  });
});
