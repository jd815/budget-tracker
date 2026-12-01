import { type ChangeEvent, useState } from 'react';

import type { SavingsPot } from 'Shared/types';
import type { Shown } from 'Utils/shown';

import { useDeleteSavingsAccount } from 'Mutations/useDeleteSavingsAccount';
import { useUpdateSavingsAccount } from 'Mutations/useUpdateSavingsAccount';
import { Card, Message, NumberCell, Small, SmallButton, Table } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { maskAccount } from 'Utils/maskAccount';

import * as S from './SavingsAccountCard.styles';

export type SavingsTotals = { paidIn: number; takenOut: number };

export const savingsTotals = (transfers: Shown[]): SavingsTotals => ({
	paidIn: transfers.reduce((sum, transfer) => (transfer.amount < 0 ? sum - transfer.amount : sum), 0),
	takenOut: transfers.reduce((sum, transfer) => (transfer.amount > 0 ? sum + transfer.amount : sum), 0),
});

/** `pot` is missing for transfers moved to Savings by hand, which can't be edited as an account. */
type Props = { currency: string; pot?: SavingsPot; transfers: Shown[] };

export const SavingsAccountCard = ({ currency, pot, transfers }: Props) => {
	const [isEditing, setIsEditing] = useState(false);
	const [draft, setDraft] = useState({ account: pot?.account ?? '', name: pot?.name ?? '' });
	const updateSavingsAccount = useUpdateSavingsAccount();
	const deleteSavingsAccount = useDeleteSavingsAccount();
	const { paidIn, takenOut } = savingsTotals(transfers);
	const lastTransfer = transfers[0]?.date; // newest first
	const money = (amount: number, inCurrency = currency) => formatMoney(amount, inCurrency);

	const handleEditClick = () => {
		setDraft({ account: pot?.account ?? '', name: pot?.name ?? '' });
		setIsEditing(true);
	};
	const handleSaveClick = () => {
		if (pot) {
			updateSavingsAccount.mutate({ id: pot.id, patch: draft }, { onSuccess: () => setIsEditing(false) });
		}
	};
	const handleDeleteClick = () => {
		if (
			pot &&
			window.confirm(
				`Remove "${pot.name}"? Its transfers go back to the normal rules (usually "Sent to people").`,
			)
		) {
			deleteSavingsAccount.mutate(pot.id);
		}
	};
	const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, name: event.target.value });
	const handleAccountChange = (event: ChangeEvent<HTMLInputElement>) =>
		setDraft({ ...draft, account: event.target.value });

	const error = updateSavingsAccount.error ?? deleteSavingsAccount.error;

	return (
		<Card aria-label={pot?.name ?? 'Moved to Savings by hand'} as="section">
			<S.Head>
				{isEditing ? (
					<S.EditFields>
						<input aria-label="Name" maxLength={60} onChange={handleNameChange} value={draft.name} />
						<input
							aria-label="Account number"
							maxLength={60}
							onChange={handleAccountChange}
							value={draft.account}
						/>
					</S.EditFields>
				) : (
					<span>
						<strong>{pot?.name ?? 'Moved to Savings by hand'}</strong>
						{pot && <Small> account {maskAccount(pot.account)}</Small>}
					</span>
				)}
				{pot && (
					<span>
						{isEditing ? (
							<>
								<SmallButton onClick={handleSaveClick}>Save</SmallButton>
								<SmallButton onClick={() => setIsEditing(false)}>Cancel</SmallButton>
							</>
						) : (
							<>
								<SmallButton onClick={handleEditClick}>Edit</SmallButton>
								<SmallButton onClick={handleDeleteClick}>Delete</SmallButton>
							</>
						)}
					</span>
				)}
			</S.Head>
			{error && <Message $tone="error">{error.message}</Message>}

			<S.Stats>
				<div>
					<dt>Paid in</dt>
					<dd>{money(paidIn)}</dd>
				</div>
				<div>
					<dt>Taken out</dt>
					<dd>{money(takenOut)}</dd>
				</div>
				<div>
					<dt>Net saved</dt>
					<dd>{money(paidIn - takenOut)}</dd>
				</div>
				<div>
					<dt>Transfers</dt>
					<dd>{transfers.length}</dd>
					{lastTransfer && <Small>last {lastTransfer}</Small>}
				</div>
			</S.Stats>

			{transfers.length > 0 && (
				<S.Transfers>
					<summary>
						Show {transfers.length} transfer{transfers.length === 1 ? '' : 's'}
					</summary>
					<Table>
						<thead>
							<tr>
								<th>Date</th>
								<th>Direction</th>
								<th>Amount</th>
							</tr>
						</thead>
						<tbody>
							{transfers.map((transfer) => (
								<tr key={transfer.id}>
									<td>{transfer.date}</td>
									<td>{transfer.amount < 0 ? 'Paid in' : 'Taken out'}</td>
									<NumberCell>
										{money(Math.abs(transfer.amount))}
										{transfer.original.currency !== currency && (
											<Small>
												<br />
												{money(Math.abs(transfer.original.amount), transfer.original.currency)}
											</Small>
										)}
									</NumberCell>
								</tr>
							))}
						</tbody>
					</Table>
				</S.Transfers>
			)}
		</Card>
	);
};
