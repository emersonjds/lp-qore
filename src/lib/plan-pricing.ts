import { ANNUAL_MONTHS_CHARGED, LAUNCH_DISCOUNT } from "@/config/plans";

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const toCents = (value: number): number => Math.round(value * 100) / 100;

export const launchPrice = (listPrice: number): number =>
  toCents(listPrice * (1 - LAUNCH_DISCOUNT));

export const annualTotal = (monthlyPrice: number): number =>
  toCents(monthlyPrice * ANNUAL_MONTHS_CHARGED);

export const annualMonthlyEquivalent = (monthlyPrice: number): number =>
  toCents(annualTotal(monthlyPrice) / 12);

export const formatPrice = (value: number): string => currency.format(value);
