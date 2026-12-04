import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BRANCH_HISTORY, forecastNext, collectionInsights } from '@/lib/fieldData';
import { theme, formatMoney } from '@/lib/theme';
import { ScrollScreen, Header, Card, Stat, Badge, FadeIn } from '@/components/UI';
import { BarChart, ForecastChart } from '@/components/charts';

export default function Forecast() {
  const history12 = BRANCH_HISTORY.slice(-12);
  const fc = useMemo(() => forecastNext(BRANCH_HISTORY, 3), []);
  const insights = useMemo(() => collectionInsights(BRANCH_HISTORY), []);
  const lastActual = BRANCH_HISTORY[BRANCH_HISTORY.length - 1];
  const nextMonth = fc.points[0];
  const avg = insights.overallAvg;
  const yoy = history12.length >= 2 ? Math.round(((history12[history12.length - 1].collected - history12[0].collected) / history12[0].collected) * 100) : 0;
  const bestHist = [...history12].sort((a, b) => b.collected - a.collected)[0];
  const worstHist = [...history12].sort((a, b) => a.collected - b.collected)[0];

  const histChart = history12.map(h => ({ label: h.label, month: h.month, value: h.collected }));
  const histLine = history12.map(h => ({ label: h.label, value: h.collected }));

  return (
    <ScrollScreen>
      <Header title="Collection forecast" subtitle="Historical analysis and an illustrative forecast for the branch." />

      {/* A. Historical monthly collection — bar chart */}
      <FadeIn>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Historical monthly collection</Text>
          <Badge status="active" label="Last 12 months" />
        </View>
        <BarChart data={histChart.map(h => ({ label: h.label.split(' ')[0], value: h.value / 1000, color: h.month === lastActual?.month ? theme.colors.orange : theme.colors.green }))} height={130} formatValue={v => `৳${Math.round(v)}k`} />
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <LegendSwatch color={theme.colors.green} label="Collected" />
          <LegendSwatch color={theme.colors.orange} label="Current month" />
        </View>
      </Card>
      </FadeIn>

      {/* B. Trend + forecast */}
      <FadeIn delay={80}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Trend + early forecast</Text>
          <Badge status="under_review" label="Illustrative forecast" />
        </View>
        <ForecastChart
          history={histLine}
          forecast={fc.points.map(p => ({ label: p.label, value: p.value, low: p.low, high: p.high }))}
          height={200}
        />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
          {fc.points.map(p => (
            <View key={p.month} style={{ flex: 1, backgroundColor: theme.colors.orangeSoft, borderRadius: 10, padding: 8, alignItems: 'center' }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: theme.colors.warning }}>{p.label}</Text>
              <Text style={{ fontSize: 13, fontWeight: '900', color: theme.colors.forest }}>{formatMoney(p.value)}</Text>
              <Text style={{ fontSize: 9, color: theme.colors.muted }}>range {formatMoney(p.low)}–{formatMoney(p.high)}</Text>
            </View>
          ))}
        </View>
      </Card>
      </FadeIn>

      {/* C. Forecast summary cards */}
      <FadeIn delay={140}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <View style={{ width: '48%' }}><Stat label="Next month (fcst)" value={nextMonth ? formatMoney(nextMonth.value) : '—'} hint={insights.nextDeltaPct >= 0 ? `+${insights.nextDeltaPct}% vs last month` : `${insights.nextDeltaPct}% vs last month`} tone="orange" icon="trending-up-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Expected high month" value={bestHist ? bestHist.label : '—'} hint={bestHist ? formatMoney(bestHist.collected) : undefined} tone="green" icon="arrow-up-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Expected low month" value={worstHist ? worstHist.label : '—'} hint={worstHist ? formatMoney(worstHist.collected) : undefined} tone="red" icon="arrow-down-outline" /></View>
        <View style={{ width: '48%' }}><Stat label="Avg / month" value={formatMoney(Math.round(avg))} hint={yoy !== 0 ? `${yoy > 0 ? '+' : ''}${yoy}% vs period start` : '24-month average'} tone="blue" icon="analytics-outline" /></View>
      </View>
      </FadeIn>

      {/* D. Seasonal insights */}
      <FadeIn delay={200}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="sparkles-outline" size={18} color={theme.colors.green} />
          <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Seasonal pattern insights</Text>
        </View>
        <Insight icon="trending-up-outline" color={theme.colors.green} text={`Collections tend to peak around ${insights.highMonths.join(', ')} based on the last 24 months.`} />
        <Insight icon="trending-down-outline" color={theme.colors.orange} text={`Collections were relatively lower around ${insights.lowMonths.join(', ')}.`} />
        <Insight icon="calendar-outline" color={theme.colors.info} text={insights.nextDeltaPct >= 0
          ? `Next month is forecast to show a moderate ${insights.nextDeltaPct}% increase over ${lastActual?.label}.`
          : `Next month is forecast to dip ${Math.abs(insights.nextDeltaPct)}% vs ${lastActual?.label} — plan field visits accordingly.`} />
      </Card>
      </FadeIn>

      {/* E. Historical data table */}
      <FadeIn delay={260}>
      <Card>
        <Text style={{ fontWeight: '800', color: theme.colors.forest, fontSize: 15 }}>Historical detail</Text>
        <View style={{ flexDirection: 'row', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: theme.colors.hairline }}>
          <Text style={{ flex: 1.4, fontSize: 11, fontWeight: '800', color: theme.colors.muted }}>MONTH</Text>
          <Text style={{ flex: 1, fontSize: 11, fontWeight: '800', color: theme.colors.muted, textAlign: 'right' }}>COLLECTED</Text>
          <Text style={{ flex: 0.9, fontSize: 11, fontWeight: '800', color: theme.colors.muted, textAlign: 'right' }}>VS TARGET</Text>
        </View>
        {[...history12].reverse().map(h => {
          const pct = h.target > 0 ? Math.round((h.collected / h.target) * 100) : 0;
          const tone = pct >= 100 ? theme.colors.green : pct >= 85 ? theme.colors.orange : theme.colors.danger;
          return (
            <View key={h.month} style={{ flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: theme.colors.hairline, alignItems: 'center' }}>
              <Text style={{ flex: 1.4, fontSize: 13, fontWeight: '700', color: theme.colors.text }}>{h.label}</Text>
              <Text style={{ flex: 1, fontSize: 13, fontWeight: '800', color: theme.colors.forest, textAlign: 'right' }}>{formatMoney(h.collected)}</Text>
              <View style={{ flex: 0.9, alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: tone }}>{pct}%</Text>
                <Text style={{ fontSize: 9.5, color: theme.colors.muted }}>{h.collections} collections</Text>
              </View>
            </View>
          );
        })}
      </Card>
      </FadeIn>

      {/* F. Methodology */}
      <FadeIn delay={320}>
      <Card style={{ borderColor: theme.colors.warning + '44', backgroundColor: theme.colors.warningSoft + '55' }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Ionicons name="information-circle-outline" size={20} color={theme.colors.warning} style={{ marginTop: 1 }} />
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={{ fontWeight: '800', color: theme.colors.warning, fontSize: 14 }}>How the forecast is calculated</Text>
            <Text style={{ color: theme.colors.text, fontSize: 12, lineHeight: 18 }}>{fc.method}</Text>
            <Text style={{ color: theme.colors.muted, fontSize: 11, lineHeight: 16 }}>Forecast values are illustrative only and are not guaranteed future collections. They are intended to help branch planning, not replace field verification.</Text>
          </View>
        </View>
      </Card>
      </FadeIn>
    </ScrollScreen>
  );
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ fontSize: 11, color: theme.colors.muted, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

function Insight({ icon, color, text }: { icon: keyof typeof Ionicons.glyphMap; color: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 7 }}>
      <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: color + '18', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={15} color={color} />
      </View>
      <Text style={{ flex: 1, color: theme.colors.text, fontSize: 12.5, lineHeight: 18, paddingTop: 5 }}>{text}</Text>
    </View>
  );
}
