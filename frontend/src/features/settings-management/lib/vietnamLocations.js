export const MIN_MAP_ZOOM = 5;
export const MAX_MAP_ZOOM = 18;
export const DEFAULT_PIN_ZOOM = 14;
export const DEFAULT_VIETNAM_CENTER = Object.freeze({
  lat: 16.0471,
  lon: 108.2068,
  zoom: MIN_MAP_ZOOM,
});

export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

/**
 * Official 34 Vietnam provincial-level administrative units effective 01/07/2025
 * (Resolution 202/2025/QH15 & Resolution 60-NQ/TW).
 * The 6 centrally-governed cities appear first, followed by 28 provinces sorted alphabetically.
 * Coordinates correspond to each unit's political-administrative center.
 */
export const VIETNAM_LOCATIONS = Object.freeze([
  // 6 Thành phố trực thuộc Trung ương
  { code: 'HN', nameVi: 'Hà Nội', nameEn: 'Hanoi', lat: 21.0278, lon: 105.8342 },
  { code: 'HCM', nameVi: 'TP. Hồ Chí Minh', nameEn: 'Ho Chi Minh City', lat: 10.8231, lon: 106.6297 },
  { code: 'DN', nameVi: 'Đà Nẵng', nameEn: 'Da Nang', lat: 16.0544, lon: 108.2022 },
  { code: 'HP', nameVi: 'Hải Phòng', nameEn: 'Hai Phong', lat: 20.8449, lon: 106.6881 },
  { code: 'HUE', nameVi: 'Huế', nameEn: 'Hue', lat: 16.4637, lon: 107.5909 },
  { code: 'CT', nameVi: 'Cần Thơ', nameEn: 'Can Tho', lat: 10.0452, lon: 105.7469 },
  // 28 Tỉnh (xếp theo thứ tự chữ cái tiếng Việt)
  { code: 'AG', nameVi: 'An Giang', nameEn: 'An Giang', lat: 10.0125, lon: 105.0809 },
  { code: 'BN', nameVi: 'Bắc Ninh', nameEn: 'Bac Ninh', lat: 21.2819, lon: 106.1975 },
  { code: 'CM', nameVi: 'Cà Mau', nameEn: 'Ca Mau', lat: 9.1768, lon: 105.1524 },
  { code: 'CB', nameVi: 'Cao Bằng', nameEn: 'Cao Bang', lat: 22.6657, lon: 106.2579 },
  { code: 'DLK', nameVi: 'Đắk Lắk', nameEn: 'Dak Lak', lat: 12.6667, lon: 108.05 },
  { code: 'DB', nameVi: 'Điện Biên', nameEn: 'Dien Bien', lat: 21.386, lon: 103.023 },
  { code: 'DNA', nameVi: 'Đồng Nai', nameEn: 'Dong Nai', lat: 10.9574, lon: 106.8427 },
  { code: 'DT', nameVi: 'Đồng Tháp', nameEn: 'Dong Thap', lat: 10.36, lon: 106.36 },
  { code: 'GL', nameVi: 'Gia Lai', nameEn: 'Gia Lai', lat: 13.782, lon: 109.2197 },
  { code: 'HT', nameVi: 'Hà Tĩnh', nameEn: 'Ha Tinh', lat: 18.3428, lon: 105.9057 },
  { code: 'HY', nameVi: 'Hưng Yên', nameEn: 'Hung Yen', lat: 20.6464, lon: 106.0511 },
  { code: 'KH', nameVi: 'Khánh Hòa', nameEn: 'Khanh Hoa', lat: 12.2388, lon: 109.1967 },
  { code: 'LCH', nameVi: 'Lai Châu', nameEn: 'Lai Chau', lat: 22.3964, lon: 103.4582 },
  { code: 'LD', nameVi: 'Lâm Đồng', nameEn: 'Lam Dong', lat: 11.9404, lon: 108.4583 },
  { code: 'LS', nameVi: 'Lạng Sơn', nameEn: 'Lang Son', lat: 21.8537, lon: 106.7615 },
  { code: 'LCA', nameVi: 'Lào Cai', nameEn: 'Lao Cai', lat: 21.7168, lon: 104.8986 },
  { code: 'NA', nameVi: 'Nghệ An', nameEn: 'Nghe An', lat: 18.6796, lon: 105.6813 },
  { code: 'NB', nameVi: 'Ninh Bình', nameEn: 'Ninh Binh', lat: 20.2506, lon: 105.9745 },
  { code: 'PT', nameVi: 'Phú Thọ', nameEn: 'Phu Tho', lat: 21.3227, lon: 105.402 },
  { code: 'QNG', nameVi: 'Quảng Ngãi', nameEn: 'Quang Ngai', lat: 15.1214, lon: 108.8044 },
  { code: 'QNH', nameVi: 'Quảng Ninh', nameEn: 'Quang Ninh', lat: 20.9505, lon: 107.0734 },
  { code: 'QT', nameVi: 'Quảng Trị', nameEn: 'Quang Tri', lat: 17.4689, lon: 106.6223 },
  { code: 'SL', nameVi: 'Sơn La', nameEn: 'Son La', lat: 21.3256, lon: 103.9188 },
  { code: 'TN', nameVi: 'Tây Ninh', nameEn: 'Tay Ninh', lat: 10.5359, lon: 106.4137 },
  { code: 'TNG', nameVi: 'Thái Nguyên', nameEn: 'Thai Nguyen', lat: 21.5672, lon: 105.8252 },
  { code: 'TH', nameVi: 'Thanh Hóa', nameEn: 'Thanh Hoa', lat: 19.8067, lon: 105.7852 },
  { code: 'TQ', nameVi: 'Tuyên Quang', nameEn: 'Tuyen Quang', lat: 21.8236, lon: 105.2142 },
  { code: 'VL', nameVi: 'Vĩnh Long', nameEn: 'Vinh Long', lat: 10.2537, lon: 105.9722 },
]);

export const parseCoordinate = (value) => {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
};

export const formatCoordinate = (value, decimals = 6) => {
  const num = parseCoordinate(value);
  if (num === null) return '';
  return Number(num.toFixed(decimals)).toString();
};

export const isValidLatitude = (value) => {
  const num = parseCoordinate(value);
  return num !== null && num >= -90 && num <= 90;
};

export const isValidLongitude = (value) => {
  const num = parseCoordinate(value);
  return num !== null && num >= -180 && num <= 180;
};

export const findMatchingVietnamLocation = (lat, lon, tolerance = 0.005) => {
  const parsedLat = parseCoordinate(lat);
  const parsedLon = parseCoordinate(lon);
  if (parsedLat === null || parsedLon === null) return null;
  return (
    VIETNAM_LOCATIONS.find(
      (loc) =>
        Math.abs(loc.lat - parsedLat) <= tolerance && Math.abs(loc.lon - parsedLon) <= tolerance,
    ) ?? null
  );
};

export const buildGoogleMapsExternalUrl = (lat, lon) => {
  const parsedLat = parseCoordinate(lat);
  const parsedLon = parseCoordinate(lon);
  if (parsedLat === null || parsedLon === null) {
    return `https://www.google.com/maps/@${DEFAULT_VIETNAM_CENTER.lat},${DEFAULT_VIETNAM_CENTER.lon},${DEFAULT_VIETNAM_CENTER.zoom}z`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${parsedLat.toFixed(6)},${parsedLon.toFixed(6)}`;
};
