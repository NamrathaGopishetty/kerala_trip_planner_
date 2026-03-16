import axios from "axios";
import { GEOAPIFY_KEY } from "../config/keys";

// Kerala city-specific pricing tiers
const CITY_PRICING = {
  'Kochi': { tier: 'premium', multiplier: 1.2 },
  'Thiruvananthapuram': { tier: 'premium', multiplier: 1.1 },
  'Munnar': { tier: 'tourist', multiplier: 1.3 },
  'Alleppey': { tier: 'tourist', multiplier: 1.2 },
  'Kozhikode': { tier: 'standard', multiplier: 1.0 },
  'Thrissur': { tier: 'standard', multiplier: 0.9 },
  'Kannur': { tier: 'standard', multiplier: 0.9 },
  'Kasaragod': { tier: 'budget', multiplier: 0.8 },
};

// Base pricing per day (in INR)
const BASE_PRICES = {
  accommodation: {
    budget: 800,      // Basic guesthouse/homestay
    standard: 1200,   // Mid-range hotel
    premium: 2000,    // Luxury hotel
    tourist: 1500,    // Tourist area pricing
  },
  food: {
    budget: 300,      // Local eateries
    standard: 500,    // Mid-range restaurants
    premium: 800,     // Fine dining
    tourist: 600,     // Tourist area pricing
  },
  transportation: {
    budget: 200,      // Local transport
    standard: 400,    // Mix of local and intercity
    premium: 600,     // Private transport
    tourist: 500,     // Tourist area pricing
  },
  activities: {
    budget: 200,      // Free/low-cost activities
    standard: 400,    // Standard tourist activities
    premium: 800,     // Premium experiences
    tourist: 500,     // Tourist area pricing
  },
  miscellaneous: {
    budget: 100,      // Shopping, tips, etc.
    standard: 200,
    premium: 400,
    tourist: 250,
  }
};

export async function getBudget(lat, lon, days, cityName = 'Munnar', persons = 2) {
  try {
    // Determine city pricing tier
    const cityInfo = CITY_PRICING[cityName] || { tier: 'standard', multiplier: 1.0 };
    const tier = cityInfo.tier;
    const multiplier = cityInfo.multiplier;

    // Get accommodation data for better pricing
    let accommodationCost = BASE_PRICES.accommodation[tier];
    try {
      const hotelRes = await axios.get(
        `https://api.geoapify.com/v2/places?categories=accommodation.hotel&bias=proximity:${lon},${lat}&limit=5&apiKey=${GEOAPIFY_KEY}`
      );
      
      if (hotelRes.data.features.length > 0) {
        // Adjust based on actual hotel availability
        const hasLuxuryHotels = hotelRes.data.features.some(hotel => 
          hotel.properties.categories?.includes('accommodation.hotel') &&
          (hotel.properties.name?.toLowerCase().includes('resort') ||
           hotel.properties.name?.toLowerCase().includes('palace') ||
           hotel.properties.name?.toLowerCase().includes('heritage'))
        );
        
        if (hasLuxuryHotels && tier === 'premium') {
          accommodationCost = BASE_PRICES.accommodation.premium * 1.2;
        }
      }
    } catch (error) {
      console.log('Hotel API error, using default pricing');
    }

    // Get restaurant data for food pricing
    let foodCost = BASE_PRICES.food[tier];
    try {
      const foodRes = await axios.get(
        `https://api.geoapify.com/v2/places?categories=catering.restaurant&bias=proximity:${lon},${lat}&limit=5&apiKey=${GEOAPIFY_KEY}`
      );
      
      if (foodRes.data.features.length > 0) {
        // Adjust based on restaurant quality
        const hasFineDining = foodRes.data.features.some(restaurant => 
          restaurant.properties.categories?.includes('catering.restaurant') &&
          (restaurant.properties.name?.toLowerCase().includes('fine') ||
           restaurant.properties.name?.toLowerCase().includes('heritage') ||
           restaurant.properties.name?.toLowerCase().includes('palace'))
        );
        
        if (hasFineDining && tier === 'premium') {
          foodCost = BASE_PRICES.food.premium * 1.1;
        }
      }
    } catch (error) {
      console.log('Restaurant API error, using default pricing');
    }

    // Calculate costs per day per person
    const dailyAccommodation = accommodationCost * multiplier;
    const dailyFood = foodCost * multiplier * persons; // Food scales with number of persons
    const dailyTransport = BASE_PRICES.transportation[tier] * multiplier * Math.ceil(persons / 2); // Transport scales with persons
    const dailyActivities = BASE_PRICES.activities[tier] * multiplier * persons; // Activities scale with persons
    const dailyMisc = BASE_PRICES.miscellaneous[tier] * multiplier * persons; // Miscellaneous scales with persons

    // Calculate total costs
    const totalAccommodation = dailyAccommodation * days;
    const totalFood = dailyFood * days;
    const totalTransport = dailyTransport * days;
    const totalActivities = dailyActivities * days;
    const totalMisc = dailyMisc * days;

    // Add one-time costs
    const oneTimeCosts = {
      travelToKerala: tier === 'premium' ? 5000 : tier === 'tourist' ? 3000 : 2000,
      travelWithinKerala: 1000 * multiplier,
      emergency: 1000,
    };

    const total = totalAccommodation + totalFood + totalTransport + 
                  totalActivities + totalMisc + 
                  oneTimeCosts.travelToKerala + oneTimeCosts.travelWithinKerala + 
                  oneTimeCosts.emergency;

    // Return detailed budget breakdown
    return {
      total: Math.round(total),
      breakdown: {
        accommodation: Math.round(totalAccommodation),
        food: Math.round(totalFood),
        transportation: Math.round(totalTransport),
        activities: Math.round(totalActivities),
        miscellaneous: Math.round(totalMisc),
        oneTime: Math.round(oneTimeCosts.travelToKerala + oneTimeCosts.travelWithinKerala + oneTimeCosts.emergency),
      },
      daily: {
        accommodation: Math.round(dailyAccommodation),
        food: Math.round(dailyFood),
        transportation: Math.round(dailyTransport),
        activities: Math.round(dailyActivities),
        miscellaneous: Math.round(dailyMisc),
      },
      city: cityName,
      tier: tier,
      multiplier: multiplier,
      persons: persons
    };
  } catch (error) {
    console.error('Budget calculation error:', error);
    
    // Fallback to basic calculation
    const fallbackCost = 2000 * days + 1000; // Basic fallback
    return {
      total: fallbackCost,
      breakdown: {
        accommodation: Math.round(fallbackCost * 0.6),
        food: Math.round(fallbackCost * 0.25),
        transportation: Math.round(fallbackCost * 0.15),
        activities: 0,
        miscellaneous: 0,
        oneTime: 0,
      },
      daily: {
        accommodation: Math.round(2000 * 0.6),
        food: Math.round(2000 * 0.25),
        transportation: Math.round(2000 * 0.15),
        activities: 0,
        miscellaneous: 0,
      },
      city: cityName,
      tier: 'standard',
      multiplier: 1.0
    };
  }
}
