import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Path, Rect, Line, Circle, Text as SvgText } from 'react-native-svg';

export type LineChartTheme = {
  background?: string;
  grid?: string;
  midline?: string;
  text?: string;
  lineUp?: string;
  lineDown?: string;
};

export type MidlineMode = 'mid' | 'baselineFirst';

export type ValueFormatter = (v: number) => string;

export type LineSeries = {
  /** 多序列 key（用于稳定渲染） */
  key: string;
  /** 序列数据（number[]） */
  data: number[];
  /** 显式指定折线颜色 */
  stroke?: string;
  /** label 用于图例 */
  label?: string;
};

export type LineChartProps = {
  /** 单序列（兼容旧用法） */
  data?: number[];
  /** 多序列（用于对比视图） */
  series?: LineSeries[];

  width: number;
  height: number;

  /** 主题色（建议直接从 App theme 传入） */
  theme?: LineChartTheme;
  /** 上涨/下跌，用于决定折线颜色（当 stroke 未显式传入时生效） */
  trend?: 'up' | 'down';

  /** 显式指定折线颜色（优先级高于 theme+trend） */
  stroke?: string;
  strokeWidth?: number;

  /** 0~1，线下渐变填充透明度 */
  fillOpacity?: number;

  /** 内边距（图表四周留白），也可分别传入 */
  padding?: number;
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingBottom?: number;

  /** 网格线 */
  showGrid?: boolean;
  gridLines?: number;

  /** 参考线 */
  showMidline?: boolean;
  midlineMode?: MidlineMode;

  /** marker */
  showExtrema?: boolean;
  showLastPoint?: boolean;
  markerRadius?: number;
  markerStrokeWidth?: number;

  /** 文本标签 */
  showExtremaLabel?: boolean;
  showLastPointLabel?: boolean;
  showBaselineLabel?: boolean;
  baselineLabelPrefix?: string;
  fontSize?: number;
  valueFormatter?: ValueFormatter;

  /** 强制显示一个最小的 Y 范围，避免数据几乎水平时看起来像一条直线贴边 */
  minYRange?: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function buildLinePath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    d += ` L ${points[i].x} ${points[i].y}`;
  }
  return d;
}

function estimateTextWidth(text: string, fontSize: number) {
  // 简易估算：对齐体验足够好（避免引入额外测量依赖）
  return Math.max(18, text.length * fontSize * 0.62);
}

function computeLabelPlacement(params: {
  x: number;
  y: number;
  text: string;
  fontSize: number;
  offset: number;
  bounds: { left: number; right: number; top: number; bottom: number };
  prefer: 'above' | 'below';
}) {
  const { x, y, text, fontSize, offset, bounds, prefer } = params;

  const w = estimateTextWidth(text, fontSize);
  const halfW = w / 2;

  let tx = x;

  // 左右翻转/钳制：如果太靠边，就把锚点移动到边界内
  tx = clamp(tx, bounds.left + halfW, bounds.right - halfW);

  // 上下翻转：优先在上方/下方显示，若越界则翻转
  const aboveY = y - offset;
  const belowY = y + offset + fontSize;

  let ty: number;
  if (prefer === 'above') {
    ty = aboveY;
    if (ty < bounds.top + fontSize) ty = belowY;
  } else {
    ty = belowY;
    if (ty > bounds.bottom) ty = aboveY;
  }

  // 再次钳制，避免极端情况
  ty = clamp(ty, bounds.top + fontSize, bounds.bottom);

  return { x: tx, y: ty };
}

export function LineChart({
  data,
  series,
  width,
  height,

  theme,
  trend = 'up',

  stroke,
  strokeWidth = 2,
  fillOpacity = 0.12,

  padding = 10,
  paddingLeft,
  paddingRight,
  paddingTop,
  paddingBottom,

  showGrid = true,
  gridLines = 4,

  showMidline = true,
  midlineMode = 'baselineFirst',

  showExtrema = true,
  showLastPoint = true,
  markerRadius = 3.5,
  markerStrokeWidth = 2,

  showExtremaLabel = true,
  showLastPointLabel = true,
  showBaselineLabel = true,
  baselineLabelPrefix = 'Base: ',
  fontSize = 11,
  valueFormatter,

  minYRange = 1e-6,
}: LineChartProps) {
  // 处理单序列/多序列的兼容逻辑
  const normalizedSeries = useMemo<LineSeries[]>(() => {
    if (series) return series;
    if (data) return [{ key: 'single', data: data.filter((x) => Number.isFinite(x)) }];
    return [];
  }, [data, series]);

  // 默认颜色组（可扩展）
  const defaultColors = useMemo(
    () => [
      '#3b82f6', // blue-500
      '#ef4444', // red-500
      '#10b981', // emerald-500
      '#f59e0b', // amber-500
      '#8b5cf6', // violet-500
    ],
    []
  );

  // 确保每个序列都有颜色
  const coloredSeries = useMemo(
    () =>
      normalizedSeries.map((s, i) => ({
        ...s,
        stroke: s.stroke || defaultColors[i % defaultColors.length],
        label: s.label || `Series ${i + 1}`,
      })),
    [normalizedSeries, defaultColors]
  );

  // 合并所有序列数据用于计算Y轴范围
  const allDataPoints = useMemo(
    () => coloredSeries.flatMap((s) => s.data),
    [coloredSeries]
  );

  const resolvedPadding = useMemo(() => {
    const pl = paddingLeft ?? padding;
    const pr = paddingRight ?? padding;
    const pt = paddingTop ?? padding;
    const pb = paddingBottom ?? padding;
    return { pl, pr, pt, pb };
  }, [padding, paddingLeft, paddingRight, paddingTop, paddingBottom]);

  const resolvedStroke = useMemo(() => {
    if (stroke) return stroke;
    if (trend === 'down') return theme?.lineDown ?? '#EF4444';
    return theme?.lineUp ?? '#22C55E';
  }, [stroke, trend, theme?.lineDown, theme?.lineUp]);

  const colors = useMemo(() => {
    return {
      background: theme?.background ?? 'transparent',
      grid: theme?.grid ?? 'rgba(148,163,184,0.25)',
      midline: theme?.midline ?? 'rgba(148,163,184,0.35)',
      text: theme?.text ?? 'rgba(148,163,184,0.9)',
    };
  }, [theme?.background, theme?.grid, theme?.midline, theme?.text]);

  const formatValue: ValueFormatter = useMemo(() => {
    return valueFormatter ?? ((v) => String(v));
  }, [valueFormatter]);

  const computed = useMemo(() => {
    if (allDataPoints.length < 2) {
      return {
        min: 0,
        max: 0,
        range: 0,
        seriesPts: [] as Array<{ key: string; pts: Array<{ x: number; y: number; v: number }>; lineD: string; areaD: string; stroke: string }>,
        bottomY: 0,
        innerW: 0,
        innerH: 0,
        midY: 0,
      };
    }

    const min = Math.min(...allDataPoints);
    const max = Math.max(...allDataPoints);

    // 避免 max===min 时除以 0
    const range = Math.max(max - min, minYRange);

    const innerW = Math.max(0, width - resolvedPadding.pl - resolvedPadding.pr);
    const innerH = Math.max(0, height - resolvedPadding.pt - resolvedPadding.pb);

    const bottomY = resolvedPadding.pt + innerH;

    const seriesPts = coloredSeries
      .map((s) => {
        const clean = s.data.filter((x) => Number.isFinite(x));
        if (clean.length < 2) return null;

        const pts = clean.map((v, i) => {
          const t = clean.length === 1 ? 0 : i / (clean.length - 1);
          const x = resolvedPadding.pl + innerW * t;
          // y 越大越靠下，所以要反转
          const y = resolvedPadding.pt + innerH * (1 - (v - min) / range);
          return { x, y, v };
        });

        const lineD = buildLinePath(pts);
        const first = pts[0];
        const last = pts[pts.length - 1];
        const areaD = `${lineD} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`;

        return {
          key: s.key,
          pts,
          lineD,
          areaD,
          stroke: s.stroke!,
        };
      })
      .filter(Boolean) as Array<{
      key: string;
      pts: Array<{ x: number; y: number; v: number }>;
      lineD: string;
      areaD: string;
      stroke: string;
    }>;

    // 参考线：默认首点为基准（0%线的视觉参考）
    const baseline = seriesPts[0]?.pts?.[0]?.v ?? min;
    const midValue = midlineMode === 'baselineFirst' ? baseline : (min + max) / 2;
    const midY = resolvedPadding.pt + innerH * (1 - (midValue - min) / range);

    return {
      min,
      max,
      range,
      seriesPts,
      bottomY,
      innerW,
      innerH,
      midY,
    };
  }, [coloredSeries, allDataPoints, width, height, resolvedPadding, minYRange, midlineMode]);

  if (allDataPoints.length < 2 || computed.seriesPts.length === 0) {
    return <View style={{ width, height }} />;
  }

  // 生成稳定 id，避免多实例冲突
  const gradientId = useMemo(() => {
    const seed = clamp(Math.floor(width * 1000 + height * 10 + strokeWidth * 100), 1, 9_999_999);
    return `lineChartGradient_${seed}`;
  }, [width, height, strokeWidth]);

  // 多序列模式下：极值/末点 marker 只针对第一条序列（保持组件行为稳定且不显得过于拥挤）
  const primary = computed.seriesPts[0];
  const primaryPts = primary.pts;
  let maxIndex = 0;
  let minIndex = 0;
  for (let i = 1; i < primaryPts.length; i++) {
    if (primaryPts[i].v > primaryPts[maxIndex].v) maxIndex = i;
    if (primaryPts[i].v < primaryPts[minIndex].v) minIndex = i;
  }
  const maxPt = primaryPts[maxIndex];
  const minPt = primaryPts[minIndex];
  const lastPt = primaryPts[primaryPts.length - 1];

  const labelOffset = 8;
  const labelBounds = {
    left: resolvedPadding.pl,
    right: width - resolvedPadding.pr,
    top: resolvedPadding.pt,
    bottom: height - resolvedPadding.pb,
  };

  const maxText = formatValue(maxPt.v);
  const minText = formatValue(minPt.v);
  const lastText = formatValue(lastPt.v);
  const baselineText = formatValue(primaryPts[0].v);

  // 计算标签位置（带防遮挡）
  const maxLabel = computeLabelPlacement({
    x: maxPt.x,
    y: maxPt.y,
    text: maxText,
    fontSize,
    offset: labelOffset,
    bounds: labelBounds,
    prefer: 'above',
  });

  const minLabel = computeLabelPlacement({
    x: minPt.x,
    y: minPt.y,
    text: minText,
    fontSize,
    offset: labelOffset,
    bounds: labelBounds,
    prefer: 'below',
  });

  // 最后一个点的标签位置（优先显示在右侧，空间不足则显示在左侧）
  const lastLabel = computeLabelPlacement({
    x: lastPt.x + 4, // 稍微偏右一点
    y: lastPt.y,
    text: lastText,
    fontSize,
    offset: labelOffset,
    bounds: {
      ...labelBounds,
      left: lastPt.x - 20, // 允许向左溢出，但不要超过上一个点
    },
    prefer: 'above',
  });

  // 基准线标签（显示在左侧）
  const baselineLabelX = resolvedPadding.pl + 4;
  const baselineLabelY = computed.midY - 4; // 稍微偏上一点

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        {/* background */}
        {colors.background !== 'transparent' ? (
          <Rect x={0} y={0} width={width} height={height} fill={colors.background} rx={12} ry={12} />
        ) : null}

        <Defs>
          {computed.seriesPts.map((s) => (
            <LinearGradient key={`grad-${s.key}`} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={s.stroke} stopOpacity={fillOpacity} />
              <Stop offset="1" stopColor={s.stroke} stopOpacity={0} />
            </LinearGradient>
          ))}
        </Defs>

        {/* grid */}
        {showGrid
          ? Array.from({ length: Math.max(0, gridLines) }).map((_, idx) => {
              const t = (idx + 1) / (gridLines + 1);
              const y = resolvedPadding.pt + computed.innerH * t;
              return (
                <Line
                  key={`grid_${idx}`}
                  x1={resolvedPadding.pl}
                  x2={width - resolvedPadding.pr}
                  y1={y}
                  y2={y}
                  stroke={colors.grid}
                  strokeWidth={1}
                />
              );
            })
          : null}

        {/* reference line */}
        {showMidline ? (
          <Line
            x1={resolvedPadding.pl}
            x2={width - resolvedPadding.pr}
            y1={computed.midY}
            y2={computed.midY}
            stroke={colors.midline}
            strokeWidth={1}
          />
        ) : null}

        {/* areas */}
        {computed.seriesPts.map((s) => (
          <Path key={`area-${s.key}`} d={s.areaD} fill={`url(#grad-${s.key})`} />
        ))}

        {/* lines */}
        {computed.seriesPts.map((s) => (
          <Path
            key={`line-${s.key}`}
            d={s.lineD}
            fill="none"
            stroke={s.stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}

        {/* extrema markers + labels */}
        {showExtrema ? (
          <>
            {/* max */}
            <Circle
              cx={maxPt.x}
              cy={maxPt.y}
              r={markerRadius}
              fill={colors.background === 'transparent' ? '#00000000' : colors.background}
              stroke={resolvedStroke}
              strokeWidth={markerStrokeWidth}
            />
            {/* min */}
            <Circle
              cx={minPt.x}
              cy={minPt.y}
              r={markerRadius}
              fill={colors.background === 'transparent' ? '#00000000' : colors.background}
              stroke={resolvedStroke}
              strokeWidth={markerStrokeWidth}
            />

            {showExtremaLabel ? (
              <>
                <SvgText
                  x={maxLabel.x}
                  y={maxLabel.y}
                  fill={colors.text}
                  fontSize={fontSize}
                  fontWeight="600"
                  textAnchor="middle"
                >
                  {maxText}
                </SvgText>
                <SvgText
                  x={minLabel.x}
                  y={minLabel.y}
                  fill={colors.text}
                  fontSize={fontSize}
                  fontWeight="600"
                  textAnchor="middle"
                >
                  {minText}
                </SvgText>
              </>
            ) : null}
          </>
        ) : null}

        {/* last point marker */}
        {showLastPoint ? (
          <Circle
            cx={lastPt.x}
            cy={lastPt.y}
            r={markerRadius + 0.5}
            fill={resolvedStroke}
            stroke={colors.background === 'transparent' ? '#00000000' : colors.background}
            strokeWidth={markerStrokeWidth}
          />
        ) : null}
      </Svg>
    </View>
  );
}
