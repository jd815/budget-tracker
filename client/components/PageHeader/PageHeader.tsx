import type { ReactNode } from 'react';

import * as S from './PageHeader.styles';

type Props = { actions?: ReactNode; description?: ReactNode; title: string };

/** The top of every screen: its name, one line of context, and optional actions on the right. */
export const PageHeader = ({ actions, description, title }: Props) => (
	<S.Header>
		<div>
			<S.Title>{title}</S.Title>
			{description && <S.Description>{description}</S.Description>}
		</div>
		{actions && <S.Actions>{actions}</S.Actions>}
	</S.Header>
);
