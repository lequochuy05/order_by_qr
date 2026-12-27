import { useQuery } from '@tanstack/react-query';
import { publicMenuService } from '@entities/public-menu';
import { queryKeys } from '@shared/api/queryKeys.js';
import { formatWeather } from '../lib/weather.js';

/**
 * Fetch restaurant weather via the backend cached proxy (/api/v1/public/weather).
 *
 * Returns { weather, weatherLine, isLoading, isError }
 * - weather: API payload or null
 * - weatherLine: formatted display string or null
 * - isLoading: true during fetch
 * - isError: true on failure
 *
 * Never throws — always returns a safe shape.
 * Does NOT block rendering when loading/error or when disabled.
 */
const useRestaurantWeather = ({ enabled = false } = {}) => {
  const isEnabled = Boolean(enabled);
  const query = useQuery({
    queryKey: queryKeys.weather.current,
    queryFn: () => publicMenuService.getWeather(),
    enabled: isEnabled,
    staleTime: 30 * 60 * 1000, // 30 minutes — matches backend cache TTL
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const activeWeather = isEnabled ? (query.data ?? null) : null;
  const weatherLine = activeWeather ? formatWeather(activeWeather) : null;

  return {
    weather: activeWeather,
    weatherLine,
    isLoading: isEnabled ? query.isLoading : false,
    isError: isEnabled ? query.isError : false,
  };
};

export default useRestaurantWeather;
