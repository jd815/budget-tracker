import { useMemo, useState } from 'react';

import type { Shown } from 'Utils/shown';

import * as C from 'Components/ChartCard/ChartCard.styles';
import { useAppState } from 'Context/AppStateContext';
import { useElementWidth } from 'Hooks/useElementWidth';
import { NumberCell, Table } from 'Styles/primitives';
import { chartColors, colors } from 'Styles/tokens';
import { formatMoney } from 'Utils/formatMoney';
import { chartMonths, monthlyTotals, type MonthTotal } from 'Utils/monthlyTotals';
import { monthLabel } from 'Utils/period';

const HEIGHT = 240;
const MARGIN = { bottom: 28, left: 52, right: 8, top: 12 };
const MAX_BAR = 24;
const BAR_GAP = 2;
const MIN_LABEL_SPACE = 46;

const compact = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1, notation: 'compact' });

/** A round step so the y-axis reads 0 / 50K / 100K, never 0 / 43,117. */
const niceStep = (max: number, ticks: number): number => {
	const raw = max / ticks;
	const magnitude = 10 ** Math.floor(Math.log10(raw));
	const steps = [1, 2, 2.5, 5, 10].map((factor) => factor * magnitude);

	return steps.find((step) => step >= raw) ?? raw;
};

/** A column with a 4px rounded data end and a square foot on the baseline. */
const columnPath = (x: number, y: number, width: number, height: number): string => {
	if (height <= 0) {
		return '';
	}

	const r = Math.min(4, width / 2, height);

	return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`;
};

const shortMonth = (month: string, showYear: boolean): string => {
	const [year = '', monthNumber = '1'] = month.split('-');
	const name = new Date(Date.UTC(Number(year), Number(monthNumber) - 1, 1)).toLocaleString('en-GB', {
		month: 'short',
		timeZone: 'UTC',
	});

	return showYear ? `${name} ’${year.slice(2)}` : name;
};

type Props = { transactions: Shown[] };

/** Spending against income for each calendar month, as paired columns on one axis. */
export const MonthlyChart = ({ transactions }: Props) => {
	const { custom, displayCurrency, period, today } = useAppState();
	const [containerRef, width] = useElementWidth<HTMLDivElement>();
	const [hovered, setHovered] = useState<number>();
	const [isTable, setIsTable] = useState(false);
	const money = (amount: number) => formatMoney(amount, displayCurrency);

	const { focus, isWidened, months } = useMemo(
		() => chartMonths({ custom, dates: transactions.map((transaction) => transaction.date), period, today }),
		[custom, period, today, transactions],
	);
	const data = useMemo(() => monthlyTotals(transactions, months), [months, transactions]);

	const innerWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
	const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
	const largest = Math.max(1, ...data.flatMap((month) => [month.income, month.spent]));
	const step = niceStep(largest, 4);
	const yMax = Math.ceil(largest / step) * step;
	const ticks = Array.from({ length: Math.round(yMax / step) + 1 }, (_, index) => index * step);
	const y = (value: number) => MARGIN.top + innerHeight - (value / yMax) * innerHeight;
	const band = data.length > 0 ? innerWidth / data.length : innerWidth;
	const barWidth = Math.max(2, Math.min(MAX_BAR, (band * 0.72 - BAR_GAP) / 2));
	const labelEvery = Math.max(1, Math.ceil(MIN_LABEL_SPACE / band));
	const groupLeft = (index: number) => MARGIN.left + index * band + (band - (2 * barWidth + BAR_GAP)) / 2;

	const tooltipMonth: MonthTotal | undefined = hovered === undefined ? undefined : data[hovered];
	const tooltipLeft =
		hovered === undefined ? 0 : Math.min(Math.max(groupLeft(hovered) + barWidth, 90), Math.max(90, width - 90));

	const handleViewToggle = () => setIsTable(!isTable);
	const handleBandLeave = () => setHovered(undefined);

	return (
		<C.Card aria-label="Spending vs income per month">
			<C.Head>
				<h2>Spending vs income per month</h2>
				<C.Toggle>
					<C.ToggleButton aria-pressed={!isTable} onClick={handleViewToggle} type="button">
						Chart
					</C.ToggleButton>
					<C.ToggleButton aria-pressed={isTable} onClick={handleViewToggle} type="button">
						Table
					</C.ToggleButton>
				</C.Toggle>
			</C.Head>
			<C.Note>
				{isWidened && focus
					? `12 months to ${monthLabel(focus)}, with ${monthLabel(focus)} highlighted. `
					: 'Each calendar month in the selected period. '}
				Savings and own transfers aren&apos;t counted.
			</C.Note>

			{isTable ? (
				<Table>
					<thead>
						<tr>
							<th>Month</th>
							<th>Spent</th>
							<th>Income</th>
							<th>Net</th>
						</tr>
					</thead>
					<tbody>
						{data.map((month) => (
							<tr key={month.month}>
								<td>{monthLabel(month.month)}</td>
								<NumberCell>{money(month.spent)}</NumberCell>
								<NumberCell>{money(month.income)}</NumberCell>
								<NumberCell $tone={month.income - month.spent < 0 ? 'out' : 'in'}>
									{money(month.income - month.spent)}
								</NumberCell>
							</tr>
						))}
					</tbody>
				</Table>
			) : (
				<>
					<C.Legend>
						<C.LegendItem>
							<C.Swatch $color={chartColors.income} />
							Income
						</C.LegendItem>
						<C.LegendItem>
							<C.Swatch $color={chartColors.spent} />
							Spent
						</C.LegendItem>
					</C.Legend>
					<div ref={containerRef} style={{ position: 'relative' }}>
						<svg aria-label="Monthly spending and income columns" height={HEIGHT} role="img" width={width}>
							{ticks.map((tick) => (
								<g key={tick}>
									<line
										stroke={chartColors.grid}
										x1={MARGIN.left}
										x2={width - MARGIN.right}
										y1={y(tick)}
										y2={y(tick)}
									/>
									<text
										dominantBaseline="middle"
										fill={colors.muted}
										fontSize="11"
										textAnchor="end"
										x={MARGIN.left - 8}
										y={y(tick)}
									>
										{compact.format(tick)}
									</text>
								</g>
							))}
							{data.map((month, index) => {
								const left = groupLeft(index);
								const isDimmed = isWidened && focus !== undefined && month.month !== focus;
								const showLabel = index % labelEvery === 0;

								return (
									<g key={month.month} opacity={isDimmed ? 0.45 : 1}>
										<path
											d={columnPath(left, y(month.income), barWidth, y(0) - y(month.income))}
											fill={chartColors.income}
										/>
										<path
											d={columnPath(
												left + barWidth + BAR_GAP,
												y(month.spent),
												barWidth,
												y(0) - y(month.spent),
											)}
											fill={chartColors.spent}
										/>
										{showLabel && (
											<text
												fill={colors.muted}
												fontSize="11"
												textAnchor="middle"
												x={left + barWidth + BAR_GAP / 2}
												y={HEIGHT - 8}
											>
												{shortMonth(month.month, index === 0 || month.month.endsWith('-01'))}
											</text>
										)}
										{/* The whole month's band is the hover/focus target, not just the 2 thin columns. */}
										<rect
											aria-label={`${monthLabel(month.month)}: spent ${money(month.spent)}, income ${money(month.income)}`}
											fill="transparent"
											height={innerHeight}
											onBlur={handleBandLeave}
											onFocus={() => setHovered(index)}
											onMouseEnter={() => setHovered(index)}
											onMouseLeave={handleBandLeave}
											tabIndex={0}
											width={band}
											x={MARGIN.left + index * band}
											y={MARGIN.top}
										/>
									</g>
								);
							})}
							<line
								stroke={colors.border}
								x1={MARGIN.left}
								x2={width - MARGIN.right}
								y1={y(0)}
								y2={y(0)}
							/>
						</svg>
						{tooltipMonth && (
							<C.Tooltip role="tooltip" style={{ left: tooltipLeft, top: 0 }}>
								<C.TooltipTitle>{monthLabel(tooltipMonth.month)}</C.TooltipTitle>
								<C.TooltipRow>
									<C.LineKey $color={chartColors.income} />
									<strong>{money(tooltipMonth.income)}</strong>
									<span>income</span>
								</C.TooltipRow>
								<C.TooltipRow>
									<C.LineKey $color={chartColors.spent} />
									<strong>{money(tooltipMonth.spent)}</strong>
									<span>spent</span>
								</C.TooltipRow>
								<C.TooltipRow>
									<C.LineKey $color="transparent" />
									<strong>{money(tooltipMonth.income - tooltipMonth.spent)}</strong>
									<span>net</span>
								</C.TooltipRow>
							</C.Tooltip>
						)}
					</div>
				</>
			)}
		</C.Card>
	);
};
