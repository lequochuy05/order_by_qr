import { useQuery } from '@tanstack/react-query';
import { publicMenuService } from '@entities/public-menu';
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
 * Does NOT block rendering when loading/error.
 */
const useRestaurantWeather = () => {
  const query = useQuery({
    queryKey: ['restaurantWeather'],
    queryFn: () => publicMenuService.getWeather(),
    staleTime: 30 * 60 * 1000, // 30 minutes — matches backend cache TTL
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const weatherLine = query.data ? formatWeather(query.data) : null;

  return {
    weather: query.data ?? null,
    weatherLine,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};

export default useRestaurantWeather;
