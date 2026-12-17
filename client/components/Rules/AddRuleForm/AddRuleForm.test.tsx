import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { apiError, mockApi } from 'Test/mockApi';
import { renderWithProviders } from 'Test/renderWithProviders';

import { AddRuleForm } from './AddRuleForm';

describe(AddRuleForm.name, () => {
	it('sends the new rule and clears the form', async () => {
		const requests = mockApi();
		const { user } = renderWithProviders(<AddRuleForm categoryListId="categories" />);

		await user.type(screen.getByRole('textbox', { name: 'Merchant text' }), 'mistro');
		await user.type(screen.getByRole('combobox', { name: 'Category' }), 'Eating out');
		await user.click(screen.getByRole('button', { name: 'Add rule' }));

		expect(requests).toEqual([
			{
				body: { category: 'Eating out', kind: 'merchant', note: '', partial: false, pattern: 'mistro' },
				method: 'POST',
				url: '/api/rules',
			},
		]);
		expect(screen.getByRole('textbox', { name: 'Merchant text' })).toHaveValue('');
	});

	it('shows why the server refused the rule', async () => {
		mockApi({}, () => apiError(409, 'CONFLICT', 'A rule for "Cafe 80" already exists'));
		const { user } = renderWithProviders(<AddRuleForm categoryListId="categories" />);

		await user.type(screen.getByRole('textbox', { name: 'Merchant text' }), 'Cafe 80');
		await user.type(screen.getByRole('combobox', { name: 'Category' }), 'Going out');
		await user.click(screen.getByRole('button', { name: 'Add rule' }));

		expect(await screen.findByText('A rule for "Cafe 80" already exists')).toBeInTheDocument();
	});

	it('only offers match-anywhere for merchant rules', async () => {
		mockApi();
		const { user } = renderWithProviders(<AddRuleForm categoryListId="categories" />);

		expect(screen.getByRole('checkbox', { name: /Anywhere in the name/ })).toBeInTheDocument();

		await user.selectOptions(screen.getByRole('combobox', { name: 'Match on' }), 'account');

		expect(screen.queryByRole('checkbox', { name: /Anywhere in the name/ })).not.toBeInTheDocument();
		expect(screen.getByRole('textbox', { name: 'Account number or IBAN' })).toBeInTheDocument();
	});
});
