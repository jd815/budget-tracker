import { TABS, useAppState } from 'Context/AppStateContext';

import * as S from './Sidebar.styles';

export const Sidebar = () => {
	const { setTab, tab } = useAppState();

	return (
		<S.Aside>
			<S.Nav aria-label="Sections">
				{TABS.map((name) => (
					<S.TabButton
						$isActive={name === tab}
						aria-current={name === tab ? 'page' : undefined}
						key={name}
						onClick={() => setTab(name)}
					>
						{name}
					</S.TabButton>
				))}
			</S.Nav>
		</S.Aside>
	);
};
