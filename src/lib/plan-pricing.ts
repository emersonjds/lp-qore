import { LAUNCH_DISCOUNT } from "@/config/plans";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const launchPrice = (listPrice: number): number =>
  Math.round(listPrice * (1 - LAUNCH_DISCOUNT) * 100) / 100;

export const formatPrice = (value: number): string => currency.format(value);
