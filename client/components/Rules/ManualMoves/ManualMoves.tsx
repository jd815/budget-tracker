import type { Decision } from 'Shared/categorization';
import type { Transaction } from 'Shared/types';

import { Muted, Section, SectionTitle, Small, Table } from 'Styles/primitives';

type Props = { moves: { decision: Decision; transaction: Transaction }[] };

/** Transactions moved by hand, next to what the rules would have said. */
export const ManualMoves = ({ moves }: Props) => (
	<Section>
		<SectionTitle>Manual moves ({moves.length})</SectionTitle>
		{moves.length === 0 ? (
			<Muted>None. Moves you make on the Transactions tab show up here.</Muted>
		) : (
			<Table>
				<thead>
					<tr>
						<th>Date</th>
						<th>Partner</th>
						<th>Moved to</th>
						<th>Rules say</th>
					</tr>
				</thead>
				<tbody>
					{moves.map(({ decision, transaction }) => (
						<tr key={transaction.id}>
							<td>{transaction.date}</td>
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
		)}
	</Section>
);
