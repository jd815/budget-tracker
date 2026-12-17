import { type ChangeEvent, useState } from 'react';

import type { SavingsPot } from 'Shared/types';
import type { SavingsEffect, SavingsRow, SavingsSummary } from 'Utils/savings';
import type { Shown } from 'Utils/shown';

import { Icon } from 'Components/Icon/Icon';
import { useDeleteSavingsAccount } from 'Mutations/useDeleteSavingsAccount';
import { useUpdateSavingsAccount } from 'Mutations/useUpdateSavingsAccount';
import { Badge, Card, IconButton, Message, NumberCell, Small, SmallButton, Table } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { maskAccount } from 'Utils/maskAccount';
import { formatDay } from 'Utils/period';

import * as S from './SavingsAccountCard.styles';

const EFFECT_LABELS: Record<Exclude<SavingsEffect, 'growth'>, string> = { paidIn: 'Paid in', takenOut: 'Taken out' };

/** "Paid in" / "Taken out", or for growth what it was: interest, its tax, a state contribution. */
const describeRow = ({ effect, transaction }: SavingsRow<Shown>) =>
	effect === 'growth' ? transaction.bankCategory : EFFECT_LABELS[effect];

/**
 * `pot` is missing for savings that aren't transfers to a savings account (moved to Savings by hand, or metal bought
 * in Revolut); they can't be edited as an account.
 */
type Props = { currency: string; pot?: SavingsPot; summary: SavingsSummary<Shown> };

export const SavingsAccountCard = ({ currency, pot, summary }: Props) => {
	const [isEditing, setIsEditing] = useState(false);
	const [draft, setDraft] = useState({ account: pot?.account ?? '', name: pot?.name ?? '' });
	const updateSavingsAccount = useUpdateSavingsAccount();
	const deleteSavingsAccount = useDeleteSavingsAccount();
	const { growth, paidIn, rows, takenOut } = summary;
	const lastMovement = rows[0]?.transaction.date; // newest first
	const money = (amount: number, inCurrency = currency) => formatMoney(amount, inCurrency);
	const whole = (amount: number) => formatMoney(amount, currency, { isWhole: true });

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
		<Card aria-label={pot?.name ?? 'Other savings'} as="section">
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
						<SmallButton onClick={handleSaveClick}>Save</SmallButton>
						<SmallButton onClick={() => setIsEditing(false)}>Cancel</SmallButton>
					</S.EditFields>
				) : (
					<S.Title>
						<strong>{pot?.name ?? 'Other savings'}</strong>
						{pot ? (
							<Badge>{maskAccount(pot.account)}</Badge>
						) : (
							<Small>moved by hand, or metal bought in Revolut</Small>
						)}
						{pot && (
							<S.Tools>
								<IconButton aria-label="Edit" onClick={handleEditClick} title="Edit">
									<Icon name="pencil" />
								</IconButton>
								<IconButton
									$tone="danger"
									aria-label="Delete"
									onClick={handleDeleteClick}
									title="Delete"
								>
									<Icon name="trash" />
								</IconButton>
							</S.Tools>
						)}
					</S.Title>
				)}
				<S.Net>
					<span>Net saved</span>
					<strong>{whole(paidIn - takenOut + growth)}</strong>
				</S.Net>
			</S.Head>
			{error && <Message $tone="error">{error.message}</Message>}

			<S.Stats>
				<div>
					<dt>Paid in</dt>
					<dd>{whole(paidIn)}</dd>
				</div>
				<div>
					<dt>Taken out</dt>
					<dd>{whole(takenOut)}</dd>
				</div>
				{growth !== 0 && (
					<div>
						<dt>Interest & bonuses</dt>
						<dd>{whole(growth)}</dd>
					</div>
				)}
				<div>
					<dt>Last movement</dt>
					<dd>{lastMovement ? formatDay(lastMovement) : '—'}</dd>
				</div>
			</S.Stats>

			{rows.length > 0 && (
				<S.Transfers>
					<summary>
						{rows.length} movement{rows.length === 1 ? '' : 's'}
					</summary>
					<Table>
						<thead>
							<tr>
								<th>Date</th>
								<th>What</th>
								<S.NumberHeader>Amount</S.NumberHeader>
							</tr>
						</thead>
						<tbody>
							{rows.map((row) => {
								const { transaction } = row;
								// Growth keeps its sign (tax is negative); transfers show as plain amounts.
								const shownAmount = (amount: number) =>
									row.effect === 'growth' ? amount : Math.abs(amount);

								return (
									<tr key={transaction.id}>
										<td>{formatDay(transaction.date)}</td>
										<td>{describeRow(row)}</td>
										<NumberCell>
											{money(shownAmount(transaction.amount))}
											{transaction.original.currency !== currency && (
												<Small>
													<br />
													{money(
														shownAmount(transaction.original.amount),
														transaction.original.currency,
													)}
												</Small>
											)}
										</NumberCell>
									</tr>
								);
							})}
						</tbody>
					</Table>
				</S.Transfers>
			)}
		</Card>
	);
};
