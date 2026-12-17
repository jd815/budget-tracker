import type { Decision } from 'Shared/categorization';
import type { Transaction } from 'Shared/types';

import { Muted, Section, SectionTitle, Small, Table, TableCard } from 'Styles/primitives';
import { formatDay } from 'Utils/period';

type Props = { moves: { decision: Decision; transaction: Transaction }[] };

/** Transactions moved by hand, next to what the rules would have said. */
export const ManualMoves = ({ moves }: Props) => (
	<Section>
		<SectionTitle>Manual moves</SectionTitle>
		{moves.length === 0 ? (
			<Muted>None yet. Transactions you move by hand show up here.</Muted>
		) : (
			<TableCard>
				<Table>
					<thead>
						<tr>
							<th>Date</th>
							<th>Merchant</th>
							<th>Moved to</th>
							<th>Rules say</th>
						</tr>
					</thead>
					<tbody>
						{moves.map(({ decision, transaction }) => (
							<tr key={transaction.id}>
								<td>{formatDay(transaction.date)}</td>
								<td>{transaction.partner || <em>—</em>}</td>
								<td>{transaction.category}</td>
								<td>
									{decision.category}
									{decision.category !== transaction.category && <Small> (differs)</Small>}
								</td>
							</tr>
						))}
					</tbody>
				</Table>
			</TableCard>
		)}
	</Section>
);
