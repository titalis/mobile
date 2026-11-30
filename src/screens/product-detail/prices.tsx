import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { formatPrice } from '@/lib/format';
import { pastelFor } from '@/lib/product';
import type { SummaryOffer } from '@/lib/product-summary';
import { fonts, radius, spacing, tabularNums, useColors } from '@/theme';

/** "Coto", "Test": the backend may send a store name in lowercase. */
export function storeName(provider: string) {
  return provider.charAt(0).toUpperCase() + provider.slice(1);
}

/** "$ 5.250", or "$ 2.600 / kg" for weighable products. */
export function offerPrice(offer: SummaryOffer, weighable: boolean) {
  return `${formatPrice(offer.price, offer.currency)}${weighable ? ' / kg' : ''}`;
}

/**
 * Every store's price, cheapest first, with "Best price" or "+N% more", and
 * the saving line under them. Source: "Product detail · prices by store".
 */
export function Prices({ offers, weighable }: { offers: SummaryOffer[]; weighable: boolean }) {
  const colors = useColors();
  const sorted = [...offers].sort((a, b) => a.price - b.price);
  const lowest = sorted[0];
  const highest = sorted.at(-1);
  const compare = sorted.length > 1;

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <ThemedText variant="titleMedium" accessibilityRole="header" style={styles.bold}>
          Prices
        </ThemedText>
        {sorted.length > 0 ? (
          <ThemedText variant="bodyMedium" color="onSurfaceVariant">
            {sorted.length} {sorted.length === 1 ? 'store' : 'stores'}
          </ThemedText>
        ) : null}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        {sorted.length === 0 ? (
          <ThemedText variant="bodyLarge" color="onSurfaceVariant" style={styles.empty}>
            No price yet
          </ThemedText>
        ) : (
          sorted.map((offer, index) => {
            const best = index === 0;
            const more = Math.round((offer.price / lowest.price - 1) * 100);
            const pastel = pastelFor(offer.providerSlug || offer.provider);
            const name = storeName(offer.provider);
            const tag = !compare ? null : best ? 'Best price' : `+${more}% more`;
            return (
              <View
                key={offer.providerSlug || offer.provider}
                accessible
                accessibilityLabel={`${name}, ${offerPrice(offer, weighable)}${tag ? `, ${tag}` : ''}`}
                style={[styles.row, index > 0 && { borderTopWidth: 1, borderTopColor: colors.surfaceContainer }]}
              >
                <View style={[styles.avatar, { backgroundColor: pastel.background }]}>
                  <ThemedText variant="titleMedium" style={[styles.bold, { color: pastel.ink }]}>
                    {name.charAt(0)}
                  </ThemedText>
                </View>
                <ThemedText variant="titleMedium" style={styles.flex} numberOfLines={1}>
                  {name}
                </ThemedText>
                <View style={styles.amount}>
                  <ThemedText variant="titleLarge" style={[styles.bold, tabularNums]}>
                    {offerPrice(offer, weighable)}
                  </ThemedText>
                  {tag && best ? (
                    <View style={[styles.bestTag, { backgroundColor: colors.primaryContainer }]}>
                      <ThemedText variant="labelMedium" color="onPrimaryContainer">
                        {tag}
                      </ThemedText>
                    </View>
                  ) : tag ? (
                    <ThemedText variant="titleSmall" color="tertiary" style={tabularNums}>
                      {tag}
                    </ThemedText>
                  ) : null}
                </View>
              </View>
            );
          })
        )}
      </View>

      {compare && highest ? (
        <ThemedText variant="bodyMedium" color="onSurfaceVariant" style={styles.saving}>
          Buying at {storeName(lowest.provider)} saves {formatPrice(highest.price - lowest.price, lowest.currency)} vs
          the highest price.
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: spacing.xs,
  },
  bold: {
    fontFamily: fonts.bold,
  },
  card: {
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
  },
  empty: {
    paddingVertical: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 72,
    paddingVertical: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  amount: {
    alignItems: 'flex-end',
    gap: 2,
  },
  bestTag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 6,
  },
  saving: {
    marginHorizontal: spacing.xs,
  },
});
