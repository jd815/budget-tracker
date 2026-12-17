import { useMemo, useState } from 'react';

import type { Flow } from 'Utils/merchants';
import type { Shown } from 'Utils/shown';

import * as C from 'Components/ChartCard/ChartCard.styles';
import { useAppState } from 'Context/AppStateContext';
import { chartColors } from 'Styles/tokens';
import { formatMoney } from 'Utils/formatMoney';
import { OTHER, type PieMeasure, type PieSlice, pieSlices } from 'Utils/pieSlices';
import { sliceColorIndexes } from 'Utils/sliceColors';

import * as S from './CategoryPie.styles';

const SIZE = 176;
const RADIUS = 84;
const CENTER = SIZE / 2;

const point = (angle: number, radius = RADIUS) => ({
	x: CENTER + radius * Math.sin(angle),
	y: CENTER - radius * Math.cos(angle),
});

/** A pie wedge from `start` to `end` (radians, clockwise from 12 o'clock). */
const wedgePath = (start: number, end: number): string => {
	const from = point(start);
	const to = point(end);
	const isLargeArc = end - start > Math.PI ? 1 : 0;

	return `M${CENTER},${CENTER}L${from.x},${from.y}A${RADIUS},${RADIUS} 0 ${isLargeArc} 1 ${to.x},${to.y}Z`;
};

const plural = (count: number, word: string) => `${count.toLocaleString('en-GB')} ${word}${count === 1 ? '' : 's'}`;
const percent = (share: number, digits = 0) => `${(share * 100).toFixed(digits)}%`;

/** A category keeps its own hue across periods; "Other" is neutral grey. */
const colorsFor = (slices: PieSlice[]): string[] =>
	sliceColorIndexes(
		slices.map((slice) => slice.key),
		chartColors.slices.length,
		OTHER,
	).map((index) =>
		index === undefined ? chartColors.sliceOther : (chartColors.slices[index] ?? chartColors.sliceOther),
	);

const TEXT = {
	in: {
		empty: 'No income in this period.',
		groups: 'payers',
		label: 'Income split by payer',
		title: 'Income by source',
	},
	out: {
		empty: 'No spending in this period.',
		groups: 'categories',
		label: 'Spending split by category',
		title: 'Spending by category',
	},
} as const;

type Props = { transactions: Shown[] };

/** How spending splits across categories, or income across payers, by amount or by number of transactions. */
export const CategoryPie = ({ transactions }: Props) => {
	const { displayCurrency } = useAppState();
	const [flow, setFlow] = useState<Flow>('out');
	const [measure, setMeasure] = useState<PieMeasure>('amount');
	const [hovered, setHovered] = useState<number>();
	const slices = useMemo(() => pieSlices(transactions, measure, flow), [flow, measure, transactions]);
	const colors = colorsFor(slices);
	const colorFor = (index: number) => colors[index] ?? chartColors.sliceOther;
	const text = TEXT[flow];

	const formatValue = (value: number) =>
		measure === 'count' ? plural(value, 'transaction') : formatMoney(value, displayCurrency);
	// The legend has little room: plain numbers there, the unit is in the note and the tooltip.
	const formatLegendValue = (value: number) =>
		measure === 'count' ? value.toLocaleString('en-GB') : formatMoney(value, displayCurrency, { isWhole: true });
	const nameOf = (slice: PieSlice) =>
		slice.folded ? `${OTHER} (${slice.folded.length} ${text.groups})` : slice.name;

	let angle = 0;
	const wedges = slices.map((slice, index) => {
		const start = angle;

		angle += slice.share * 2 * Math.PI;

		return { end: angle, index, mid: (start + angle) / 2, slice, start };
	});
	const summary = slices.map((slice) => `${nameOf(slice)} ${percent(slice.share)}`).join(', ');
	const active = hovered === undefined ? undefined : wedges[hovered];
	const tooltipAt = active ? point(active.mid, RADIUS * 0.6) : undefined;

	const handleSpendingClick = () => {
		setFlow('out');
		setHovered(undefined);
	};
	const handleIncomeClick = () => {
		setFlow('in');
		setHovered(undefined);
	};
	const handleAmountClick = () => setMeasure('amount');
	const handleCountClick = () => setMeasure('count');
	const handleSliceLeave = () => setHovered(undefined);
	const what = flow === 'out' ? 'Money spent' : 'Money received';

	return (
		<C.Card aria-label={text.label}>
			<C.Head>
				<h2>{text.title}</h2>
				<S.Toggles>
					<C.Toggle aria-label="Spending or income">
						<C.ToggleButton aria-pressed={flow === 'out'} onClick={handleSpendingClick} type="button">
							Spending
						</C.ToggleButton>
						<C.ToggleButton aria-pressed={flow === 'in'} onClick={handleIncomeClick} type="button">
							Income
						</C.ToggleButton>
					</C.Toggle>
					<C.Toggle aria-label="Measure">
						<C.ToggleButton aria-pressed={measure === 'amount'} onClick={handleAmountClick} type="button">
							Amount
						</C.ToggleButton>
						<C.ToggleButton aria-pressed={measure === 'count'} onClick={handleCountClick} type="button">
							Transactions
						</C.ToggleButton>
					</C.Toggle>
				</S.Toggles>
			</C.Head>
			<C.Note>
				{measure === 'count' ? 'Number of payments' : what} in the selected period; the five biggest by name.
			</C.Note>

			{slices.length === 0 ? (
				<C.Note>{text.empty}</C.Note>
			) : (
				<S.Layout>
					<S.Chart>
						<svg
							aria-label={`Pie: ${summary}`}
							height={SIZE}
							role="img"
							viewBox={`0 0 ${SIZE} ${SIZE}`}
							width={SIZE}
						>
							{wedges.map(({ end, index, slice, start }) => {
								const isFaded = hovered !== undefined && hovered !== index;
								const label = `${nameOf(slice)}: ${formatValue(slice.value)}, ${percent(slice.share, 1)}`;
								const shared = {
									'aria-label': label,
									fill: colorFor(index),
									onBlur: handleSliceLeave,
									onFocus: () => setHovered(index),
									onMouseEnter: () => setHovered(index),
									onMouseLeave: handleSliceLeave,
									opacity: isFaded ? 0.5 : 1,
									// The surface-coloured stroke is the 2px gap between slices.
									stroke: 'var(--color-surface)',
									strokeWidth: 2,
									tabIndex: 0,
								};

								return slices.length === 1 ? (
									<circle cx={CENTER} cy={CENTER} key={slice.key} r={RADIUS} {...shared} />
								) : (
									<path d={wedgePath(start, end)} key={slice.key} {...shared} />
								);
							})}
						</svg>
						{active && tooltipAt && (
							<C.Tooltip role="tooltip" style={{ left: tooltipAt.x, top: tooltipAt.y + 12 }}>
								<C.TooltipTitle>{nameOf(active.slice)}</C.TooltipTitle>
								<C.TooltipRow>
									<C.LineKey $color={colorFor(active.index)} />
									<strong>{formatValue(active.slice.value)}</strong>
									<span>{percent(active.slice.share, 1)}</span>
								</C.TooltipRow>
								{active.slice.folded && <S.Folded>{active.slice.folded.join(', ')}</S.Folded>}
							</C.Tooltip>
						)}
					</S.Chart>

					<S.Rows>
						{slices.map((slice, index) => (
							<S.Row
								$isActive={hovered === index}
								key={slice.key}
								onMouseEnter={() => setHovered(index)}
								onMouseLeave={handleSliceLeave}
								title={slice.folded?.join(', ')}
							>
								<C.Swatch $color={colorFor(index)} />
								<S.Name>{nameOf(slice)}</S.Name>
								<S.Value>{formatLegendValue(slice.value)}</S.Value>
								<S.Share>{percent(slice.share)}</S.Share>
							</S.Row>
						))}
					</S.Rows>
				</S.Layout>
			)}
		</C.Card>
	);
};
