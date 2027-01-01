import type Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

export type Category = {
  id: string;
  name: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  color: string;
};

// Výchozí sada. Jakmile uživatel kategorie upraví, platí ty uložené v telefonu.
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Jídlo a pití', icon: 'cart', color: '#3E9B5F' },
  { id: 'restaurant', name: 'Restaurace', icon: 'restaurant', color: '#E0703A' },
  { id: 'rent', name: 'Nájem', icon: 'home', color: '#4B6BD6' },
  { id: 'utilities', name: 'Voda a energie', icon: 'water', color: '#2E9CC4' },
  { id: 'transport', name: 'Doprava', icon: 'bus', color: '#C99A1E' },
  { id: 'sport', name: 'Sport', icon: 'barbell', color: '#D64B5E' },
  { id: 'health', name: 'Zdraví', icon: 'medkit', color: '#1F9E93' },
  { id: 'clothes', name: 'Oblečení', icon: 'shirt', color: '#B0569F' },
  { id: 'fun', name: 'Zábava', icon: 'film', color: '#8059CC' },
  { id: 'household', name: 'Domácnost', icon: 'bed', color: '#9A6B4A' },
  { id: 'travel', name: 'Cestování', icon: 'airplane', color: '#5A86A8' },
  { id: 'other', name: 'Ostatní', icon: 'ellipsis-horizontal', color: '#7C8580' },
];

/** Sem spadnou výdaje smazaných kategorií, proto se sama smazat nedá. */
export const FALLBACK_ID = 'other';

export const findCategory = (categories: Category[], id: string): Category =>
  categories.find((c) => c.id === id) ??
  categories.find((c) => c.id === FALLBACK_ID) ??
  DEFAULT_CATEGORIES[DEFAULT_CATEGORIES.length - 1];

export const CATEGORY_COLORS: { value: string; label: string }[] = [
  { value: '#3E9B5F', label: 'Zelená' },
  { value: '#1F9E93', label: 'Tyrkysová' },
  { value: '#2E9CC4', label: 'Azurová' },
  { value: '#5A86A8', label: 'Ocelová' },
  { value: '#4B6BD6', label: 'Modrá' },
  { value: '#8059CC', label: 'Fialová' },
  { value: '#B0569F', label: 'Purpurová' },
  { value: '#D64B5E', label: 'Červená' },
  { value: '#E0703A', label: 'Oranžová' },
  { value: '#C99A1E', label: 'Žlutá' },
  { value: '#9A6B4A', label: 'Hnědá' },
  { value: '#7C8580', label: 'Šedá' },
];

export const CATEGORY_ICONS: { name: Category['icon']; label: string }[] = [
  { name: 'pricetag', label: 'Štítek' },
  { name: 'cart', label: 'Nákupní vozík' },
  { name: 'restaurant', label: 'Příbor' },
  { name: 'cafe', label: 'Káva' },
  { name: 'pizza', label: 'Pizza' },
  { name: 'beer', label: 'Pivo' },
  { name: 'home', label: 'Dům' },
  { name: 'bed', label: 'Postel' },
  { name: 'water', label: 'Voda' },
  { name: 'flash', label: 'Blesk' },
  { name: 'wifi', label: 'Wi-Fi' },
  { name: 'phone-portrait', label: 'Telefon' },
  { name: 'bus', label: 'Autobus' },
  { name: 'car', label: 'Auto' },
  { name: 'train', label: 'Vlak' },
  { name: 'bicycle', label: 'Kolo' },
  { name: 'airplane', label: 'Letadlo' },
  { name: 'barbell', label: 'Činka' },
  { name: 'football', label: 'Míč' },
  { name: 'medkit', label: 'Lékárnička' },
  { name: 'heart', label: 'Srdce' },
  { name: 'cut', label: 'Nůžky' },
  { name: 'shirt', label: 'Tričko' },
  { name: 'film', label: 'Film' },
  { name: 'game-controller', label: 'Herní ovladač' },
  { name: 'musical-notes', label: 'Hudba' },
  { name: 'book', label: 'Kniha' },
  { name: 'school', label: 'Škola' },
  { name: 'briefcase', label: 'Kufřík' },
  { name: 'laptop', label: 'Notebook' },
  { name: 'gift', label: 'Dárek' },
  { name: 'happy', label: 'Smajlík' },
  { name: 'paw', label: 'Tlapka' },
  { name: 'flower', label: 'Květina' },
  { name: 'construct', label: 'Nářadí' },
  { name: 'shield-checkmark', label: 'Štít' },
  { name: 'card', label: 'Platební karta' },
  { name: 'ellipsis-horizontal', label: 'Tři tečky' },
];
