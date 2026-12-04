import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, Easing, ViewStyle, LayoutChangeEvent } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Circle, Line } from 'react-native-svg';
import { theme } from '@/lib/theme';

// ---------- helpers ----------
function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], c = pts[i];
    const mx = (p.x + c.x) / 2;
    d += ` C ${mx} ${p.y}, ${mx} ${c.y}, ${c.x} ${c.y}`;
  }
  return d;
}

// ---------- Area / Line chart ----------
export function AreaChart({
  data, labels, height = 120, color = theme.colors.green,
  formatValue = (v: number) => String(v), showDots = true
}: {
  data: number[]; labels?: string[]; height?: number; color?: string;
  formatValue?: (v: number) => string; showDots?: boolean;
}) {
  const [w, setW] = useState(320);
  const anim = useRef(new Animated.Value(0)).current;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const pad = 8;
  const pts = data.map((v, i) => ({
    x: data.length === 1 ? w / 2 : pad + (i / (data.length - 1)) * (w - pad * 2),
    y: height - pad - ((v - min) / range) * (height - pad * 2 - 14)
  }));
  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1]?.x ?? 0} ${height} L ${pts[0]?.x ?? 0} ${height} Z`;

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [data.join(',')]);

  return (
    <View onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} style={{ height }}>
      <Animated.View style={{ flex: 1, opacity: anim, transform: [{ scaleY: anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
      <Svg width={w} height={height}>
        <Defs>
          <LinearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.28" />
            <Stop offset="1" stopColor={color} stopOpacity="0.02" />
          </LinearGradient>
        </Defs>
        {/* grid lines */}
        {[0.25, 0.5, 0.75].map(f => (
          <Line key={f} x1={0} x2={w} y1={height * f} y2={height * f} stroke={theme.colors.border} strokeWidth={0.6} strokeDasharray="3 4" />
        ))}
        <Path d={area} fill="url(#areaFill)" />
        <Path d={line} stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        {showDots && pts.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={i === pts.length - 1 ? 4 : 2.4} fill={i === pts.length - 1 ? color : '#fff'} stroke={color} strokeWidth={1.6} />
        ))}
      </Svg>
      </Animated.View>
      {labels && labels.length > 0 && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: -18 }}>
          {labels.map((l, i) => <Text key={i} style={{ fontSize: 9.5, color: theme.colors.muted, fontWeight: '600', flex: 1, textAlign: i === 0 ? 'left' : i === labels.length - 1 ? 'right' : 'center' }}>{l}</Text>)}
        </View>
      )}
      {data.length > 0 && (
        <View style={{ position: 'absolute', right: 0, top: 0, backgroundColor: color, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 }}>
          <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>{formatValue(data[data.length - 1] ?? 0)}</Text>
        </View>
      )}
    </View>
  );
}

// ---------- Bar chart ----------
export function BarChart({
  data, height = 140, color = theme.colors.green, formatValue = (v: number) => String(v)
}: {
  data: { label: string; value: number; color?: string; hint?: string }[];
  height?: number; color?: string; formatValue?: (v: number) => string;
}) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: height + 34 }}>
      {data.map((d, i) => (
        <AnimatedBar key={i} index={i} pct={d.value / max} height={height} fill={d.color ?? color} label={d.label} value={formatValue(d.value)} hint={d.hint} />
      ))}
    </View>
  );
}

function AnimatedBar({ index, pct, height, fill, label, value, hint }: any) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 600, delay: index * 90, easing: Easing.out(Easing.back(1.4)), useNativeDriver: false }).start();
  }, []);
  const h = anim.interpolate({ inputRange: [0, 1], outputRange: [4, Math.max(6, pct * height)] });
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 6 }}>
      <Text style={{ fontSize: 10, fontWeight: '800', color: theme.colors.forest }}>{value}</Text>
      <Animated.View style={{ width: '72%', maxWidth: 44, height: h, borderRadius: 8, backgroundColor: fill, justifyContent: 'flex-start' }}>
        <View style={{ flex: 1, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.22)' }} />
      </Animated.View>
      <Text style={{ fontSize: 9.5, color: theme.colors.muted, fontWeight: '700' }} numberOfLines={1}>{label}</Text>
      {!!hint && <Text style={{ fontSize: 8.5, color: theme.colors.muted }} numberOfLines={1}>{hint}</Text>}
    </View>
  );
}

// ---------- Donut chart ----------
export function DonutChart({
  segments, size = 140, thickness = 20, centerLabel, centerValue
}: {
  segments: { value: number; color: string; label?: string }[];
  size?: number; thickness?: number; centerLabel?: string; centerValue?: string;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={theme.colors.mintDeep} strokeWidth={thickness} fill="none" />
        {segments.filter(s => s.value > 0).map((s, i) => {
          const frac = s.value / total;
          const dash = `${frac * c} ${c}`;
          const offset = -acc * c;
          acc += frac;
          return <Circle key={i} cx={size / 2} cy={size / 2} r={r} stroke={s.color} strokeWidth={thickness} fill="none" strokeDasharray={dash} strokeDashoffset={offset} strokeLinecap="butt" />;
        })}
      </Svg>
      <View style={{ alignItems: 'center' }}>
        {!!centerValue && <Text style={{ fontSize: 24, fontWeight: '900', color: theme.colors.forest }}>{centerValue}</Text>}
        {!!centerLabel && <Text style={{ fontSize: 10, color: theme.colors.muted, fontWeight: '700' }}>{centerLabel}</Text>}
      </View>
    </View>
  );
}

export function DonutLegend({ segments }: { segments: { value: number; color: string; label: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <View style={{ gap: 8, flex: 1 }}>
      {segments.map((s, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: s.color }} />
          <Text style={{ flex: 1, fontSize: 12, color: theme.colors.text, fontWeight: '600' }} numberOfLines={1}>{s.label}</Text>
          <Text style={{ fontSize: 12, fontWeight: '800', color: theme.colors.forest }}>{s.value}</Text>
          <Text style={{ fontSize: 10, color: theme.colors.muted, width: 34, textAlign: 'right' }}>{Math.round((s.value / total) * 100)}%</Text>
        </View>
      ))}
    </View>
  );
}

// ---------- Sparkline (tiny inline trend) ----------
export function Sparkline({ data, width = 90, height = 30, color = theme.colors.green }: { data: number[]; width?: number; height?: number; color?: string }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const pts = data.map((v, i) => ({
    x: data.length === 1 ? width / 2 : (i / (data.length - 1)) * width,
    y: height - 3 - ((v - min) / range) * (height - 6)
  }));
  return (
    <Svg width={width} height={height}>
      <Path d={smoothPath(pts)} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" />
      <Circle cx={pts[pts.length - 1]?.x ?? 0} cy={pts[pts.length - 1]?.y ?? 0} r={2.6} fill={color} />
    </Svg>
  );
}

// ---------- Horizontal bar chart (comparison) ----------
export function HBarChart({
  data, rowHeight = 40, formatValue = (v: number) => String(v), color = theme.colors.green
}: {
  data: { label: string; sublabel?: string; value: number; color?: string; avatar?: React.ReactNode }[];
  rowHeight?: number; formatValue?: (v: number) => string; color?: string;
}) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <View style={{ gap: 12 }}>
      {data.map((d, i) => (
        <AnimatedHBar key={i} index={i} pct={d.value / max} rowHeight={rowHeight} fill={d.color ?? color}
          label={d.label} sublabel={d.sublabel} value={formatValue(d.value)} avatar={d.avatar} />
      ))}
    </View>
  );
}

function AnimatedHBar({ index, pct, rowHeight, fill, label, sublabel, value, avatar }: any) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 650, delay: index * 80, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, []);
  const w = anim.interpolate({ inputRange: [0, 1], outputRange: ['2%', `${Math.max(4, pct * 100)}%`] });
  return (
    <View style={{ gap: 5 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {avatar}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: theme.colors.text }} numberOfLines={1}>{label}</Text>
          {!!sublabel && <Text style={{ fontSize: 10.5, color: theme.colors.muted }} numberOfLines={1}>{sublabel}</Text>}
        </View>
        <Text style={{ fontSize: 13, fontWeight: '800', color: theme.colors.forest }}>{value}</Text>
      </View>
      <View style={{ height: rowHeight * 0.42, borderRadius: 8, backgroundColor: theme.colors.mintDeep, overflow: 'hidden', justifyContent: 'center' }}>
        <Animated.View style={{ height: '68%', borderRadius: 8, backgroundColor: fill, width: w, justifyContent: 'center', paddingLeft: 8 }}>
          <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>{Math.round(pct * 100)}%</Text>
        </Animated.View>
      </View>
    </View>
  );
}

// ---------- Grouped bar chart (target vs actual) ----------
export function GroupedBarChart({
  data, height = 150, formatValue = (v: number) => String(v)
}: {
  data: { label: string; actual: number; target: number }[];
  height?: number; formatValue?: (v: number) => string;
}) {
  const max = Math.max(...data.flatMap(d => [d.actual, d.target]), 1);
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 14, marginBottom: 8, paddingLeft: 26 }}>
        <LegendDot color={theme.colors.green} label="Collected" />
        <LegendDot color={theme.colors.orange} label="Target" />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12, height: height + 30 }}>
        {data.map((d, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%', gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 5, height }}>
              <GroupedBarAnim index={i} pct={d.actual / max} color={theme.colors.green} label={formatValue(d.actual)} />
              <GroupedBarAnim index={i + data.length} pct={d.target / max} color={theme.colors.orange} label={formatValue(d.target)} />
            </View>
            <Text style={{ fontSize: 9.5, color: theme.colors.muted, fontWeight: '700' }} numberOfLines={1}>{d.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ width: 9, height: 9, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ fontSize: 11, color: theme.colors.muted, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

function GroupedBarAnim({ index, pct, color, label }: any) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 550, delay: index * 60, easing: Easing.out(Easing.back(1.3)), useNativeDriver: false }).start();
  }, []);
  const h = anim.interpolate({ inputRange: [0, 1], outputRange: [4, Math.max(5, pct * 130)] });
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ fontSize: 8, fontWeight: '700', color: theme.colors.muted }} numberOfLines={1}>{label}</Text>
      <Animated.View style={{ width: 16, height: h, borderRadius: 5, backgroundColor: color }} />
    </View>
  );
}

// ---------- Historical + forecast line chart ----------
// history: solid line; forecast: dashed continuation + uncertainty band
export function ForecastChart({
  history, forecast, height = 190, color = theme.colors.green
}: {
  history: { label: string; value: number }[];
  forecast: { label: string; value: number; low: number; high: number }[];
  height?: number; color?: string;
}) {
  const [w, setW] = useState(340);
  const anim = useRef(new Animated.Value(0)).current;
  const all = [...history.map(h => h.value), ...forecast.flatMap(f => [f.value, f.low, f.high])];
  const max = Math.max(...all, 1);
  const min = Math.min(...all, 0);
  const range = max - min || 1;
  const padX = 6, padTop = 18, padBottom = 8;
  const innerH = height - padTop - padBottom;
  const total = history.length + forecast.length;
  const xAt = (i: number) => padX + (i / Math.max(1, total - 1)) * (w - padX * 2);
  const yAt = (v: number) => padTop + innerH - ((v - min) / range) * innerH;

  const histPts = history.map((h, i) => ({ x: xAt(i), y: yAt(h.value) }));
  const histLine = smoothPath(histPts);
  const lastHist = histPts[histPts.length - 1];
  const fcStartIdx = history.length - 1;
  const fcPts = forecast.map((f, i) => ({ x: xAt(fcStartIdx + 1 + i), y: yAt(f.value) }));
  const fcLine = lastHist ? `M ${lastHist.x} ${lastHist.y} ` + smoothPath(fcPts).replace(/^M[^C]*/, '') : '';
  // uncertainty band polygon
  const bandTop = forecast.map((f, i) => `${i === 0 ? 'M' : 'L'} ${xAt(fcStartIdx + 1 + i)} ${yAt(f.high)}`).join(' ');
  const band = `${bandTop} ${forecast.map((f, i) => `L ${xAt(fcStartIdx + 1 + (forecast.length - 1 - i))} ${yAt(forecast[forecast.length - 1 - i].low)}`).join(' ')} Z`;

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, []);

  const ticks = [0, 0.5, 1].map(f => min + range * f);
  return (
    <View onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} style={{ height }}>
      <Animated.View style={{ flex: 1, opacity: anim }}>
        <Svg width={w} height={height}>
          {ticks.map((t, i) => (
            <Line key={i} x1={0} x2={w} y1={yAt(t)} y2={yAt(t)} stroke={theme.colors.border} strokeWidth={0.6} strokeDasharray="3 4" />
          ))}
          {/* forecast band */}
          <Path d={band} fill={theme.colors.orange} opacity={0.12} />
          {/* historical solid line */}
          <Path d={histLine} stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          {/* forecast dashed line */}
          <Path d={fcLine} stroke={theme.colors.orange} strokeWidth={2.2} fill="none" strokeDasharray="6 5" strokeLinecap="round" />
          {/* forecast points */}
          {fcPts.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={3.4} fill={theme.colors.orange} />)}
          {/* transition marker */}
          {lastHist && (
            <>
              <Line x1={lastHist.x} x2={lastHist.x} y1={padTop - 4} y2={height - padBottom} stroke={theme.colors.muted} strokeWidth={1} strokeDasharray="2 3" />
              <Circle cx={lastHist.x} cy={lastHist.y} r={4} fill={color} stroke="#fff" strokeWidth={1.5} />
            </>
          )}
        </Svg>
      </Animated.View>
      {/* legend */}
      <View style={{ flexDirection: 'row', gap: 14, marginTop: 2 }}>
        <LegendDot color={color} label="Actual" />
        <LegendDot color={theme.colors.orange} label="Illustrative forecast" />
        <LegendDot color={theme.colors.orange + '33'} label="Uncertainty band" />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 }}>
        <Text style={{ fontSize: 9, color: theme.colors.muted, fontWeight: '600' }}>{history[0]?.label}</Text>
        <Text style={{ fontSize: 9, color: theme.colors.muted, fontWeight: '600' }}>Today</Text>
        <Text style={{ fontSize: 9, color: theme.colors.muted, fontWeight: '600' }}>{forecast[forecast.length - 1]?.label}</Text>
      </View>
    </View>
  );
}

// ---------- Stacked bar chart ----------
// rows: one bar per category; segments: {key,label,color,value}
export function StackedBarChart({
  rows, height = 190, formatValue = (v: number) => String(v)
}: {
  rows: { label: string; sublabel?: string; total: number; segments: { key: string; label: string; color: string; value: number }[] }[];
  height?: number; formatValue?: (v: number) => string;
}) {
  const max = Math.max(...rows.map(r => r.total), 1);
  return (
    <View style={{ gap: 14 }}>
      {rows.map((r, i) => {
        const pct = r.total / max;
        return (
          <AnimatedStackedRow key={i} index={i} pct={pct} height={height} row={r} formatValue={formatValue} />
        );
      })}
    </View>
  );
}

function AnimatedStackedRow({ index, pct, height, row, formatValue }: any) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 650, delay: index * 90, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, []);
  const w = anim.interpolate({ inputRange: [0, 1], outputRange: ['2%', `${Math.max(5, pct * 100)}%`] });
  const barH = Math.max(14, height * 0.5);
  return (
    <View style={{ gap: 5 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: theme.colors.text }} numberOfLines={1}>{row.label}</Text>
          {!!row.sublabel && <Text style={{ fontSize: 10, color: theme.colors.muted }}>{row.sublabel}</Text>}
        </View>
        <Text style={{ fontSize: 13, fontWeight: '800', color: theme.colors.forest }}>{formatValue(row.total)}</Text>
      </View>
      <View style={{ height: barH, borderRadius: 8, backgroundColor: theme.colors.mintDeep, overflow: 'hidden' }}>
        <Animated.View style={{ flexDirection: 'row', height: '100%', width: w, borderRadius: 8, overflow: 'hidden' }}>
          {row.segments.filter((s: any) => s.value > 0).map((s: any, j: number) => (
            <View key={s.key} style={{ flex: s.value, backgroundColor: s.color, justifyContent: 'center', alignItems: 'center', minWidth: s.value / row.total * 100 > 8 ? undefined : 0 }}>
              {s.value / row.total > 0.09 && <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800' }}>{s.value}</Text>}
            </View>
          ))}
        </Animated.View>
      </View>
    </View>
  );
}
