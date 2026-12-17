/** Sections of the product form, in tab order, with their CatalogForms label keys. */
export const PRODUCT_FORM_SECTIONS = [
  { id: 'section-basic', labelKey: 'navBasic' },
  { id: 'section-pricing', labelKey: 'navPricing' },
  { id: 'section-wholesale', labelKey: 'navWholesale' },
  { id: 'section-package', labelKey: 'navPackage' },
  { id: 'section-images', labelKey: 'navImages' },
] as const;

export type ProductFormSectionId = (typeof PRODUCT_FORM_SECTIONS)[number]['id'];

export const PRODUCT_FIELD_SECTION: Readonly<Record<string, ProductFormSectionId>> = {
  name: 'section-basic',
  sku: 'section-basic',
  categoryId: 'section-basic',
  description: 'section-basic',
  price: 'section-pricing',
  cost: 'section-pricing',
  stock: 'section-pricing',
  isVatExempt: 'section-pricing',
  wholesalePrice: 'section-wholesale',
  wholesaleMinQuantity: 'section-wholesale',
  weightKg: 'section-package',
  lengthCm: 'section-package',
  widthCm: 'section-package',
  heightCm: 'section-package',
  image: 'section-images',
};
