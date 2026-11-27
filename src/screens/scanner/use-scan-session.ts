import { useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { cartDetailQuery, useCartItemActions } from '@/api/carts';
import { useBarcodeLookup } from '@/api/products';
import type { CartItemUnit, ProductLookup } from '@/api/types';
import { useAuth } from '@/auth/auth-provider';
import { ApiError } from '@/lib/api';

import { useScanBeep } from './use-scan-beep';

/** What the last scan turned into. `null` while waiting for a scan. */
export type ScanResult =
  | {
      /** `added`: new in the cart. `already`: it was there, so nothing was added. */
      kind: 'added' | 'already';
      barcode: string;
      product: ProductLookup;
      cartId: string;
      quantity: number;
      unit: CartItemUnit;
    }
  | { kind: 'unknown'; barcode: string }
  | { kind: 'error'; barcode: string; message: string };

export type KnownScanResult = Extract<ScanResult, { kind: 'added' | 'already' }>;

/** How long quantity taps wait before saving, so five taps send one request. */
const SAVE_QUANTITY_DELAY_MS = 500;

const KG_STEP = 0.5;

/**
 * Pause after each scan before the camera takes another, so the user sees
 * the result and a product passing through the frame isn't read twice.
 */
const SCAN_COOLDOWN_MS = 1500;

/**
 * The same barcode is ignored while it stays in view, and until it has been
 * out of view this long. Scanning it again on purpose (move it away, bring it
 * back) shows "Already in this cart".
 */
const SAME_CODE_COOLDOWN_MS = 3000;

function errorMessage(error: unknown, fallback = "Couldn't add it right now.") {
  if (error instanceof ApiError) {
    if (error.status === 0) return "Can't reach Titalis. Check your connection.";
    if (error.status === 409) {
      // The backend's two limits: products per cart, and quantity per product.
      return error.message.includes('quantity')
        ? "That's the most one cart can hold of a product."
        : 'This cart is full. Pick another cart or remove something first.';
    }
  }
  return fallback;
}

function haptic(type: Haptics.NotificationFeedbackType) {
  Haptics.notificationAsync(type).catch(() => {});
}

/**
 * One scanning session: every scan is looked up and dropped into `cartId`.
 * A product already in the cart isn't added again (a double scan shouldn't
 * duplicate it); the user can still raise its quantity.
 */
export function useScanSession(cartId: string | undefined) {
  const { authedRequest } = useAuth();
  const queryClient = useQueryClient();
  const lookup = useBarcodeLookup();
  const { add, setQuantity, remove } = useCartItemActions();
  const beep = useScanBeep();

  const [result, setResult] = useState<ScanResult | null>(null);
  const [looking, setLooking] = useState(false);
  /** Products added this session (the pill at the top). */
  const [tally, setTally] = useState(0);
  const [saveError, setSaveError] = useState<string | null>(null);

  // The camera reports the same code many times a second: refs, not state,
  // so a second report in the same frame already sees the lock.
  const busyRef = useRef(false);
  const lastCodeRef = useRef<string | null>(null);
  /** When the camera last reported `lastCodeRef`. */
  const lastSeenAtRef = useRef(0);
  /** When the last scan finished. */
  const lastScanAtRef = useRef(0);

  // ── Quantity: shown at once, saved after the taps pause ─────────────────────
  const pendingRef = useRef<{ cartId: string; productId: string; quantity: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPendingQuantity = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    pendingRef.current = null;
  }, []);

  const flushQuantity = useCallback(() => {
    const pending = pendingRef.current;
    cancelPendingQuantity();
    if (!pending) return;
    setQuantity.mutate(pending, {
      onError: (error) => setSaveError(errorMessage(error, "Couldn't save the quantity.")),
    });
  }, [cancelPendingQuantity, setQuantity]);

  // Leaving the scanner saves the last quantity change.
  const flushRef = useRef(flushQuantity);
  useEffect(() => {
    flushRef.current = flushQuantity;
  }, [flushQuantity]);
  useEffect(() => () => flushRef.current(), []);

  const show = useCallback((next: ScanResult | null) => {
    setSaveError(null);
    setResult(next);
  }, []);

  /** Adds the product to the cart, unless it's already there. */
  const placeInCart = useCallback(
    async (product: ProductLookup, barcode: string, targetCartId: string, quantity?: number) => {
      // Recent enough to trust; otherwise fetched now, so "already" is accurate.
      const cart = await queryClient.fetchQuery({
        ...cartDetailQuery(authedRequest, targetCartId),
        staleTime: 10_000,
      });
      const existing = cart.items.find((item) => item.productId === product.id);
      if (existing) {
        haptic(Haptics.NotificationFeedbackType.Warning);
        show({ kind: 'already', barcode, product, cartId: targetCartId, quantity: existing.quantity, unit: existing.unit });
        return;
      }

      const updated = await add.mutateAsync({ cartId: targetCartId, productId: product.id, quantity });
      const item = updated.items.find((i) => i.productId === product.id);
      haptic(Haptics.NotificationFeedbackType.Success);
      setTally((n) => n + 1);
      show({
        kind: 'added',
        barcode,
        product,
        cartId: targetCartId,
        quantity: item?.quantity ?? quantity ?? 1,
        unit: item?.unit ?? (product.weighable ? 'kg' : 'unit'),
      });
    },
    [add, authedRequest, queryClient, show],
  );

  /** Runs one scan, from the camera or typed by hand. Ignored while another one is running. */
  const handleBarcode = useCallback(
    async (raw: string, source: 'camera' | 'typed') => {
      const barcode = raw.replace(/\D/g, '');
      if (!barcode || !cartId) return;

      // Typed codes are always deliberate; the camera needs the cooldowns.
      if (source === 'camera') {
        const now = Date.now();
        if (barcode === lastCodeRef.current && now - lastSeenAtRef.current < SAME_CODE_COOLDOWN_MS) {
          // Still in view: keep the cooldown going until it leaves the frame.
          lastSeenAtRef.current = now;
          return;
        }
        if (busyRef.current || now - lastScanAtRef.current < SCAN_COOLDOWN_MS) return;
      } else if (busyRef.current) {
        return;
      }

      busyRef.current = true;
      lastCodeRef.current = barcode;
      lastSeenAtRef.current = Date.now();
      beep();
      flushQuantity();
      setLooking(true);
      try {
        const product = await lookup(barcode);
        if (!product) {
          haptic(Haptics.NotificationFeedbackType.Warning);
          show({ kind: 'unknown', barcode });
          return;
        }
        await placeInCart(product, barcode, cartId);
      } catch (error) {
        haptic(Haptics.NotificationFeedbackType.Error);
        show({ kind: 'error', barcode, message: errorMessage(error) });
      } finally {
        busyRef.current = false;
        // The cooldown starts once the result is on screen, not when the code was read.
        lastScanAtRef.current = Date.now();
        setLooking(false);
      }
    },
    [beep, cartId, flushQuantity, lookup, placeInCart, show],
  );

  /** +1 / −1 (half a kilo for weighed products). 0 takes it out of the cart. */
  const changeQuantity = useCallback(
    (direction: 1 | -1) => {
      if (result?.kind !== 'added' && result?.kind !== 'already') return;
      const step = result.unit === 'kg' ? KG_STEP : 1;
      const quantity = Math.max(0, Math.round((result.quantity + direction * step) * 1000) / 1000);
      if (quantity === result.quantity) return;

      setSaveError(null);
      setResult({ ...result, quantity });
      pendingRef.current = { cartId: result.cartId, productId: result.product.id, quantity };
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flushQuantity, SAVE_QUANTITY_DELAY_MS);
    },
    [flushQuantity, result],
  );

  /** Takes back the product the last scan added. */
  const undo = useCallback(() => {
    if (result?.kind !== 'added') return;
    cancelPendingQuantity();
    remove.mutate(
      { cartId: result.cartId, productId: result.product.id },
      { onError: () => Alert.alert("Couldn't undo", 'It is still in your cart. Try removing it from there.') },
    );
    setTally((n) => Math.max(0, n - 1));
    show(null);
  }, [cancelPendingQuantity, remove, result, show]);

  /** Closes the result and goes back to scanning. */
  const dismiss = useCallback(() => {
    flushQuantity();
    show(null);
  }, [flushQuantity, show]);

  /** "Change cart" on a result: the product moves to the other cart. */
  const moveTo = useCallback(
    async (targetCartId: string) => {
      if ((result?.kind !== 'added' && result?.kind !== 'already') || result.cartId === targetCartId) return;
      if (busyRef.current) return;
      busyRef.current = true;
      setLooking(true);
      try {
        if (result.kind === 'added') {
          // It was added by this scan: take it out of the first cart.
          cancelPendingQuantity();
          await remove.mutateAsync({ cartId: result.cartId, productId: result.product.id });
          setTally((n) => Math.max(0, n - 1));
          await placeInCart(result.product, result.barcode, targetCartId, result.quantity);
        } else {
          // It was there before the scan: leave it, and add it to the other cart.
          flushQuantity();
          await placeInCart(result.product, result.barcode, targetCartId);
        }
      } catch (error) {
        show({ kind: 'error', barcode: result.barcode, message: errorMessage(error) });
      } finally {
        busyRef.current = false;
        setLooking(false);
      }
    },
    [cancelPendingQuantity, flushQuantity, placeInCart, remove, result, show],
  );

  /** Tries the last barcode again after an error. */
  const retry = useCallback(() => {
    if (result?.kind !== 'error') return;
    const { barcode } = result;
    show(null);
    handleBarcode(barcode, 'typed');
  }, [handleBarcode, result, show]);

  return { result, looking, tally, saveError, handleBarcode, changeQuantity, undo, dismiss, moveTo, retry };
}
