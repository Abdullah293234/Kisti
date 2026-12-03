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
