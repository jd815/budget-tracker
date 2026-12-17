import type { IconName } from 'Components/Icon/Icon';

import { Icon } from 'Components/Icon/Icon';
import { type Tab, useAppState } from 'Context/AppStateContext';
import { useShownTransactions } from 'Hooks/useShownTransactions';

import * as S from './Sidebar.styles';

const GROUPS: { items: { icon: IconName; tab: Tab }[]; label?: string }[] = [
	{
		items: [
			{ icon: 'grid', tab: 'Overview' },
			{ icon: 'list', tab: 'Transactions' },
			{ icon: 'vault', tab: 'Savings' },
		],
	},
	{
		items: [
			{ icon: 'sliders', tab: 'Rules' },
			{ icon: 'eyeOff', tab: 'Hidden' },
			{ icon: 'upload', tab: 'Import' },
		],
		label: 'Manage',
	},
];

export const Sidebar = () => {
	const { setTab, tab } = useAppState();
	const { hidden } = useShownTransactions();

	return (
		<S.Aside>
			<S.Brand>
				<S.Mark aria-hidden>B</S.Mark>
				Budget
			</S.Brand>
			<S.Nav aria-label="Sections">
				{GROUPS.map((group) => (
					<S.Group key={group.label ?? 'main'}>
						{group.label && <S.GroupLabel>{group.label}</S.GroupLabel>}
						{group.items.map(({ icon, tab: name }) => (
							<S.TabButton
								$isActive={name === tab}
								aria-current={name === tab ? 'page' : undefined}
								key={name}
								onClick={() => setTab(name)}
							>
								<Icon name={icon} />
								{name}
								{name === 'Hidden' && hidden.length > 0 && <S.Count>{hidden.length}</S.Count>}
							</S.TabButton>
						))}
					</S.Group>
				))}
			</S.Nav>
		</S.Aside>
	);
};
